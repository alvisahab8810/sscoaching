import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { toast } from "sonner";
import { FiArrowLeft, FiCheck, FiCheckCircle, FiExternalLink, FiFileText, FiUpload, FiX } from "react-icons/fi";
import { withAdminAuth } from "@/lib/withAdminAuth";
import { SCIENCE_CODES } from "@/lib/onlineAdmission/config";
import DeskShell, { DESK, useStats } from "@/components/OnlineAdmission/DeskShell";
import CentreFinder from "@/components/OnlineAdmission/CentreFinder";
import {
  CallStudent, ShareLink, DocRequest, CoursePanel, StaffFormEditor, PAID_OR_LATER,
} from "@/components/OnlineAdmission/StaffV2";
import { api, rupee, when, dateOnly, EXTRA_DOC_LABEL } from "@/components/OnlineAdmission/client";
import { CopyBtn, Field, Pill, Spinner, cx } from "@/components/OnlineAdmission/ui";
import a from "@/components/OnlineAdmission/App.module.css";
import d from "@/components/OnlineAdmission/Desk.module.css";

const OFFLINE_MODES = ["UPI", "Cash", "Bank transfer", "Card (POS)"];

export default function AdmissionFile() {
  const router = useRouter();
  const { id } = router.query;
  const { stats } = useStats();
  const [app, setApp] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api("GET", `/staff/applications/${id}`).then(setApp).catch(setError);
  }, [id]);

  /** Runs a staff action; the API answers with the updated file. Returns true on success. */
  const act = useCallback(async (path, body, msg) => {
    setBusy(true);
    try {
      const next = await api("POST", path, body ?? {});
      setApp(next);
      if (msg) toast.success(msg);
      return true;
    } catch (e) {
      toast.error(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const name = app?.form?.full_name || (app ? "Name not filled" : "Application");
  return (
    <DeskShell active="applications" title={name} isAdmin={stats?.is_admin} error={error}
      sub={app ? [app.ref_no || "Draft", `Class ${app.class}th`, app.track ? (app.track === "science" ? "Science" : "Commerce") : "", app.stream_info?.label, app.student?.mobile].filter(Boolean).join(", ") : ""}
      actions={app && <Header app={app} act={act} busy={busy} isAdmin={!!stats?.is_admin} />}>
      {!app ? <Spinner /> : <File app={app} act={act} busy={busy} isAdmin={!!stats?.is_admin} />}
    </DeskShell>
  );
}

function Header({ app, act, busy, isAdmin }) {
  const photo = app.slots.find((s) => s.type === "photo" && s.doc);
  // Main admin can hand the file to another admission team member
  const [team, setTeam] = useState(null);
  useEffect(() => {
    if (isAdmin) api("GET", "/staff/team").then((r) => setTeam(r.members.filter((m) => m.active))).catch(() => setTeam([]));
  }, [isAdmin]);
  return (
    <div className={d.dhead} style={{ margin: 0 }}>
      <div className={d.avatar}>{photo ? <img src={photo.doc.url} alt="" /> : <FiFileText size={24} />}</div>
      <Pill status={app.status}>{app.status_info?.label}</Pill>
      {app.is_test && <Pill tone="warn">Test file, ₹{app.price}</Pill>}
      {app.track && <Pill tone="navy">{app.track === "science" ? "Science" : "Commerce"}</Pill>}
      {isAdmin && team ? (
        <select className={a.input} style={{ width: "auto", minHeight: 34, padding: "4px 10px", fontSize: 13 }} disabled={busy}
          value={app.consultant?.id || "none"} aria-label="Assigned to"
          onChange={(e) => act(`/staff/applications/${app.id}/assign`, { to: e.target.value }, "Assignment changed")}>
          <option value="none">Unassigned</option>
          {app.consultant?.id && !team.some((m) => m.id === app.consultant.id) && <option value={app.consultant.id}>{app.consultant.name}</option>}
          {team.map((m) => <option key={m.id} value={m.id}>With {m.name}</option>)}
        </select>
      ) : app.consultant ? (
        <span className={cx(a.small, a.muted)}>With {app.consultant.name}</span>
      ) : (
        <button type="button" className={cx(a.btn, a.sm, a.ghost)} disabled={busy}
          onClick={() => act(`/staff/applications/${app.id}/claim`, null, "Assigned to you")}>Assign to me</button>
      )}
      <Link href={`${DESK}/applications`} className={cx(a.btn, a.sm, a.ghost)}><FiArrowLeft size={15} /> Queue</Link>
    </div>
  );
}

function File({ app, act, busy, isAdmin }) {
  const [changing, setChanging] = useState(false);
  const allotting = ["paid", "form_in_progress"].includes(app.status) && (!app.centre || changing);
  return (
    <div className={d.detail}>
      <div style={{ minWidth: 0 }}>
        {allotting && <AllotCard app={app} act={act} changing={!!app.centre} onDone={() => setChanging(false)} />}
        <Tabs app={app} act={act} busy={busy} />
      </div>
      <div>
        <ActionPanel app={app} act={act} busy={busy} isAdmin={isAdmin} onChangeCentre={() => setChanging(true)} />
        {app.toc_original && app.status !== "cancelled" && <TocPanel app={app} act={act} busy={busy} />}
        {/* Course is now set inside "Edit form".
        {app.flow === "v2" && !PAID_OR_LATER.includes(app.status) && app.status !== "cancelled" && <CoursePanel key={`${app.track}-${app.stream}-${app.block}`} app={app} act={act} busy={busy} />} */}
        <SummaryPanel app={app} />
        {(app.next || []).includes("cancelled") && <CancelFile app={app} act={act} busy={busy} />}
      </div>
    </div>
  );
}

function AllotCard({ app, act, changing, onDone }) {
  const picking = useRef(false);
  const sci = app.subjects_full.some((s) => SCIENCE_CODES.includes(s.code));
  return (
    <div className={a.card} style={{ marginBottom: 16 }}>
      <div className={a.row}>
        <h3 className={a.grow}>{changing ? "Change the study centre" : "Allot a study centre"}</h3>
        {changing && <button type="button" className={cx(a.btn, a.sm, a.ghost)} onClick={onDone}>Cancel</button>}
      </div>
      <p className={cx(a.small, a.muted)} style={{ margin: "6px 0 12px" }}>
        Class {app.class}th{sci ? ", science subjects chosen so only centres with science are shown" : ""}. Student pincode is pre-filled.
      </p>
      <CentreFinder
        pin={app.form?.address?.pincode || ""}
        course={app.class}
        science={sci}
        compact
        onPick={async (c) => {
          if (picking.current) return; // one allotment per click
          picking.current = true;
          const ok = await act(`/staff/applications/${app.id}/centre`, { code: c.code }, `Allotted ${c.name}`);
          picking.current = false;
          if (ok) onDone();
        }}
      />
    </div>
  );
}

/* ---------------- tabs ---------------- */
function Tabs({ app, act, busy }) {
  const [tab, setTab] = useState("details");
  const T = {
    details: "Form details",
    documents: `Documents (${app.slots.filter((s) => s.doc).length}/${app.slots.length})`,
    timeline: "Timeline and notes",
  };
  return (
    <div>
      <div className={d.subtabs} role="tablist">
        {Object.entries(T).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {tab === "details" ? <DetailsTab app={app} act={act} busy={busy} /> : tab === "documents" ? <DocsTab app={app} act={act} busy={busy} /> : <TimelineTab app={app} act={act} busy={busy} />}
    </div>
  );
}

function KV({ k, v, copy = true }) {
  const has = v !== undefined && v !== null && v !== "";
  return (
    <div className={d.kvrow}>
      <span className={d.k}>{k}</span>
      <span className={d.v}>{has ? v : <span className={a.muted}>-</span>}</span>
      {has && copy ? <CopyBtn text={String(v)} label={k} /> : <span />}
    </div>
  );
}

function DetailsTab({ app, act, busy }) {
  const [editing, setEditing] = useState(false);
  const canEdit = app.flow === "v2" && app.status !== "cancelled";
  if (editing) return <StaffFormEditor app={app} act={act} busy={busy} onDone={() => setEditing(false)} />;
  return (
    <>
      {canEdit && (
        <div className={a.row} style={{ marginBottom: 12 }}>
          <span className={cx(a.small, a.muted, a.grow)}>Fill the form while talking to the student. The student can&apos;t edit it.</span>
          <button type="button" className={cx(a.btn, a.sm)} onClick={() => setEditing(true)}>Edit form</button>
        </div>
      )}
      <DetailsSheet app={app} />
    </>
  );
}

/** One line with every part of an address, for a single copy. */
const fullAddress = (x = {}) =>
  [x.line1, x.city, x.post_office && `PO ${x.post_office}`, x.district, x.state, x.pincode].filter((v) => String(v || "").trim()).join(", ");

function DetailsSheet({ app }) {
  const f = app.form || {};
  const ad = f.address || {};
  const S = app.stream_info || {};
  const v = app.validation || { errors: {}, warnings: [] };
  const toc = app.stream === "2" || f.toc_wanted;
  const courseSet = app.flow !== "v2" || !!f.course_set || PAID_OR_LATER.includes(app.status);
  return (
    <div>
      {Object.keys(v.errors).length > 0 && (
        <div className={cx(a.note, a.noteBad)} style={{ marginBottom: 12 }}><b>Form problems: </b>{Object.values(v.errors).join(". ")}</div>
      )}
      {v.warnings.length > 0 && <div className={cx(a.note, a.noteWarn)} style={{ marginBottom: 12 }}>{v.warnings.join(". ")}</div>}
      <p className={cx(a.small, a.muted)}>Laid out in the order of the NIOS SDMIS admission form. Use the copy buttons while filling.</p>

      <div className={d.sheet}>
        <h4>Course</h4>
        <KV k="Course" v={app.class === "10" ? "Secondary (Class 10th)" : "Senior Secondary (Class 12th)"} />
        {app.flow === "v2" && <KV k="Pro batch" v={app.course_label} copy={false} />}
        {/* v2: stream and block show only after the team chooses them in Edit form */}
        <KV k="Stream" v={!courseSet ? "" : `Stream ${app.stream || "1"}`} />
        {(!courseSet || app.stream === "1") && <KV k="Block" v={courseSet ? `Block ${app.block}` : ""} />}
        <KV k="Exam session" v={courseSet ? S.exam : ""} copy={false} />
        <KV k="Medium" v={f.medium} />
        <KV k="Transfer of credit (TOC)" v={toc ? "Yes" : "No"} copy={false} />
      </div>
      <div className={d.sheet}>
        <h4>Personal details</h4>
        <KV k="Name" v={f.full_name} />
        <KV k="Father's name" v={f.father_name} />
        <KV k="Mother's name" v={f.mother_name} />
        <KV k="Date of birth" v={f.dob ? f.dob.split("-").reverse().join("/") : ""} />
        <KV k="Gender" v={f.gender} />
        {app.flow !== "v2" && <KV k="Category" v={f.category} />}
        {app.flow !== "v2" && <KV k="Religion" v={f.religion} />}
        <KV k="Aadhaar" v={f.aadhaar} />
        {app.flow !== "v2" && <KV k="Disability" v={f.disability === "yes" ? "Yes" : "No"} copy={false} />}
      </div>
      <div className={d.sheet}>
        <h4>Contact</h4>
        <KV k="Mobile" v={app.student?.mobile} />
        <KV k="Alternate mobile" v={f.alt_mobile} />
        <KV k="Email" v={f.email} />
      </div>
      <div className={d.sheet}>
        <h4>{app.flow === "v2" ? "Permanent address" : "Address"}</h4>
        <KV k="Full address" v={fullAddress(ad)} />
        <KV k="House / street" v={ad.line1} />
        <KV k="Village / town / city" v={ad.city} />
        <KV k="Post office" v={ad.post_office} />
        <KV k="District" v={ad.district} />
        <KV k="State" v={ad.state} />
        <KV k="Pincode" v={ad.pincode} />
      </div>
      {app.flow === "v2" && (
        <div className={d.sheet}>
          <h4>Correspondence address</h4>
          {f.corr_same === true ? (
            <KV k="Correspondence address" v="Same as the permanent address" copy={false} />
          ) : (
            <>
              <KV k="Full address" v={fullAddress(f.corr_address)} />
              <KV k="House / street" v={f.corr_address?.line1} />
              <KV k="Village / town / city" v={f.corr_address?.city} />
              <KV k="Post office" v={f.corr_address?.post_office} />
              <KV k="District" v={f.corr_address?.district} />
              <KV k="State" v={f.corr_address?.state} />
              <KV k="Pincode" v={f.corr_address?.pincode} />
            </>
          )}
        </div>
      )}
      <div className={d.sheet}>
        <h4>Education</h4>
        <KV k="Last school" v={f.last_school} />
        {app.class === "10" && ["1", "3", "4"].includes(app.stream) && <KV k="Last class passed" v={f.highest_class} copy={false} />}
        {app.class === "12" && (
          <>
            <KV k="10th board" v={f.board_10} />
            <KV k="10th year" v={f.year_10} />
            <KV k="10th roll no." v={f.roll_10} />
          </>
        )}
        {toc && (
          <>
            <KV k="Failed exam board" v={f.failed_board} />
            <KV k="Failed exam year" v={f.failed_year} />
            <KV k="Failed exam roll no." v={f.failed_roll} />
            <KV k="TOC subjects" v={(f.toc_subjects || []).filter((t) => t.name).map((t) => `${t.name}${t.marks ? ` (${t.marks})` : ""}`).join(", ")} />
          </>
        )}
      </div>
      <div className={d.sheet}>
        <h4>Subjects ({app.subjects_full.length})</h4>
        {app.subjects_full.map((s) => <KV key={s.code} k={String(s.code)} v={s.name + (s.practical ? ", has practical" : "")} />)}
      </div>
    </div>
  );
}

function Viewer({ view, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (view && el && !el.open) el.showModal();
    if (!view && el?.open) el.close();
  }, [view]);
  return (
    <dialog ref={ref} className={d.viewer} onClose={onClose} onCancel={onClose}>
      {view && (
        <>
          <div className={d.bar}>
            <b>{view.label}</b>
            <div className={a.row}>
              <a className={cx(a.btn, a.sm, a.ghost)} style={{ color: "#fff" }} href={view.doc.url} target="_blank" rel="noopener noreferrer"><FiExternalLink size={14} /> Open in new tab</a>
              <button type="button" className={cx(a.btn, a.sm)} onClick={onClose}>Close</button>
            </div>
          </div>
          {view.doc.mime === "application/pdf" ? <iframe src={view.doc.url} title={view.label} /> : <img src={view.doc.url} alt={view.label} />}
        </>
      )}
    </dialog>
  );
}

/** Team uploads a file for the student, e.g. one the student sent on WhatsApp. */
function StaffUpload({ sl, appId, act, busy, replace }) {
  const ref = useRef(null);
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f || tooBig(f)) return;
    const fd = new FormData();
    fd.append("type", sl.type);
    fd.append("file", f);
    await act(`/staff/applications/${appId}/upload-doc`, fd, `${sl.label} uploaded`);
  };
  return (
    <>
      <input ref={ref} type="file" hidden accept={sl.accept === "image" ? "image/jpeg,image/png,image/webp" : "image/*,application/pdf"} onChange={pick} />
      <button type="button" className={cx(a.btn, a.sm, a.ghost)} disabled={busy} onClick={() => ref.current?.click()}>
        <FiUpload size={14} /> {replace ? "Replace with a new file" : "Upload for the student"}
      </button>
    </>
  );
}

function DocCard({ sl, reviewing, act, busy, onView, appId, uploadable }) {
  const [remark, setRemark] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const doc = sl.doc;
  const status = doc ? doc.status : "missing";
  return (
    <div className={cx(d.doc, d[status])}>
      {doc ? (
        <button type="button" className={d.pv} onClick={() => onView({ doc, label: sl.label })} aria-label={`View ${sl.label}`}>
          <span className={d.pvTag}>
            <Pill tone={doc.status === "approved" ? "ok" : doc.status === "rejected" ? "bad" : "warn"}>
              {doc.status === "pending" ? "Needs review" : doc.status === "approved" ? "Approved" : "Rejected"}
            </Pill>
          </span>
          {doc.mime?.startsWith("image/") ? <img src={doc.url} alt="" /> : <><FiFileText size={34} /> PDF, click to open</>}
        </button>
      ) : (
        <div className={d.pv} style={{ cursor: "default" }}><FiFileText size={28} /> {sl.original ? "Original at the centre (student's choice)" : "Not uploaded"}</div>
      )}
      <div className={d.meta}>
        <b>{sl.label}{!sl.required && <span className={d.metaSub} style={{ fontWeight: 400 }}> (optional)</span>}</b>
        {doc && <span className={d.metaSub}>Uploaded {when(doc.uploaded_at)}</span>}
        {doc?.source === "digilocker" && <span><Pill tone="navy">DigiLocker copy</Pill></span>}
        {doc?.by_staff && <span><Pill tone="navy">Uploaded by our team</Pill></span>}
        {doc?.remark && <div className={a.small} style={{ color: "var(--bad)" }}>{doc.remark}</div>}
        {sl.history.length > 0 && (
          <details className={a.tiny}>
            <summary className={a.muted} style={{ cursor: "pointer" }}>{sl.history.length} earlier version(s)</summary>
            {sl.history.map((h) => (
              <div key={h.id}>
                <button type="button" className={a.linkBtn} onClick={() => onView({ doc: h, label: `${sl.label}, earlier version` })}>{when(h.uploaded_at)}</button>
                {h.source === "digilocker" && <span className={a.muted}> (DigiLocker)</span>}
                {h.status === "rejected" && <span className={a.muted}> rejected{h.remark ? `: ${h.remark}` : ""}</span>}
              </div>
            ))}
          </details>
        )}
        {doc && reviewing && (
          <>
            <div className={d.acts}>
              <button type="button" className={cx(a.btn, a.sm, a.okBtn)} disabled={busy || doc.status === "approved"}
                onClick={() => act(`/staff/documents/${doc.id}/review`, { status: "approved" }, `${sl.label} approved`)}>
                <FiCheck size={14} /> Approve
              </button>
              <button type="button" className={cx(a.btn, a.sm, a.danger)} disabled={busy} aria-expanded={rejecting}
                onClick={() => setRejecting((v) => !v)}>
                <FiX size={14} /> Reject
              </button>
            </div>
            {rejecting && (
              <div className={d.rejectBox}>
                <input className={a.input} placeholder="Reason, e.g. photo is blurred" value={remark} onChange={(e) => setRemark(e.target.value)} />
                <button type="button" className={cx(a.btn, a.sm, a.danger)} disabled={busy}
                  onClick={async () => {
                    if (!remark.trim()) return toast.error("Write the reason so the student knows what to fix");
                    if (await act(`/staff/documents/${doc.id}/review`, { status: "rejected", remark: remark.trim() }, `${sl.label} rejected`)) { setRemark(""); setRejecting(false); }
                  }}>
                  Reject with this reason
                </button>
              </div>
            )}
          </>
        )}
        {uploadable && (
          <div className={d.acts}>
            <StaffUpload sl={sl} appId={appId} act={act} busy={busy} replace={!!doc} />
          </div>
        )}
      </div>
    </div>
  );
}

function DocsTab({ app, act, busy }) {
  const [view, setView] = useState(null);
  const reviewing = ["submitted", "verified", "changes_requested"].includes(app.status) || (app.flow === "v2" && app.status === "docs_requested");
  return (
    <div>
      {!reviewing && <p className={cx(a.small, a.muted)}>{app.status === "lead" ? "Choose the documents to ask for in the panel on the right." : "Documents can be approved or rejected while the file is under verification."}</p>}
      {app.flow === "v2" && !app.slots.length && app.status !== "lead" && <p className={cx(a.small, a.muted)}>No document has been asked for yet.</p>}
      {app.slots.length > 0 && app.status !== "cancelled" && (
        <p className={cx(a.small, a.muted)}>If the student sends a document on WhatsApp, download it and use “Upload for the student”. Files you upload count as approved.</p>
      )}
      <div className={d.docgrid}>
        {app.slots.map((sl) => <DocCard key={sl.type} sl={sl} reviewing={reviewing} act={act} busy={busy} onView={setView} appId={app.id} uploadable={app.status !== "cancelled"} />)}
        {app.extra_docs.map((x) => {
          const label = EXTRA_DOC_LABEL[x.type] || x.type;
          return (
            <div key={x.id} className={cx(d.doc, d.approved)}>
              <button type="button" className={d.pv} onClick={() => setView({ doc: x, label })} aria-label={`View ${label}`}>
                {x.mime?.startsWith("image/") ? <img src={x.url} alt="" /> : <><FiFileText size={34} /> PDF, click to open</>}
              </button>
              <div className={d.meta}><b>{label}</b><span className={d.metaSub}>Uploaded {when(x.uploaded_at)}</span></div>
            </div>
          );
        })}
      </div>
      <Viewer view={view} onClose={() => setView(null)} />
    </div>
  );
}

function TimelineTab({ app, act, busy }) {
  const [msg, setMsg] = useState("");
  const [share, setShare] = useState(false);
  const add = async () => {
    if (!msg.trim()) return toast.error("Write the note first");
    if (await act(`/staff/applications/${app.id}/note`, { message: msg.trim(), share }, "Note added")) { setMsg(""); setShare(false); }
  };
  return (
    <div>
      <div className={a.card} style={{ marginBottom: 14 }}>
        <textarea className={cx(a.input, d.textarea)} placeholder="Add a note: call summary, original marksheet received, NIOS query…" value={msg} onChange={(e) => setMsg(e.target.value)} />
        <div className={a.row} style={{ marginTop: 10 }}>
          <label className={cx(a.small, a.row)} style={{ gap: 6, cursor: "pointer" }}>
            <input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} /> Show this note to the student
          </label>
          <span className={a.grow} />
          <button type="button" className={cx(a.btn, a.sm)} disabled={busy} onClick={add}>Add note</button>
        </div>
      </div>
      <div className={a.card}>
        <h3 style={{ marginBottom: 14 }}>Activity</h3>
        <ul className={d.tl}>
          {[...app.events].reverse().map((e) => (
            <li key={e.id} className={e.visible_to_student ? "" : d.internal}>
              <div>{e.message}</div>
              <div className={d.by}>{when(e.created_at)}, {e.actor_name || e.actor_role}{e.visible_to_student ? "" : ", internal"}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- the action panel: one next step per stage ---------------- */
function Panel({ stage, title, children }) {
  return (
    <div className={d.panel}>
      {stage && <span className={d.stage}>{stage}</span>}
      <h3>{title}</h3>
      {children}
    </div>
  );
}

const fileInput = (setFile) => (
  <input type="file" accept="image/*,application/pdf" className={a.small} onChange={(e) => setFile(e.target.files?.[0] || null)} />
);
const tooBig = (f) => f && f.size > 5 * 1024 * 1024 && (toast.error("The file is larger than 5 MB"), true);

function ActionPanel(props) {
  const { app } = props;
  switch (app.status) {
    case "lead": return <LeadPanel {...props} />;
    case "docs_requested": return <DocsWaitPanel {...props} />;
    case "draft":
      return <Panel stage="Step 1 of 5" title="Student is still filling the form"><p className={cx(a.small, a.muted)}>Nothing to do yet. Call the student if the draft is older than two days.</p></Panel>;
    case "submitted": return <VerifyPanel {...props} />;
    case "changes_requested":
      return (
        <Panel stage="Step 2 of 5" title="Waiting for the student’s corrections">
          {app.review_note && <p className={cx(a.note, a.noteBad)}>{app.review_note}</p>}
          <p className={cx(a.small, a.muted)} style={{ marginTop: 8 }}>The file returns to “To verify” when the student resubmits.</p>
        </Panel>
      );
    case "verified": return <PaymentPanel {...props} />;
    case "paid":
    case "form_in_progress":
      return app.flow === "v2" ? <><EnrolPanel {...props} /><NiosPanel {...props} /></> : <NiosPanel {...props} />;
    case "submitted_to_nios": return <EnrolPanel {...props} />;
    // Exam fee is included in the package: no separate exam fee step.
    // case "enrolled": return <ExamFeePanel {...props} />;
    case "enrolled":
    case "exam_fee_paid":
      return (
        <Panel stage="Complete" title="Admission journey complete">
          <dl className={a.kv}>
            <dt>Enrollment</dt><dd className={a.num}>{app.enrollment_no}</dd>
            {app.exam_fee?.receipt_no && (
              <>
                <dt>Exam session</dt><dd>{app.exam_fee?.session}</dd>
                <dt>Receipt</dt><dd>{app.exam_fee?.receipt_no}</dd>
                <dt>Amount</dt><dd>{rupee(app.exam_fee?.amount)}</dd>
                <dt>Paid on</dt><dd>{dateOnly(app.exam_fee?.paid_on)}</dd>
              </>
            )}
          </dl>
        </Panel>
      );
    default:
      return <Panel title={app.status_info?.label || app.status} />;
  }
}

function LeadPanel({ app, act, busy }) {
  return (
    <Panel stage="Step 1 of 4" title="New enquiry: call the student">
      <CallStudent app={app} />
      <ol className={a.small} style={{ margin: "8px 0 12px", paddingLeft: 18, lineHeight: 1.7 }}>
        <li>Call and explain the admission.</li>
        <li>Fill the form in the Form details tab (Edit form).</li>
        <li>Choose the course (stream and block) in Edit form.</li>
        <li>Choose the documents and unlock the documents step.</li>
        <li>Send the file link to the student.</li>
      </ol>
      <hr className={a.sep} />
      <h4 style={{ marginBottom: 6 }}>Documents to ask for</h4>
      <DocRequest app={app} act={act} busy={busy} />
      <ShareLink app={app} />
    </Panel>
  );
}

function DocsWaitPanel({ app, act, busy }) {
  const up = app.slots.filter((s) => s.doc).length;
  return (
    <Panel stage="Step 2 of 4" title="Waiting for the student's documents">
      <p className={cx(a.small, a.muted)}>{up} of {app.slots.length} uploaded. The file moves to “To verify” when the student sends them.</p>
      {app.review_note && <p className={cx(a.note, a.noteWarn)} style={{ marginTop: 8 }}>{app.review_note}</p>}
      <CallStudent app={app} />
      <ShareLink app={app} />
      <details style={{ marginTop: 12 }}>
        <summary className={a.small} style={{ cursor: "pointer" }}>Change the documents list</summary>
        <div style={{ marginTop: 8 }}><DocRequest app={app} act={act} busy={busy} /></div>
      </details>
    </Panel>
  );
}

function VerifyPanel({ app, act, busy }) {
  const [note, setNote] = useState("");
  const slots = app.slots.filter((s) => s.required || s.doc);
  const ok = slots.filter((s) => s.doc?.status === "approved").length;
  const v2 = app.flow === "v2";
  const problems = v2 ? 0 : Object.keys(app.validation?.errors || {}).length;
  return (
    <Panel stage={v2 ? "Step 3 of 4" : "Step 2 of 5"} title={v2 ? "Verify the documents" : "Verify details and documents"}>
      <div className={d.progress}><i style={{ width: `${slots.length ? (ok / slots.length) * 100 : 0}%` }} /></div>
      <p className={cx(a.tiny, a.muted)}>{ok} of {slots.length} documents approved</p>
      <ul className={d.checks}>
        {(v2 ? ["Every document is clear and complete", "Names and date of birth match the form you filled"] : ["Name, father and mother names match the Aadhaar and marksheet", "Date of birth meets the minimum age", "Stream and block suit the student", "Subjects follow the NIOS combination rules"]).map((t) => (
          <li key={t}><FiCheckCircle size={14} /> {t}</li>
        ))}
      </ul>
      <button type="button" className={cx(a.btn, a.okBtn, a.block)} disabled={busy || ok < slots.length || problems > 0}
        onClick={() => act(`/staff/applications/${app.id}/verify`, null, "Verified. The payment link is now open for the student.")}>
        Approve and open payment link
      </button>
      {ok < slots.length && <p className={cx(a.tiny, a.muted)} style={{ marginTop: 6 }}>Approve every document in the Documents tab first.</p>}
      {problems > 0 && <p className={a.tiny} style={{ marginTop: 6, color: "var(--bad)" }}>The form has problems (see Form details). Send it back for corrections.</p>}
      {v2 && Object.keys(app.validation?.errors || {}).length > 0 && (
        <p className={cx(a.tiny, a.muted)} style={{ marginTop: 6 }}>Form details still missing (see Form details). You can verify now and finish the form later.</p>
      )}
      {v2 && (
        <details style={{ marginTop: 12 }}>
          <summary className={a.small} style={{ cursor: "pointer" }}>Ask for another document</summary>
          <div style={{ marginTop: 8 }}><DocRequest app={app} act={act} busy={busy} /></div>
        </details>
      )}
      <hr className={a.sep} />
      <h4>Send back for corrections</h4>
      <textarea className={cx(a.input, d.textarea)} style={{ marginTop: 8 }} placeholder="What should the student correct? This message is sent to them." value={note} onChange={(e) => setNote(e.target.value)} />
      <button type="button" className={cx(a.btn, a.danger, a.block)} style={{ marginTop: 8 }} disabled={busy}
        onClick={() => (note.trim() ? act(`/staff/applications/${app.id}/request-changes`, { note: note.trim() }, "Sent back to the student") : toast.error("Tell the student what to correct"))}>
        Ask student to correct
      </button>
    </Panel>
  );
}

function StepBack({ app, act, busy, summary, placeholder, button, msg }) {
  const [reason, setReason] = useState("");
  return (
    <details style={{ marginTop: 12 }}>
      <summary className={a.small} style={{ cursor: "pointer" }}>{summary}</summary>
      <div className={a.stack} style={{ marginTop: 8 }}>
        <input className={a.input} placeholder={placeholder} value={reason} onChange={(e) => setReason(e.target.value)} />
        <button type="button" className={cx(a.btn, a.sm, a.danger)} disabled={busy}
          onClick={() => (reason.trim() ? act(`/staff/applications/${app.id}/step-back`, { reason: reason.trim() }, msg) : toast.error("Give a reason"))}>
          {button}
        </button>
      </div>
    </details>
  );
}

function PaymentPanel({ app, act, busy, isAdmin }) {
  const [mode, setMode] = useState(OFFLINE_MODES[0]);
  const [ref, setRef] = useState("");
  const [file, setFile] = useState(null);
  const record = () => {
    if (!ref.trim()) return toast.error("Enter the receipt / UTR number");
    if (tooBig(file)) return;
    if (!window.confirm(`Record ${rupee(app.price)} received by ${mode} (ref. ${ref.trim()})?`)) return;
    const fd = new FormData();
    fd.append("reference", ref.trim());
    fd.append("mode", mode);
    if (file) fd.append("file", file);
    act(`/staff/applications/${app.id}/offline-payment`, fd, "Payment recorded");
  };
  return (
    <Panel stage={app.flow === "v2" ? "Step 4 of 4" : "Step 3 of 5"} title={`Waiting for payment of ${rupee(app.price)}`}>
      {app.flow === "v2" && (() => {
        const r = app.form?.student_review;
        if (r?.status === "approved") return <p className={a.note} style={{ marginBottom: 8 }}>Student approved the form on {when(r.at)}. Payment is open.</p>;
        if (r?.status === "correction") return <p className={cx(a.note, a.noteBad)} style={{ marginBottom: 8 }}><b>Correction asked by the student:</b> {r.note}<br /><span className={a.tiny}>Fix it in Edit form. The student then approves again.</span></p>;
        return <p className={cx(a.note, a.noteWarn)} style={{ marginBottom: 8 }}>Waiting for the student to check and approve the form. Payment opens after the approval.</p>;
      })()}
      <p className={cx(a.small, a.muted)}>The student sees the payment button on their file. The file moves on automatically when the payment is captured{app.flow === "v2" ? `, and ${app.course_label} unlocks for the student` : ""}.</p>
      {app.flow === "v2" && <ShareLink app={app} purpose="pay" />}
      <StepBack app={app} act={act} busy={busy} summary="Reopen for corrections" placeholder="Reason" button="Send back" msg="Sent back to the student" />
      {isAdmin && (
        <>
          <hr className={a.sep} />
          <h4 style={{ marginBottom: 8 }}>Record a payment made at the centre</h4>
          <Field label="Mode">
            <select className={a.input} value={mode} onChange={(e) => setMode(e.target.value)}>{OFFLINE_MODES.map((m) => <option key={m}>{m}</option>)}</select>
          </Field>
          <Field label="Reference"><input className={a.input} placeholder="Receipt / UTR number" value={ref} onChange={(e) => setRef(e.target.value)} /></Field>
          <Field label="Receipt" optional>{fileInput(setFile)}</Field>
          <button type="button" className={cx(a.btn, a.sm)} disabled={busy} onClick={record}>Record {rupee(app.price)} paid</button>
        </>
      )}
    </Panel>
  );
}

function NiosPanel({ app, act, busy, onChangeCentre }) {
  const [ref, setRef] = useState("");
  const [file, setFile] = useState(null);
  const c = app.centre;
  const def = app.checklist_def || [];
  const list = app.checklist || {};
  const done = def.filter((x) => list[x.key]).length;
  const submit = () => {
    if (ref.trim().length < 4) return toast.error("Enter the NIOS reference / application number");
    if (tooBig(file)) return;
    const fd = new FormData();
    fd.append("nios_ref", ref.trim());
    if (file) fd.append("file", file);
    act(`/staff/applications/${app.id}/nios-submitted`, fd, "Marked as submitted to NIOS");
  };
  return (
    <>
      <Panel stage="Step 4 of 5" title={c ? "Fill and submit the NIOS form" : "Allot the nearest NIOS study centre"}>
        {c ? (
          <div className={cx(a.note, a.noteOk)}>
            <b>{c.name}</b>
            <div className={cx(a.small, a.num)}>AI code {c.code} <CopyBtn text={c.code} label="AI code" /></div>
            <div className={a.small}>{c.district}, {c.pincode || "pincode not listed"}</div>
            {c.mobile && <div className={a.small}><a href={`tel:${c.mobile}`}>{c.mobile}</a></div>}
            <button type="button" className={cx(a.linkBtn, a.small)} onClick={onChangeCentre}>Change centre</button>
          </div>
        ) : (
          <p className={cx(a.small, a.muted)}>Payment received. Pick a centre from the list on the left, nearest to the student’s pincode first. Call the centre to confirm seats if needed.</p>
        )}
      </Panel>
      {c && (
        <div className={d.panel}>
          <div className={a.row}>
            <h3 className={a.grow}>NIOS form checklist</h3>
            <Pill tone={done === def.length ? "ok" : ""}>{done}/{def.length}</Pill>
          </div>
          <a className={a.small} href="https://sdmis.nios.ac.in/" target="_blank" rel="noopener noreferrer">Open NIOS SDMIS portal</a>
          <div style={{ marginTop: 8 }}>
            {def.map((x) => (
              <label key={x.key} className={d.check}>
                <input type="checkbox" checked={!!list[x.key]} disabled={busy}
                  onChange={(e) => act(`/staff/applications/${app.id}/checklist`, { key: x.key, done: e.target.checked })} />
                <span>{x.label}{list[x.key] && <small>{list[x.key].by}, {when(list[x.key].at)}</small>}</span>
              </label>
            ))}
          </div>
          <hr className={a.sep} />
          <Field label="NIOS reference number"><input className={a.input} placeholder="NIOS reference / application no." value={ref} onChange={(e) => setRef(e.target.value)} /></Field>
          <Field label="Submission receipt" optional>{fileInput(setFile)}</Field>
          <button type="button" className={cx(a.btn, a.block)} disabled={busy || done < def.length} onClick={submit}>Mark form submitted to NIOS</button>
          {done < def.length && <p className={cx(a.tiny, a.muted)} style={{ marginTop: 6 }}>Tick every checklist item first.</p>}
        </div>
      )}
    </>
  );
}

function EnrolPanel({ app, act, busy }) {
  const [no, setNo] = useState("");
  const save = () => {
    const v = no.replace(/\s/g, "");
    if (!/^\d{12}$/.test(v)) return toast.error("NIOS enrollment numbers have 12 digits");
    act(`/staff/applications/${app.id}/enrollment`, { enrollment_no: v }, "Enrollment number saved and sent to the student");
  };
  return (
    <Panel stage={app.status === "submitted_to_nios" ? "Step 5 of 5" : "Paid"} title="Add the enrollment number">
      <p className={cx(a.small, a.muted)}>{app.nios_ref ? `Submitted to NIOS with reference ${app.nios_ref}. ` : ""}When NIOS confirms the admission, enter the enrollment number. The student sees it on their file immediately.</p>
      <Field label="Enrollment number">
        <input className={cx(a.input, a.num)} inputMode="numeric" maxLength={14} placeholder="12-digit enrollment number" value={no} onChange={(e) => setNo(e.target.value.replace(/[^\d ]/g, ""))} />
      </Field>
      <button type="button" className={cx(a.btn, a.okBtn, a.block)} disabled={busy} onClick={save}>Save enrollment number</button>
      {app.status === "submitted_to_nios" && <StepBack app={app} act={act} busy={busy} summary="NIOS returned the form" placeholder="What needs fixing on the NIOS form?" button="Move back to form filling" msg="Moved back to form filling" />}
    </Panel>
  );
}

function ExamFeePanel({ app, act, busy }) {
  const [sess, setSess] = useState(app.stream_info?.exam || "");
  const [amt, setAmt] = useState("");
  const [rec, setRec] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [file, setFile] = useState(null);
  const save = () => {
    if (!sess.trim() || !rec.trim() || !(+amt > 0)) return toast.error("Enter exam session, amount and NIOS receipt number");
    if (tooBig(file)) return;
    const fd = new FormData();
    fd.append("session", sess.trim());
    fd.append("amount", amt);
    fd.append("receipt_no", rec.trim());
    fd.append("paid_on", date);
    if (file) fd.append("file", file);
    act(`/staff/applications/${app.id}/exam-fee`, fd, "Exam fee recorded");
  };
  return (
    <Panel stage="Step 6 of 6" title="Submit the exam fee">
      <p className={cx(a.small, a.muted)}>Enrollment {app.enrollment_no}. Pay on SDMIS → Exam fee, then record it here.</p>
      <Field label="Exam session"><input className={a.input} placeholder="e.g. October–November 2027" value={sess} onChange={(e) => setSess(e.target.value)} /></Field>
      <div className={a.grid2}>
        <Field label="Amount (₹)"><input className={cx(a.input, a.num)} inputMode="numeric" placeholder="Amount paid to NIOS" value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, ""))} /></Field>
        <Field label="Paid on"><input className={a.input} type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      </div>
      <Field label="Receipt number"><input className={a.input} placeholder="NIOS exam fee receipt no." value={rec} onChange={(e) => setRec(e.target.value)} /></Field>
      <Field label="Receipt file" optional>{fileInput(setFile)}</Field>
      <button type="button" className={cx(a.btn, a.okBtn, a.block)} disabled={busy} onClick={save}>Record exam fee</button>
    </Panel>
  );
}

function CancelFile({ app, act, busy }) {
  const [reason, setReason] = useState("");
  return (
    <details className={a.card} style={{ marginTop: 16 }}>
      <summary className={a.small} style={{ cursor: "pointer" }}>Cancel this application</summary>
      <p className={cx(a.tiny, a.muted)} style={{ marginTop: 8 }}>For a duplicate or wrong file. The student is emailed the reason.</p>
      <div className={a.stack} style={{ marginTop: 8 }}>
        <input className={a.input} placeholder="Reason, sent to the student" value={reason} onChange={(e) => setReason(e.target.value)} />
        <button type="button" className={cx(a.btn, a.sm, a.danger)} disabled={busy}
          onClick={() => (reason.trim()
            ? window.confirm("Cancel this application? This cannot be undone.") && act(`/staff/applications/${app.id}/cancel`, { reason: reason.trim() }, "Application cancelled")
            : toast.error("Give a reason"))}>
          Cancel application
        </button>
      </div>
    </details>
  );
}

/** TOC: original failed marksheet at the study centre within 7 days of payment, else a late fine. */
function TocPanel({ app, act, busy }) {
  const t = app.toc_original;
  const fine = t.fine;
  const finePay = app.payments.find((p) => p.purpose === "toc_fine" && p.status === "paid");
  let state;
  if (t.received_at) state = <Pill tone="ok">Received {dateOnly(t.received_at)}</Pill>;
  else if (!t.due) state = <Pill>Due {t.days} days after payment</Pill>;
  else if (t.late) state = <Pill tone="bad">Late, {rupee(t.fine_amount)} fine</Pill>;
  else state = <Pill tone="warn">Due by {dateOnly(t.due)}</Pill>;
  return (
    <div className={d.panel}>
      <h4>Original marksheet (TOC)</h4>
      <div style={{ margin: "8px 0" }}>{state}</div>
      <dl className={a.kv}>
        <dt>Last date</dt><dd>{t.due ? dateOnly(t.due) : "After payment"}</dd>
        {t.received_at && <><dt>Received</dt><dd>{when(t.received_at)}{t.received_by ? ` by ${t.received_by}` : ""}</dd></>}
        {fine && <><dt>Fine</dt><dd>{rupee(fine.amount)}, {fine.paid_at ? `paid ${when(fine.paid_at)}${finePay?.payment_id ? ` (${finePay.payment_id})` : ""}` : "link sent, not paid yet"}</dd></>}
      </dl>
      <div className={a.row} style={{ marginTop: 10, flexWrap: "wrap" }}>
        {!t.received_at ? (
          <button type="button" className={cx(a.btn, a.sm)} disabled={busy}
            onClick={() => act(`/staff/applications/${app.id}/toc-original`, { received: true }, "Marked as received")}>Original received</button>
        ) : (
          <button type="button" className={cx(a.btn, a.sm, a.ghost)} disabled={busy}
            onClick={() => window.confirm("Mark the original as not received?") && act(`/staff/applications/${app.id}/toc-original`, { received: false }, "Marked as not received")}>Undo received</button>
        )}
        {t.due && !fine && (t.late || !t.received_at) && (
          <button type="button" className={cx(a.btn, a.sm, t.late ? "" : a.ghost)} disabled={busy}
            onClick={() => window.confirm(`Create a payment link of ${rupee(t.fine_amount)} (TOC late fine)? The student sees it on their file.`)
              && act(`/staff/applications/${app.id}/toc-fine`, {}, "Fine payment link created")}>
            Generate fine payment link ({rupee(t.fine_amount)})
          </button>
        )}
        {fine && !fine.paid_at && (
          <button type="button" className={cx(a.btn, a.sm, a.ghost)} disabled={busy}
            onClick={() => window.confirm("Withdraw the fine?") && act(`/staff/applications/${app.id}/toc-fine`, { cancel: true }, "Fine withdrawn")}>Withdraw the fine</button>
        )}
      </div>
      {fine && !fine.paid_at && <ShareLink app={app} purpose="fine" />}
    </div>
  );
}

function SummaryPanel({ app }) {
  const pay = app.payments.find((p) => p.status === "paid" && p.purpose !== "toc_fine");
  return (
    <div className={d.panel}>
      <h4>File summary</h4>
      <dl className={a.kv} style={{ marginTop: 10 }}>
        <dt>Package</dt><dd>Class {app.class}th, {rupee(app.price)}</dd>
        <dt>Submitted</dt><dd>{when(app.submitted_at) || "-"}</dd>
        <dt>Verified</dt><dd>{when(app.verified_at) || "-"}</dd>
        <dt>Payment</dt><dd>{pay ? `${rupee(pay.amount)} via ${pay.gateway}${pay.payment_id ? ` (${pay.payment_id})` : ""}` : "Not paid"}
          {pay && <> · <a href={`/api/online-admission/staff/applications/${app.id}/receipt`} target="_blank" rel="noopener noreferrer">Receipt</a></>}</dd>
        <dt>Centre</dt><dd>{app.centre ? `${app.centre.code}, ${app.centre.district}` : "-"}</dd>
        <dt>NIOS ref.</dt><dd>{app.nios_ref || "-"}</dd>
        <dt>Enrollment</dt><dd className={a.num}>{app.enrollment_no || "-"}</dd>
      </dl>
    </div>
  );
}

export const getServerSideProps = withAdminAuth(async () => ({ props: {} }), { feature: "online-admissions" });
