// Consultant tools for the step-wise admission flow (files with flow "v2"):
// the team calls the student, fills the form, sets the course and picks the
// documents the student uploads.
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FiPhone } from "react-icons/fi";
import { DOC_CATALOG, TRACKS, SUBJECTS, STREAMS } from "@/lib/onlineAdmission/config";
import { CopyBtn, Field, cx } from "./ui";
import a from "./App.module.css";
import d from "./Desk.module.css";

export const PAID_OR_LATER = ["paid", "form_in_progress", "submitted_to_nios", "enrolled", "exam_fee_paid"];

const BOARDS_10 = ["NIOS", "CBSE", "CISCE (ICSE)", "UP Board", "BSEB (Bihar)", "MP Board", "RBSE (Rajasthan)", "Other state board"];
const BOARDS_FAILED = ["CBSE", "CISCE (ICSE)", "NIOS", "UP Board", "BSEB (Bihar)", "MP Board", "RBSE (Rajasthan)", "Other state board"];

const mobileOf = (app) => app.student?.mobile || app.form?.mobile || "";

/** Call button with the student's number. */
export function CallStudent({ app }) {
  const m = mobileOf(app);
  if (!m) return null;
  return (
    <div className={a.row} style={{ margin: "8px 0" }}>
      <a className={cx(a.btn, a.sm)} href={`tel:+91${m}`}><FiPhone size={14} /> Call {m}</a>
      <CopyBtn text={m} label="mobile number" />
    </div>
  );
}

/** Link of the student's file, to send on WhatsApp after the call. */
export function ShareLink({ app, purpose = "docs" }) {
  const [url, setUrl] = useState("");
  useEffect(() => { setUrl(`${window.location.origin}/nios-online-admission/app/${app.id}`); }, [app.id]);
  const m = mobileOf(app);
  const first = String(app.form?.full_name || "").split(" ")[0];
  const what = purpose === "pay"
    ? "your documents are verified. Please complete the payment here"
    : "please upload your documents for the admission here";
  const msg = `Hello${first ? " " + first : ""}, ${what}: ${url}\nLog in with your mobile number ${m}.\nSS Coaching, NIOS Class ${app.class}th admission`;
  return (
    <div style={{ marginTop: 12 }}>
      <div className={cx(a.small, a.muted)} style={{ marginBottom: 6 }}>Student&apos;s file link</div>
      <div className={a.row}>
        <input className={a.input} readOnly value={url} onFocus={(e) => e.target.select()} />
        <CopyBtn text={url} label="file link" />
      </div>
      {m && (
        <a className={cx(a.btn, a.sm, a.ghost)} style={{ marginTop: 8 }} target="_blank" rel="noopener noreferrer"
          href={`https://wa.me/91${m}?text=${encodeURIComponent(msg)}`}>
          Send the link on WhatsApp
        </a>
      )}
    </div>
  );
}

/** Suggested documents for a new enquiry, by class. */
function defaultDocs(app) {
  const base = ["photo", "signature", "aadhaar"];
  if (app.class === "12") base.push("class10_marksheet");
  else base.push("class8_or_birth");
  if (app.stream === "2") base.push("failed_marksheet");
  return base;
}

