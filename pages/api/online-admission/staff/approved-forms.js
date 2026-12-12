// GET /api/online-admission/staff/approved-forms
// Read only: admission forms the student has approved, with who filled / sent
// them and when (from the file's timeline).
import Application from "@/models/onlineAdmission/Application";
import Applicant from "@/models/onlineAdmission/Applicant";
import Event from "@/models/onlineAdmission/Event";
import { route, requireStaff } from "@/lib/onlineAdmission/server";
import { staffScope } from "@/lib/onlineAdmission/assign";
import { proCourseLabel, streamInfo } from "@/lib/onlineAdmission/config";

const FILLED = "Admission form details updated";

export default route({
  async GET(req) {
    const staff = requireStaff(req);
    const scope = await staffScope(staff);
    const apps = await Application.find({ ...scope, "form.student_review.status": "approved" })
      .sort({ "form.student_review.at": -1 }).lean();
    if (!apps.length) return { items: [], is_admin: staff.isAdmin };

    const ids = apps.map((x) => x._id);
    const [students, events] = await Promise.all([
      Applicant.find({ _id: { $in: apps.map((x) => x.applicant) } }).select("name mobile").lean(),
      Event.find({ application: { $in: ids }, type: { $in: ["note", "verified", "form_updated"] } })
        .select("application type message actor_name actor_role created_at").sort({ created_at: 1 }).lean(),
    ]);
    const byApp = {};
    for (const e of events) (byApp[String(e.application)] ||= []).push(e);

    const items = apps.map((x) => {
      const ev = byApp[String(x._id)] || [];
      const approvedAt = x.form?.student_review?.at ? new Date(x.form.student_review.at) : null;
      const filled = ev.filter((e) => e.type === "note" && e.message === FILLED && e.actor_role === "staff");
      // The last time the team sent the form to the student before the approval
      const sent = ev.filter((e) => ["verified", "form_updated"].includes(e.type) && (!approvedAt || new Date(e.created_at) <= approvedAt)).pop();
      const st = students.find((s) => String(s._id) === String(x.applicant));
      return {
        id: String(x._id),
        ref_no: x.ref_no,
        class: x.class,
        stream: streamInfo(x)?.label || "",
        course: proCourseLabel(x),
        status: x.status,
        name: x.form?.full_name || st?.name || "",
        mobile: st?.mobile || x.form?.mobile || "",
        consultant: x.consultant?.name || "",
        consultant_id: x.consultant?.id ? String(x.consultant.id) : "",
        created_at: x.created_at,
        form_first_filled_at: filled[0]?.created_at || null,
        form_first_filled_by: filled[0]?.actor_name || "",
        form_last_updated_at: filled.length ? filled[filled.length - 1].created_at : null,
        form_last_updated_by: filled.length ? filled[filled.length - 1].actor_name : "",
        sent_at: sent?.created_at || null,
        sent_by: sent?.actor_name || "",
        approved_at: approvedAt,
        paid_at: x.paid_at || null,
      };
    });
    // A sub-admin sees only their own files: assigned to them, or filled / sent by them
    const mine = staff.isAdmin ? items : items.filter((i) => i.consultant_id === staff.id
      || [i.form_first_filled_by, i.form_last_updated_by, i.sent_by].includes(staff.name));
    return { items: mine, is_admin: staff.isAdmin };
  },
});
