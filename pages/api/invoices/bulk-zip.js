// GET /api/invoices/bulk-zip?status=&search=&from=&to=
// Admin: every invoice matching the same filters as the list, as PDFs in one ZIP.
import dbConnect from "@/lib/dbConnect";
import Invoice from "@/models/Invoice";
import { requireAdminApi } from "@/lib/requireAdminApi";
import { generateInvoicePdf } from "@/lib/invoicePdf";
import { buildZip } from "@/lib/zipStore";

export const config = { api: { responseLimit: false } };

const MAX = 2000; // safety cap for one download

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  if (!requireAdminApi(req, "invoices")) return res.status(401).json({ error: "Unauthorized" });

  await dbConnect();
  const { status, method, search, from, to } = req.query;

  // Same filters as GET /api/invoices
  const query = {};
  if (status && status !== "all") query.status = status;
  // Payment method filter ("free" = Free Course + 100% coupon)
  if (method && method !== "all") {
    if (method === "free") query.paymentMethod = { $in: ["Free Course", "Coupon (100% Discount)"] };
    else if (method === "Razorpay") query.paymentMethod = { $in: ["Razorpay", null, ""] };
    else query.paymentMethod = method;
  }
  if (from || to) {
    query.issuedAt = {};
    if (from) query.issuedAt.$gte = new Date(from);
    if (to) query.issuedAt.$lte = new Date(new Date(to).setHours(23, 59, 59));
  }
  if (search) {
    query.$or = [
      { invoiceNumber: { $regex: search, $options: "i" } },
      { studentName: { $regex: search, $options: "i" } },
      { courseTitle: { $regex: search, $options: "i" } },
      { paymentId: { $regex: search, $options: "i" } },
      { studentPhone: { $regex: search, $options: "i" } },
    ];
  }

  try {
    const total = await Invoice.countDocuments(query);
    if (!total) return res.status(404).json({ error: "No invoices match these filters" });
    if (total > MAX) return res.status(400).json({ error: `${total} invoices match. Narrow the dates to ${MAX} or fewer.` });

    const invoices = await Invoice.find(query).sort({ createdAt: -1 }).lean();
    const files = [];
    const used = new Set();
    // A few at a time so the server isn't flooded
    for (let i = 0; i < invoices.length; i += 5) {
      const batch = invoices.slice(i, i + 5);
      const pdfs = await Promise.all(batch.map((inv) => generateInvoicePdf(inv).catch(() => null)));
      batch.forEach((inv, j) => {
        if (!pdfs[j]) return;
        let name = `Invoice-${String(inv.invoiceNumber || inv._id).replace(/[\\/:*?"<>|]/g, "-")}.pdf`;
        if (used.has(name)) name = name.replace(/\.pdf$/, `-${inv._id}.pdf`);
        used.add(name);
        files.push({ name, data: Buffer.from(pdfs[j]) });
      });
    }
    if (!files.length) return res.status(500).json({ error: "Could not create the PDFs" });

    const zip = buildZip(files);
    const stamp = new Date().toISOString().slice(0, 10);
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="Invoices-${stamp}.zip"`);
    res.setHeader("X-Invoice-Count", String(files.length));
    return res.send(zip);
  } catch (err) {
    console.error("bulk-zip error:", err);
    return res.status(500).json({ error: "Bulk download failed" });
  }
}