/** Choose the documents the student must upload. Saving opens (or updates) the documents step. */
export function DocRequest({ app, act, busy }) {
  const had = app.requested_docs || [];
  const [picked, setPicked] = useState(() => new Set(had.length ? had.map((x) => x.type) : defaultDocs(app)));
  const [custom, setCustom] = useState(() => had.filter((x) => !DOC_CATALOG.some((c) => c.type === x.type)).map((x) => x.label));
  const [extra, setExtra] = useState("");
  const [note, setNote] = useState(app.status === "docs_requested" ? app.review_note || "" : "");

  const toggle = (t) => setPicked((s) => {
    const n = new Set(s);
    if (n.has(t)) n.delete(t); else n.add(t);
    return n;
  });
  const addCustom = () => {
    const v = extra.trim();
    if (!v) return;
    if (custom.some((c) => c.toLowerCase() === v.toLowerCase())) return toast.error("Already in the list");
    setCustom([...custom, v]);
    setExtra("");
  };
  const save = () => {
    const docs = [
      ...DOC_CATALOG.filter((c) => picked.has(c.type)).map((c) => ({ type: c.type })),
      ...custom.map((label) => ({ label })),
    ];
    if (!docs.length) return toast.error("Choose at least one document");
    act(`/staff/applications/${app.id}/request-docs`, { docs, note: note.trim() },
      app.status === "lead" ? "Documents step opened for the student" : "Documents list updated");
  };

  return (
    <div>
      {DOC_CATALOG.map((c) => (
        <label key={c.type} className={d.check}>
          <input type="checkbox" checked={picked.has(c.type)} onChange={() => toggle(c.type)} />
          <span>{c.label}{c.hint && <small>{c.hint}</small>}</span>
        </label>
      ))}
      {custom.map((c) => (
        <label key={c} className={d.check}>
          <input type="checkbox" checked onChange={() => setCustom(custom.filter((x) => x !== c))} />
          <span>{c}<small>Added by name. Untick to remove</small></span>
        </label>
      ))}
      <div className={a.row} style={{ marginTop: 8 }}>
        <input className={a.input} placeholder="Other document, e.g. Migration certificate" value={extra}
          onChange={(e) => setExtra(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustom(); } }} />
        <button type="button" className={cx(a.btn, a.sm, a.ghost)} onClick={addCustom}>Add</button>
      </div>
      <textarea className={cx(a.input, d.textarea)} style={{ marginTop: 10, minHeight: 60 }} placeholder="Note for the student (optional), e.g. Aadhaar front and back in one PDF"
        value={note} onChange={(e) => setNote(e.target.value)} />
      <button type="button" className={cx(a.btn, a.block)} style={{ marginTop: 8 }} disabled={busy} onClick={save}>
        {app.status === "lead" ? "Unlock the documents step" : "Update the documents list"}
      </button>
      <p className={cx(a.tiny, a.muted)} style={{ marginTop: 6 }}>The student is emailed the list and sees only these documents.</p>
    </div>
  );
}

/** Track (Class 12), stream and block. The student does not choose these. */
export function CoursePanel({ app, act, busy }) {
  const [track, setTrack] = useState(app.track || "");
  const [stream, setStream] = useState(app.stream || "1");
  const [block, setBlock] = useState(app.block || "1");
  const changed = (app.class === "12" && track !== (app.track || "")) || stream !== app.stream || (stream === "1" && block !== app.block);
  const save = () => {
    if (app.class === "12" && !TRACKS[track]) return toast.error("Choose Science or Commerce");
    act(`/staff/applications/${app.id}/set-course`, { track, stream, block }, "Course saved");
  };
  return (
    <div className={d.panel}>
      <h4>Course</h4>
      <p className={cx(a.tiny, a.muted)} style={{ margin: "4px 0 10px" }}>Chosen by the team after talking to the student.</p>
      {app.class === "12" && (
        <Field label="Pro batch">
          <select className={a.input} value={track} onChange={(e) => setTrack(e.target.value)}>
            <option value="">Choose</option>
            {Object.entries(TRACKS).map(([k, l]) => <option key={k} value={k}>Tarang Pro ({l})</option>)}
          </select>
        </Field>
      )}
      <Field label="Stream">
        <select className={a.input} value={stream} onChange={(e) => setStream(e.target.value)}>
          <option value="1">Stream 1: fresh admission</option>
          <option value="2">Stream 2: failed in a board exam</option>
        </select>
      </Field>
      {stream === "1" && (
        <Field label="Block">
          <select className={a.input} value={block} onChange={(e) => setBlock(e.target.value)}>
            <option value="1">Block 1 ({STREAMS["1-1"].exam} exam)</option>
            <option value="2">Block 2 ({STREAMS["1-2"].exam} exam)</option>
          </select>
        </Field>
      )}
      <button type="button" className={cx(a.btn, a.sm)} disabled={busy || !changed} onClick={save}>Save course</button>
    </div>
  );
}

/* ---------------- the admission form, filled by the team ---------------- */

function copyForm(f = {}) {
  return {
    ...f,
    address: { ...(f.address || {}) },
    toc_subjects: (f.toc_subjects || []).map((t) => ({ name: t.name || "", marks: t.marks || "" })),
  };
}

