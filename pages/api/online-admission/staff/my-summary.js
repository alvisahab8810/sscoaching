// GET /api/online-admission/staff/my-summary
// Dashboard numbers for the logged-in staff member: their own files only
// (assigned to them), their work today and recently updated files.
import Application from "@/models/onlineAdmission/Application";
import Event from "@/models/onlineAdmission/Event";
import Payment from "@/models/onlineAdmission/Payment";
import { route, requireStaff } from "@/lib/onlineAdmission/server";
import { STATUS_BY_KEY } from "@/lib/onlineAdmission/config";

const IST = 5.5 * 3600 * 1000;
// Start of today / this month in India, as a UTC Date
const startOfDayIST = () => { const n = new Date(Date.now() + IST); n.setUTCHours(0, 0, 0, 0); return new Date(n.getTime() - IST); };
const startOfMonthIST = () => { const n = new Date(Date.now() + IST); n.setUTCDate(1); n.setUTCHours(0, 0, 0, 0); return new Date(n.getTime() - IST); };

export default route({
  async GET(req) {
    const staff = requireStaff(req);
    const mine = { "consultant.id": staff.id, is_test: { $ne: true } };
    const today = startOfDayIST();
    const month = startOfMonthIST();

    const [by, ids, recent, myEvents] = await Promise.all([
      Application.aggregate([{ $match: mine }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
      Application.find(mine).distinct("_id"),
      Application.find({ ...mine, status: { $ne: "cancelled" } }).sort({ updated_at: -1 }).limit(8)
        .select("ref_no class status form.full_name form.student_review updated_at").lean(),
      // What this person did today (timeline entries written under their name)
      Event.find({ actor_role: "staff", actor_name: staff.name, created_at: { $gte: today } }).select("type message").lean(),
    ]);
    const [paidToday, paidMonth, approvedToday, approvedMonth] = await Promise.all([
      Payment.countDocuments({ application: { $in: ids }, status: "paid", purpose: { $ne: "toc_fine" }, paid_at: { $gte: today } }),
      Payment.countDocuments({ application: { $in: ids }, status: "paid", purpose: { $ne: "toc_fine" }, paid_at: { $gte: month } }),
      Application.countDocuments({ ...mine, "form.student_review.status": "approved", "form.student_review.at": { $gte: today } }),
      Application.countDocuments({ ...mine, "form.student_review.status": "approved", "form.student_review.at": { $gte: month } }),
    ]);

    const byStatus = Object.fromEntries(by.map((x) => [x._id, x.n]));
    const work = {
      forms_filled: myEvents.filter((e) => e.type === "note" && e.message === "Admission form details updated").length,
      docs_requested: myEvents.filter((e) => e.type === "docs_requested").length,
      verified: myEvents.filter((e) => e.type === "verified").length,
      docs_uploaded: myEvents.filter((e) => e.type === "doc_uploaded").length,
      total: myEvents.length,
    };
    return {
      name: staff.name,
      by_status: byStatus,
      paid_today: paidToday,
      paid_month: paidMonth,
      approved_today: approvedToday,
      approved_month: approvedMonth,
      work_today: work,
      recent: recent.map((x) => ({
        id: String(x._id), ref_no: x.ref_no, class: x.class, name: x.form?.full_name || "",
        status: x.status, status_label: STATUS_BY_KEY[x.status]?.label || x.status,
        approved: x.form?.student_review?.status === "approved", updated_at: x.updated_at,
      })),
    };
  },
});
