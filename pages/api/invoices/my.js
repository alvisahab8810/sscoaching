// pages/api/invoices/my.js
// GET  /api/invoices/my         → student's own invoices list
// GET  /api/invoices/my?id=xxx&pdf=1 → student downloads their own PDF

import dbConnect from "@/lib/dbConnect";
import Invoice from "@/models/Invoice";
import jwt from "jsonwebtoken";
import StudentUser from "@/models/StudentUser";
import Applicant from "@/models/onlineAdmission/Applicant";
import Application from "@/models/onlineAdmission/Application";
import Payment from "@/models/onlineAdmission/Payment";
import { buildReceipt, receiptData } from "@/lib/onlineAdmission/receipt";

// Online admission receipts belong to the admission login (Applicant), which is
// joined to the course login by the mobile number.
async function admissionReceipts(studentId) {
  const user = await StudentUser.findById(studentId).select("phone").lean();
  const mobile = String(user?.phone || "").replace(/\D/g, "").slice(-10);
  if (mobile.length !== 10) return { mobile, items: [] };
  const applicant = await Applicant.findOne({ mobile }).select("_id").lean();
  if (!applicant) return { mobile, items: [] };
  const apps = await Application.find({ applicant: applicant._id }).lean();
  if (!apps.length) return { mobile, items: [] };
  const pays = await Payment.find({ application: { $in: apps.map((a) => a._id) }, status: "paid", purpose: { $ne: "toc_fine" } }).sort({ paid_at: -1 }).lean();
  const items = pays.map((pay) => {
    const app = apps.find((a) => String(a._id) === String(pay.application));
    return { pay, app, invoice: { ...receiptData(app, pay, mobile), _id: `oa_${pay._id}`, kind: "admission", createdAt: pay.paid_at } };
  });
  return { mobile, items };
}

function getStudent(req) {
  try {
    // Header auth (normal API calls) OR a ?token= query param — the mobile
    // app's PDF download opens this URL in the system browser, which can't
    // attach an Authorization header, so it passes the student's JWT as a
    // query param instead. Only ever used for this single GET/PDF route.
    const token = (req.headers.authorization || "").replace("Bearer ", "") || req.query.token || "";
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch { return null; }
}

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  await dbConnect();

  const student = getStudent(req);
  if (!student) return res.status(401).json({ error: "Unauthorized" });

  const { id, pdf, html } = req.query;
  // The mobile app opens ?id=<id>&pdf=1 for every row; admission rows have ids "oa_<paymentId>".
  const admission = req.query.admission || (String(id || "").startsWith("oa_") ? id : null);

  // ── Online admission receipt PDF ──────────────────────────────────────────
  if (admission) {
    try {
      const { mobile, items } = await admissionReceipts(student.id);
      const hit = items.find((x) => String(x.pay._id) === String(admission).replace(/^oa_/, ""));
      if (!hit) return res.status(404).json({ error: "Receipt not found" });
      const pdfBuffer = await buildReceipt(hit.app, hit.pay, mobile);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `inline; filename="${hit.invoice.invoiceNumber}.pdf"`);
      res.setHeader("Cache-Control", "private, no-store");
      return res.send(pdfBuffer);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Failed" });
    }
  }

  // ── Single invoice PDF/HTML download ──────────────────────────────────────
  if (id) {
    try {
      const invoice = await Invoice.findOne({ _id: id, student: student.id }).lean();
      if (!invoice) return res.status(404).json({ error: "Invoice not found" });

      // PDF download
      if (pdf === "1") {
        const { generateInvoicePdf } = await import("@/lib/invoicePdf");
        const pdfBuffer = await generateInvoicePdf(invoice);
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="Invoice-${invoice.invoiceNumber}.pdf"`
        );
        return res.send(pdfBuffer);
      }

      // HTML preview
      if (html === "1") {
        const { getInvoiceHTML } = await import("@/lib/invoicePdf");
        res.setHeader("Content-Type", "text/html");
        return res.send(getInvoiceHTML(invoice));
      }

      return res.status(200).json({ success: true, invoice });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Failed" });
    }
  }

  // ── List all student's invoices ───────────────────────────────────────────
  try {
    const invoices = await Invoice.find({ student: student.id })
      .sort({ createdAt: -1 })
      .lean();

    // Online admission payments (NIOS package) are listed with the course invoices.
    let admission = [];
    try { admission = (await admissionReceipts(student.id)).items.map((x) => x.invoice); }
    catch (e) { console.error("admission receipts", e); }
    const all = [...invoices, ...admission].sort((a, b) => new Date(b.issuedAt || b.createdAt) - new Date(a.issuedAt || a.createdAt));

    return res.status(200).json({ success: true, invoices: all });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch invoices" });
  }
}