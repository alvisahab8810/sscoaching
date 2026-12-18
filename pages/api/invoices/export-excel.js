// GET /api/invoices/export-excel?status=&search=&from=&to=
// Admin: every invoice matching the same filters as the list, as one Excel sheet.
import * as XLSX from "xlsx";
import dbConnect from "@/lib/dbConnect";
import Invoice from "@/models/Invoice";
import { requireAdminApi } from "@/lib/requireAdminApi";

export const config = { api: { responseLimit: false } };

const MAX = 20000; // safety cap for one download

const fmtDate = (d) => {
  if (!d) return "";
  const x = new Date(d);
  return x.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
};
const fmtTime = (d) => (d ? new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }) : "");
const cap = (s) => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : "");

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

    const invoices = await Invoice.find(query).sort({ issuedAt: -1, createdAt: -1 }).lean();
    const rows = invoices.map((inv, i) => {
      const when = inv.issuedAt || inv.createdAt;
      return {
        "S.No": i + 1,
        "Invoice #": inv.invoiceNumber || "",
        "Purchase date": fmtDate(when),
        "Time": fmtTime(when),
        "Student name": inv.studentName || "",
        "Phone": inv.studentPhone || "",
        "Email": inv.studentEmail || "",
        "Course purchased": inv.courseTitle || "",
        "Subject": inv.courseSubject || "",
        "Batch / class": inv.courseBatch || "",
        "Price (Rs)": Number(inv.subtotal || inv.total || 0),
        "Discount (Rs)": Number(inv.discount || 0),
        "Coupon": inv.couponCode || "",
        "Wallet used (Rs)": Number(inv.walletUsed || 0),
        "Tax (Rs)": Number(inv.tax || 0),
        "Amount paid (Rs)": Number(inv.total || 0),
        "Paid via": inv.paymentMethod || "",
        "Payment ID": inv.paymentId || "",
        "Order ID": inv.orderId || "",
        "Status": cap(inv.status),
        "Invoice emailed": inv.emailSent ? "Yes" : "No",
      };
    });

    // Totals row (paid invoices only, so refunds are not counted)
    const paid = invoices.filter((x) => x.status === "paid");
    const sum = (k) => paid.reduce((s, x) => s + Number(x[k] || 0), 0);
    rows.push({});
    rows.push({
      "Course purchased": `Total of ${paid.length} paid invoice${paid.length === 1 ? "" : "s"}`,
      "Price (Rs)": paid.reduce((s, x) => s + Number(x.subtotal || x.total || 0), 0),
      "Discount (Rs)": sum("discount"),
      "Wallet used (Rs)": sum("walletUsed"),
      "Tax (Rs)": sum("tax"),
      "Amount paid (Rs)": sum("total"),
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = [6, 15, 13, 10, 24, 15, 26, 44, 16, 14, 11, 12, 12, 14, 9, 15, 12, 22, 22, 10, 14].map((wch) => ({ wch }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Invoices");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "buffer" });

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="Invoices-${new Date().toISOString().slice(0, 10)}.xlsx"`);
    res.setHeader("X-Invoice-Count", String(invoices.length));
    return res.status(200).send(buf);
  } catch (e) {
    console.error("invoice excel export:", e);
    return res.status(500).json({ error: "Could not create the Excel file" });
  }
}