export function StaffFormEditor({ app, act, busy, onDone }) {
  const [f, setF] = useState(() => copyForm(app.form));
  const [subjects, setSubjects] = useState(() => (app.subjects || []).map(Number));
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const setAd = (k, v) => setF((x) => ({ ...x, address: { ...x.address, [k]: v } }));
  const err = app.validation?.errors || {};

  const inp = (k, props = {}) => (
    <input className={a.input} value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} {...props} />
  );
  const sel = (k, opts) => (
    <select className={a.input} value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)}>
      <option value="">Choose</option>
      {opts.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}
    </select>
  );
  const ad = (k, label, props = {}) => (
    <Field label={label} err={err[`address.${k}`]}>
      <input className={a.input} value={f.address[k] ?? ""} onChange={(e) => setAd(k, e.target.value)} {...props} />
    </Field>
  );
  const toc = app.stream === "2" || f.toc_wanted;
  const list = SUBJECTS[app.class] || [];
  // NIOS limits: Stream 1 = at most 7 subjects with at most 2 languages; Stream 2 = at most 4.
  const maxSubjects = app.stream === "2" ? 4 : 7;
  const maxLangs = app.stream === "2" ? Infinity : 2;
  const langCount = subjects.filter((c) => list.find((x) => x.code === c)?.group === "A").length;
  const blocked = (s) => !subjects.includes(s.code) && (subjects.length >= maxSubjects || (s.group === "A" && langCount >= maxLangs));
  const toggleSubject = (code) => setSubjects((s) => (s.includes(code) ? s.filter((c) => c !== code) : [...s, code]));
  const setToc = (i, k, v) => setF((x) => ({ ...x, toc_subjects: x.toc_subjects.map((t, j) => (j === i ? { ...t, [k]: v } : t)) }));

  const save = async () => {
    const ok = await act(`/staff/applications/${app.id}/save-form`, { form: f, subjects }, "Form saved");
    if (ok) onDone?.();
  };

  return (
    <div>
      <div className={d.sheet}>
        <h4>Personal details</h4>
        <Field label={app.class === "12" ? "Full name (as on 10th marksheet)" : "Full name (as on Aadhaar)"} err={err.full_name}>{inp("full_name")}</Field>
        <div className={a.grid2}>
          <Field label="Father's name" err={err.father_name}>{inp("father_name")}</Field>
          <Field label="Mother's name" err={err.mother_name}>{inp("mother_name")}</Field>
        </div>
        <div className={a.grid2}>
          <Field label="Date of birth" err={err.dob}>{inp("dob", { type: "date", max: new Date().toISOString().slice(0, 10) })}</Field>
          <Field label="Gender" err={err.gender}>{sel("gender", ["Male", "Female", "Transgender"])}</Field>
        </div>
        <div className={a.grid2}>
          <Field label="Category" err={err.category}>{sel("category", ["General", "OBC", "SC", "ST", "EWS"])}</Field>
          <Field label="Religion" optional>{sel("religion", ["Hindu", "Muslim", "Sikh", "Christian", "Buddhist", "Jain", "Other"])}</Field>
        </div>
        <div className={a.grid2}>
          <Field label="Aadhaar number" err={err.aadhaar}>{inp("aadhaar", { inputMode: "numeric", maxLength: 14, autoComplete: "off" })}</Field>
          <Field label="Any disability?" optional>{sel("disability", [["no", "No"], ["yes", "Yes"]])}</Field>
        </div>
        <Field label="Medium of study" err={err.medium}>{sel("medium", ["Hindi", "English", "Urdu", "Sanskrit", "Other"])}</Field>
      </div>

      <div className={d.sheet}>
        <h4>Contact</h4>
        <div className={a.grid2}>
          <Field label="Main mobile" help="Login number, can't be changed here"><input className={a.input} value={mobileOf(app)} readOnly /></Field>
          <Field label="Alternate mobile" err={err.alt_mobile}>{inp("alt_mobile", { inputMode: "numeric", maxLength: 10 })}</Field>
        </div>
        <Field label="Email" err={err.email}>{inp("email", { type: "email" })}</Field>
      </div>

      <div className={d.sheet}>
        <h4>Address</h4>
        {ad("line1", "House / street")}
        <div className={a.grid2}>
          {ad("city", "Village / town / city")}
          {ad("post_office", "Post office")}
        </div>
        <div className={a.grid2}>
          {ad("district", "District")}
          {ad("state", "State")}
        </div>
        {ad("pincode", "Pincode", { inputMode: "numeric", maxLength: 6 })}
      </div>

      <div className={d.sheet}>
        <h4>Education</h4>
        <Field label="Last school attended" err={err.last_school}>{inp("last_school")}</Field>
        {app.class === "10" && app.stream === "1" && (
          <Field label="Last class passed" err={err.highest_class}>
            {sel("highest_class", [["8th", "Class 8th pass"], ["9th", "Class 9th pass"], ["9th-fail", "Class 9th, not passed"], ["none", "No formal schooling (self-certificate)"]])}
          </Field>
        )}
        {app.class === "12" && (
          <>
            <Field label="10th board" err={err.board_10}>{sel("board_10", BOARDS_10)}</Field>
            <div className={a.grid2}>
              <Field label="10th year of passing" err={err.year_10}>{inp("year_10", { inputMode: "numeric", maxLength: 4 })}</Field>
              <Field label="10th roll number" err={err.roll_10}>{inp("roll_10")}</Field>
            </div>
          </>
        )}
        {app.stream === "1" && (
          <label className={d.check}>
            <input type="checkbox" checked={!!f.toc_wanted} onChange={(e) => set("toc_wanted", e.target.checked)} />
            <span>Transfer of credit (TOC): student failed this class in a board exam and wants to carry passed subjects</span>
          </label>
        )}
      </div>

      {toc && (
        <div className={d.sheet}>
          <h4>The Class {app.class}th exam the student did not clear</h4>
          <Field label="Board" err={err.failed_board}>{sel("failed_board", BOARDS_FAILED)}</Field>
          <div className={a.grid2}>
            <Field label="Year of exam" err={err.failed_year}>{inp("failed_year", { inputMode: "numeric", maxLength: 4 })}</Field>
            <Field label="Roll number" err={err.failed_roll}>{inp("failed_roll")}</Field>
          </div>
          <div className={cx(a.small, a.muted)} style={{ margin: "6px 0" }}>Passed subjects to transfer (TOC){err.toc_subjects && <span style={{ color: "var(--bad)" }}>: {err.toc_subjects}</span>}</div>
          {f.toc_subjects.map((t, i) => (
            <div key={i} className={a.row} style={{ marginBottom: 6 }}>
              <input className={a.input} placeholder="Subject" value={t.name} onChange={(e) => setToc(i, "name", e.target.value)} />
              <input className={a.input} style={{ maxWidth: 110 }} placeholder="Marks" value={t.marks} onChange={(e) => setToc(i, "marks", e.target.value)} />
              <button type="button" className={cx(a.btn, a.sm, a.ghost)} onClick={() => set("toc_subjects", f.toc_subjects.filter((_, j) => j !== i))}>Remove</button>
            </div>
          ))}
          {f.toc_subjects.length < 4 && (
            <button type="button" className={cx(a.btn, a.sm, a.ghost)} onClick={() => set("toc_subjects", [...f.toc_subjects, { name: "", marks: "" }])}>Add subject</button>
          )}
        </div>
      )}

      <div className={d.sheet}>
        <h4>Subjects ({subjects.length} of {maxSubjects} chosen)</h4>
        <div className={cx(a.small, a.muted)} style={{ marginBottom: 6 }}>{app.stream === "2" ? "Up to 4 subjects." : "5 to 7 subjects, with 1 or 2 languages."} Untick one to choose another.</div>
        {err.subjects && <div className={a.small} style={{ color: "var(--bad)", marginBottom: 6 }}>{err.subjects}</div>}
        <div className={a.grid2}>
          {list.map((s) => (
            <label key={s.code} className={d.check}>
              <input type="checkbox" checked={subjects.includes(s.code)} disabled={blocked(s)} onChange={() => toggleSubject(s.code)} />
              <span>{s.code} {s.name}<small>{s.group === "A" ? "Language" : "Subject"}{s.practical ? ", has practical" : ""}</small></span>
            </label>
          ))}
        </div>
      </div>

      <div className={a.row} style={{ position: "sticky", bottom: 0, background: "#fff", padding: "10px 0" }}>
        <button type="button" className={cx(a.btn, a.okBtn)} disabled={busy} onClick={save}>Save form</button>
        {onDone && <button type="button" className={cx(a.btn, a.ghost)} onClick={onDone}>Cancel</button>}
      </div>
    </div>
  );
}
