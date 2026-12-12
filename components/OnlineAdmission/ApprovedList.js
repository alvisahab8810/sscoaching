// List of admission forms approved by the student (read only). Used on the
// "Approved forms" page (main admin) and the "Approved forms" tab of the desk.
// The API returns only the sub-admin's own files to a sub-admin.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api } from "./client";
import { AF_CSS, fmtDT } from "./ApprovedShell";

// Day of a date in India, as YYYY-MM-DD (to compare with the date inputs)
const dayIST = (s) => (s ? new Date(new Date(s).getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10) : "");
const todayIST = () => dayIST(new Date());
const fmtD = (s) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "-");
const fmtT = (s) => (s ? new Date(s).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }) : "");

const EMPTY = { q: "", from: "", to: "", cls: "", stream: "", staff: "", pay: "" };

function When({ at, by }) {
  if (!at) return <span className="af-muted">-</span>;
  return (
    <>
      <div>{fmtD(at)}</div>
      <div className="af-muted">{fmtT(at)}{by ? ` · ${by}` : ""}</div>
    </>
  );
}

export default function ApprovedList({ showHeader = true }) {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [fl, setFl] = useState(EMPTY);
  const set = (k, v) => setFl((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    api("GET", "/staff/approved-forms").then((r) => { setItems(r.items || []); setIsAdmin(!!r.is_admin); }).catch((e) => setErr(e.message || "Could not load"));
  }, []);

  // Everyone who filled or sent a form, for the staff filter
  const staffNames = useMemo(() => [...new Set((items || []).flatMap((x) => [x.form_first_filled_by, x.form_last_updated_by, x.sent_by]).filter(Boolean))].sort(), [items]);
  const streams = useMemo(() => [...new Set((items || []).map((x) => x.stream).filter(Boolean))].sort(), [items]);

  const list = useMemo(() => {
    if (!items) return [];
    const s = fl.q.trim().toLowerCase();
    return items.filter((x) => {
      if (s && ![x.ref_no, x.name, x.mobile, x.course].join(" ").toLowerCase().includes(s)) return false;
      const d = dayIST(x.approved_at);
      if (fl.from && d < fl.from) return false;
      if (fl.to && d > fl.to) return false;
      if (fl.cls && x.class !== fl.cls) return false;
      if (fl.stream && x.stream !== fl.stream) return false;
      if (fl.staff && ![x.form_first_filled_by, x.form_last_updated_by, x.sent_by].includes(fl.staff)) return false;
      if (fl.pay === "paid" && !x.paid_at) return false;
      if (fl.pay === "unpaid" && x.paid_at) return false;
      return true;
    });
  }, [items, fl]);

  const today = todayIST();
  const stats = items ? [
    ["Approved forms", items.length],
    ["Approved today", items.filter((x) => dayIST(x.approved_at) === today).length],
    ["Paid", items.filter((x) => x.paid_at).length],
    ["Payment pending", items.filter((x) => !x.paid_at).length],
  ] : [];
  const anyFilter = Object.keys(EMPTY).some((k) => fl[k]);

  return (
    <>
      <style>{AF_CSS}</style>
      <style>{`
        .af-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 16px; }
        .af-stat { background: #fff; border: 1px solid #e6e8f0; border-radius: 12px; padding: 14px 16px; }
        .af-stat b { display: block; font-size: 24px; color: #1d1d2b; line-height: 1.2; }
        .af-stat span { color: #6b6f80; font-size: 13px; }
        .af-filters { display: grid; grid-template-columns: 2fr repeat(6, minmax(0, 1fr)); gap: 10px; align-items: end; }
        .af-filters label { display: block; font-size: 11.5px; font-weight: 600; color: #6b6f80; margin-bottom: 4px; text-transform: uppercase; letter-spacing: .04em; }
        .af-filters input, .af-filters select { width: 100%; min-width: 0; border: 1px solid #d9dbe6; border-radius: 8px; padding: 8px 10px; font-size: 13.5px; background: #fff; height: 38px; }
        .af-list { table-layout: fixed; }
        .af-list th:nth-child(1) { width: 22%; } .af-list th:nth-child(2) { width: 19%; }
        .af-list th:nth-child(3), .af-list th:nth-child(4), .af-list th:nth-child(5) { width: 14%; }
        .af-list th:nth-child(6) { width: 17%; }
        .af-list td { word-wrap: break-word; }
        .af-list tbody tr:hover { background: #fafaff; }
        .af-name { font-weight: 600; color: #1d1d2b; }
        .af-tag { display: inline-block; font-size: 11.5px; font-weight: 600; padding: 2px 8px; border-radius: 20px; margin-top: 4px; }
        .af-tag.ok { background: #e7f6ec; color: #1e7b43; } .af-tag.wait { background: #fff4e0; color: #9a5b00; }
        @media (max-width: 1280px) { .af-filters { grid-template-columns: repeat(4, minmax(0, 1fr)); } .af-filters .af-q { grid-column: span 4; } }
        @media (max-width: 900px) { .af-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } .af-filters { grid-template-columns: repeat(2, minmax(0, 1fr)); } .af-filters .af-q { grid-column: span 2; } .af-list { min-width: 900px; } }
      `}</style>

      {showHeader && (
        <div className="mb-3">
          <h1 className="af-title">Approved forms</h1>
          <p className="af-sub">Admission forms filled by our team and approved by the student. View and print only.</p>
        </div>
      )}

      {items && (
        <div className="af-stats">
          {stats.map(([k, v]) => <div key={k} className="af-stat"><b>{v}</b><span>{k}</span></div>)}
        </div>
      )}

      <div className="af-card">
        <div className="af-filters">
          <div className="af-q">
            <label>Search</label>
            <input placeholder="Name, mobile, ref no, course" value={fl.q} onChange={(e) => set("q", e.target.value)} />
          </div>
          <div>
            <label>Approved from</label>
            <input type="date" value={fl.from} max={fl.to || undefined} onChange={(e) => set("from", e.target.value)} />
          </div>
          <div>
            <label>Approved to</label>
            <input type="date" value={fl.to} min={fl.from || undefined} onChange={(e) => set("to", e.target.value)} />
          </div>
          <div>
            <label>Class</label>
            <select value={fl.cls} onChange={(e) => set("cls", e.target.value)}>
              <option value="">All</option><option value="10">10th</option><option value="12">12th</option>
            </select>
          </div>
          <div>
            <label>Stream</label>
            <select value={fl.stream} onChange={(e) => set("stream", e.target.value)}>
              <option value="">All</option>
              {streams.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {isAdmin && <div>
            <label>Staff</label>
            <select value={fl.staff} onChange={(e) => set("staff", e.target.value)}>
              <option value="">All</option>
              {staffNames.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>}
          <div>
            <label>Payment</label>
            <select value={fl.pay} onChange={(e) => set("pay", e.target.value)}>
              <option value="">All</option><option value="paid">Paid</option><option value="unpaid">Pending</option>
            </select>
          </div>
        </div>
        <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
          <span className="af-muted">{items ? `Showing ${list.length} of ${items.length}` : ""}</span>
          <div className="d-flex gap-2">
            <button type="button" className="af-btn" onClick={() => setFl((x) => ({ ...x, from: today, to: today }))}>Today</button>
            {anyFilter && <button type="button" className="af-btn" onClick={() => setFl(EMPTY)}>Clear filters</button>}
          </div>
        </div>
      </div>

      <div className="af-card" style={{ padding: 0, overflowX: "auto" }}>
        {err ? <p style={{ padding: 20, color: "#b42318" }}>{err}</p>
          : !items ? <p style={{ padding: 20 }} className="af-muted">Loading...</p>
          : !list.length ? <p style={{ padding: 20 }} className="af-muted">{items.length ? "No form matches these filters." : "No approved forms yet."}</p>
          : (
            <table className="af-table af-list">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Form filled</th>
                  <th>Sent for approval</th>
                  <th>Approved by student</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((x) => (
                  <tr key={x.id}>
                    <td>
                      <div className="af-name">{x.name || "-"}</div>
                      <div className="af-muted">{x.mobile ? `+91 ${x.mobile}` : ""}</div>
                      <div className="af-muted">{x.ref_no}</div>
                    </td>
                    <td>
                      <div>{x.course || `Class ${x.class}th`}</div>
                      <div className="af-muted">{x.stream}</div>
                      <span className={`af-tag ${x.paid_at ? "ok" : "wait"}`}>{x.paid_at ? "Paid" : "Payment pending"}</span>
                    </td>
                    <td>
                      <When at={x.form_first_filled_at} by={x.form_first_filled_by} />
                      {x.form_last_updated_at && x.form_last_updated_at !== x.form_first_filled_at && (
                        <div className="af-muted" style={{ marginTop: 4 }} title={fmtDT(x.form_last_updated_at)}>Edited {fmtT(x.form_last_updated_at)}{x.form_last_updated_by ? ` · ${x.form_last_updated_by}` : ""}</div>
                      )}
                    </td>
                    <td><When at={x.sent_at} by={x.sent_by} /></td>
                    <td><b><When at={x.approved_at} /></b></td>
                    <td style={{ textAlign: "right" }}>
                      <div className="d-inline-flex gap-2">
                        <Link className="af-btn" href={`/dashboard/admin/approved-forms/${x.id}`}>View</Link>
                        <Link className="af-btn" href={`/dashboard/admin/approved-forms/${x.id}?print=1`}>Print</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
    </>
  );
}
