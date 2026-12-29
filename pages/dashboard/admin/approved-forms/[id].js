// One approved admission form, read only, with a print option.
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { withAdminAuth } from "@/lib/withAdminAuth";
import { api, dateOnly, rupee } from "@/components/OnlineAdmission/client";
import ApprovedShell, { fmtDT } from "@/components/OnlineAdmission/ApprovedShell";

const FILLED = "Admission form details updated";
const fullAddress = (x) => (x ? [x.line1, x.city, x.post_office && "PO " + x.post_office, x.district, x.state, x.pincode].filter(Boolean).join(", ") : "");
const maskAadhaar = (f) => {
  if (f.aadhaar_masked) return f.aadhaar_masked;
  const d = String(f.aadhaar || "").replace(/\D/g, "");
  return d ? "XXXX XXXX " + d.slice(-4) : "";
};

function Sect({ title, rows }) {
  const shown = rows.filter(([, v]) => v !== undefined && v !== null && v !== false);
  return (
    <div className="af-card">
      <h3 className="af-h">{title}</h3>
      <dl className="af-kv">
        {shown.flatMap(([k, v]) => [<dt key={k + "k"}>{k}</dt>, <dd key={k + "v"}>{v === "" ? "-" : v}</dd>])}
      </dl>
    </div>
  );
}

