// Dashboard block for sub-admins with Online Admissions access: their own
// files only (assigned to them), today's work and recently updated files.
import Link from "next/link";
import { useEffect, useState } from "react";
import { QUEUE_TABS, countOf } from "@/components/OnlineAdmission/queue";

const DESK = "/dashboard/admin/online-admissions";
const fmtDT = (s) => (s ? new Date(s).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }) : "-");

// Stages a consultant works on, in order (same as the desk queue)
const STAGES = ["new", "docs", "verify", "changes", "payment", "nios", "enrol", "done"];

export default function OaDashboard() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/online-admission/staff/my-summary")
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error || "Could not load"); setS(d); })
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <div style={{ color: "#b42318", fontSize: 14 }}>{err}</div>;
  if (!s) return <div style={{ color: "#6b6f80", fontSize: 14 }}>Loading your admissions...</div>;

  const b = s.by_status || {};
  const tab = (k) => QUEUE_TABS.find((t) => t.key === k);
  const open = countOf(b, ["lead", "docs_requested", "submitted", "changes_requested", "verified", "paid", "form_in_progress", "submitted_to_nios"]);
  const needAction = countOf(b, ["lead", "submitted"]);
  const cards = [
    ["Open files with you", open, "Not completed or cancelled", `${DESK}/applications?tab=all&mine=1`],
    ["Needs your action", needAction, "New enquiries and documents to verify", `${DESK}/applications?tab=new&mine=1`],
    ["Awaiting payment", countOf(b, ["verified"]), "Verified, student not paid yet", `${DESK}/applications?tab=payment&mine=1`],
    ["Admissions this month", s.paid_month, `${s.paid_today} paid today`, `${DESK}/applications?tab=nios&mine=1`],
    ["Forms approved this month", s.approved_month, `${s.approved_today} approved today`, `${DESK}/approved`],
    ["Completed", countOf(b, ["enrolled", "exam_fee_paid"]), "Enrollment number issued", `${DESK}/applications?tab=done&mine=1`],
  ];
  const w = s.work_today || {};

  return (
    <div className="oa-dash">
      <style>{`
        .oa-dash h5 { font-size: 15px; font-weight: 700; color: #1d1d2b; margin: 0 0 10px; }
        .oa-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
        .oa-card { display: block; background: #fff; border: 1px solid #e6e8f0; border-radius: 12px; padding: 16px 18px; text-decoration: none; color: inherit; transition: border-color .15s; }
        .oa-card:hover { border-color: #4441e5; }
        .oa-card .k { font-size: 13px; color: #6b6f80; font-weight: 500; }
        .oa-card .v { font-size: 28px; font-weight: 700; color: #1d1d2b; line-height: 1.25; margin: 2px 0; }
        .oa-card .h { font-size: 12.5px; color: #8a8ea0; }
        .oa-two { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 14px; }
        .oa-box { background: #fff; border: 1px solid #e6e8f0; border-radius: 12px; padding: 16px 18px; }
        .oa-row { display: flex; justify-content: space-between; align-items: center; padding: 9px 0; border-bottom: 1px solid #f0f1f5; font-size: 14px; color: #1d1d2b; text-decoration: none; }
        .oa-row:last-child { border-bottom: 0; }
        .oa-row:hover { color: #4441e5; }
        .oa-n { min-width: 30px; text-align: center; font-weight: 700; font-size: 13px; padding: 2px 8px; border-radius: 20px; background: #f1f1f8; color: #3f3dc8; }
        .oa-n.zero { color: #9a9eb0; background: #f6f6f9; }
        .oa-muted { color: #6b6f80; font-size: 12.5px; }
        .oa-work { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px; }
        .oa-work div { background: #f8f8fc; border-radius: 10px; padding: 10px 12px; }
        .oa-work b { display: block; font-size: 20px; color: #1d1d2b; }
        .oa-work span { font-size: 12px; color: #6b6f80; }
        @media (max-width: 1100px) { .oa-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .oa-two { grid-template-columns: 1fr; } }
        @media (max-width: 560px) { .oa-grid, .oa-work { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      `}</style>

      <h5>Your online admissions</h5>
      <div className="oa-grid">
        {cards.map(([k, v, h, href]) => (
          <Link key={k} href={href} className="oa-card">
            <div className="k">{k}</div>
            <div className="v">{v}</div>
            <div className="h">{h}</div>
          </Link>
        ))}
      </div>

      <div className="oa-two">
        <div className="oa-box">
          <h5>Your work queue</h5>
          {STAGES.map((k) => {
            const t = tab(k);
            if (!t) return null;
            const n = countOf(b, t.status);
            return (
              <Link key={k} href={`${DESK}/applications?tab=${k}&mine=1`} className="oa-row">
                <span>{t.label}</span>
                <span className={`oa-n${n ? "" : " zero"}`}>{n}</span>
              </Link>
            );
          })}
        </div>

        <div className="oa-box">
          <h5>Your work today</h5>
          <div className="oa-work">
            <div><b>{w.forms_filled || 0}</b><span>Form saves</span></div>
            <div><b>{w.docs_requested || 0}</b><span>Docs asked</span></div>
            <div><b>{w.verified || 0}</b><span>Verified</span></div>
            <div><b>{w.docs_uploaded || 0}</b><span>Docs uploaded</span></div>
          </div>
          <h5>Recently updated files</h5>
          {!s.recent?.length ? <div className="oa-muted">No files assigned to you yet.</div> : s.recent.map((x) => (
            <Link key={x.id} href={`${DESK}/applications/${x.id}`} className="oa-row">
              <span>
                {x.name || x.ref_no}
                <div className="oa-muted">{x.ref_no} · Class {x.class}th · {x.status_label}{x.approved ? " · Form approved" : ""}</div>
              </span>
              <span className="oa-muted" style={{ whiteSpace: "nowrap", marginLeft: 10 }}>{fmtDT(x.updated_at)}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