export default function ApprovedFormView() {
  const router = useRouter();
  const { id, print } = router.query;
  const [app, setApp] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!id) return;
    api("GET", `/staff/applications/${id}`).then(setApp).catch((e) => setErr(e.message || "Could not load"));
  }, [id]);

  // Opened with ?print=1: print once the form is on screen
  useEffect(() => {
    if (app && print === "1") {
      const t = setTimeout(() => window.print(), 400);
      return () => clearTimeout(t);
    }
  }, [app, print]);

  if (err) return <ApprovedShell title="Approved form"><p style={{ color: "#b42318" }}>{err}</p></ApprovedShell>;
  if (!app) return <ApprovedShell title="Approved form"><p className="af-muted">Loading...</p></ApprovedShell>;

  const f = app.form || {};
  const review = f.student_review || null;
  const approvedAt = review?.status === "approved" ? review.at : null;
  const ev = app.events || [];
  const filled = ev.filter((e) => e.type === "note" && e.message === FILLED && e.actor_role === "staff");
  const sent = ev.filter((e) => ["verified", "form_updated"].includes(e.type) && (!approvedAt || new Date(e.created_at) <= new Date(approvedAt))).pop();
  const toc = app.stream === "2" || f.toc_wanted;
  const tocCodes = (f.toc_subjects || []).map((t) => +t.code).filter(Boolean);
  const subjects = (app.subjects_full || []).map((s) => `${s.code} ${s.name}${tocCodes.includes(+s.code) ? " (TOC)" : ""}`);
  const paid = (app.payments || []).find((p) => p.status === "paid" && (p.purpose || "package") === "package");
  const c = app.centre;

  return (
    <ApprovedShell title={f.full_name || app.ref_no}>
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
        <div>
          <h1 className="af-title">Admission form: {f.full_name || "-"}</h1>
          <p className="af-sub">Ref no {app.ref_no} &middot; Class {app.class}th{app.stream_info?.label ? ` · ${app.stream_info.label}` : ""}</p>
        </div>
        <div className="d-flex gap-2 no-print">
          <Link className="af-btn" href="/dashboard/admin/approved-forms">Back</Link>
          <button type="button" className="af-btn" onClick={() => window.print()}>Print</button>
        </div>
      </div>

      {!approvedAt && <div className="af-card" style={{ borderColor: "#f0c36d", background: "#fffaf0" }}>This form is not approved by the student right now (it was changed after the approval, or not approved yet).</div>}

      <Sect title="Form approval" rows={[
        ["Form first filled", `${fmtDT(filled[0]?.created_at)}${filled[0]?.actor_name ? ` by ${filled[0].actor_name}` : ""}`],
        ["Last edited", filled.length > 1 ? `${fmtDT(filled[filled.length - 1].created_at)}${filled[filled.length - 1].actor_name ? ` by ${filled[filled.length - 1].actor_name}` : ""}` : null],
        ["Sent to the student for approval", `${fmtDT(sent?.created_at)}${sent?.actor_name ? ` by ${sent.actor_name}` : ""}`],
        ["Approved by the student", fmtDT(approvedAt)],
        ["Consultant", app.consultant?.name || ""],
        ["Payment", paid ? `${rupee(paid.amount)} on ${fmtDT(paid.paid_at || paid.created_at)}${paid.gateway ? ` (${paid.gateway})` : ""}` : "Not paid yet"],
      ]} />

      <Sect title="Course" rows={[
        ["Class", `${app.class}th (${app.class === "10" ? "Secondary" : "Senior Secondary"})`],
        ["Course", app.course_label || ""],
        ["Stream", app.stream_info?.label || ""],
        ["Exam", app.stream_info?.exam || null],
        // ["TOC", app.stream === "1" ? (f.toc_wanted ? "Yes" : "No") : null],
        ["TOC", app.stream !== "2" ? (f.toc_wanted ? "Yes" : "No") : null],
      ]} />

      <Sect title="Personal details" rows={[
        ["Name", f.full_name || ""], ["Father's name", f.father_name || ""], ["Mother's name", f.mother_name || ""],
        ["Date of birth", f.dob ? dateOnly(f.dob) : ""], ["Gender", f.gender || ""], ["Category", f.category || ""],
        ["Religion", f.religion || null], ["Disability", f.disability || null],
        ["Aadhaar", maskAadhaar(f)], ["Medium", f.medium || ""],
        ["Mobile", app.student?.mobile || f.mobile || ""], ["Alternate mobile", f.alt_mobile || null], ["Email", f.email || ""],
      ]} />

      <Sect title="Address" rows={[
        ["Permanent address", fullAddress(f.address)],
        ["Correspondence address", f.corr_same ? "Same as the permanent address" : fullAddress(f.corr_address)],
      ]} />

      <Sect title="Education" rows={[
        ["Last school attended", f.last_school || ""],
        ["Last class passed", app.class === "10" && app.stream === "1" ? (f.highest_class || "") : null],
        ["10th board", app.class === "12" ? (f.board_10 || "") : null],
        ["10th year / roll no", app.class === "12" ? [f.year_10, f.roll_10].filter(Boolean).join(" / ") : null],
        ["Failed exam", toc ? [f.failed_board, f.failed_year, f.failed_roll && `roll ${f.failed_roll}`].filter(Boolean).join(", ") : null],
        ["TOC subjects", toc ? (f.toc_subjects || []).filter((t) => t.name).map((t) => t.name + (t.marks ? ` (${t.marks} marks)` : "")).join(", ") : null],
      ]} />

      <Sect title="Subjects" rows={[["Selected", subjects.join(", ")]]} />

      <Sect title="Study centre" rows={[
        ["Centre", c ? `${c.name} (AI code ${c.code})` : "Not allotted yet"],
        ["Centre address", c ? [c.address, c.district, c.state, c.pincode].filter(Boolean).join(", ") : null],
      ]} />

      <Sect title="Documents" rows={(app.slots || []).map((s) => [s.label, s.doc ? (s.doc.status === "approved" ? "Verified" : s.doc.status === "rejected" ? "Rejected" : "Uploaded") : s.original ? "Original at the centre" : "Not uploaded"])} />

      <p className="af-muted" style={{ marginTop: 8 }}>Printed from SS Coaching admin on {fmtDT(new Date())}</p>
    </ApprovedShell>
  );
}

export const getServerSideProps = withAdminAuth(async () => ({ props: {} }), { feature: "online-admissions" });
