// Consultant tools for the step-wise admission flow (files with flow "v2"):
// the team calls the student, fills the form, sets the course and picks the
// documents the student uploads.
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FiPhone } from "react-icons/fi";
import { DOC_CATALOG, catalogDoc, TRACKS, SUBJECTS, STREAMS, SCIENCE_CODES } from "@/lib/onlineAdmission/config";
import CentreFinder from "./CentreFinder";
import YearSelect from "./YearSelect";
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
    ? "your documents are verified. Please check and approve your admission form, then complete the payment here"
    : purpose === "fine"
      ? "your original marksheet did not reach the study centre in time. Please pay the late fine here"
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
  if (app.class === "12") base.push("class10_marksheet", "class10_certificate");
  else base.push("class8_or_birth");
  // TOC: one item; the student uploads it or chooses to give the original at the centre
  if (app.stream === "2" || app.form?.toc_wanted) base.push("failed_marksheet");
  // Correspondence address different from the permanent one: ask for its proof
  if (app.form?.corr_same === false && app.form?.corr_address?.line1) base.push("corr_address_proof");
  return base;
}

/** Choose the documents the student must upload. Saving opens (or updates) the documents step. */
export function DocRequest({ app, act, busy }) {
  const had = app.requested_docs || [];
  const [picked, setPicked] = useState(() => new Set(had.length ? had.map((x) => x.type) : defaultDocs(app)));
  // The list can also change from Edit form (TOC marksheet): show the saved list again
  const hadKey = had.map((x) => x.type).join(",");
  useEffect(() => { if (hadKey) setPicked(new Set(hadKey.split(","))); }, [hadKey]);
  // TOC marksheet (original at centre / scanned upload) is chosen here, not in Edit form.
  // Both options show only when TOC is on (Edit form) or Stream 2; only one can be ticked.
  const tocOn = app.stream === "2" || !!app.form?.toc_wanted;
  const TOC_DOCS = ["failed_marksheet", "failed_marksheet_original"];
  // const tocPick = app.form?.toc_marksheet;
  // useEffect(() => { ...tick the TOC marksheet chosen in Edit form... }, [tocPick, hadKey]);
  const [custom, setCustom] = useState(() => had.filter((x) => !DOC_CATALOG.some((c) => c.type === x.type)).map((x) => x.label));
  const [extra, setExtra] = useState("");
  const [note, setNote] = useState(app.status === "docs_requested" ? app.review_note || "" : "");

  const toggle = (t) => setPicked((s) => {
    const n = new Set(s);
    if (n.has(t)) n.delete(t);
    else {
      n.add(t);
      if (TOC_DOCS.includes(t)) TOC_DOCS.filter((x) => x !== t).forEach((x) => n.delete(x));
    }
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
    if (tocOn && !TOC_DOCS.some((t) => picked.has(t))) return toast.error("TOC is on: tick the failed marksheet for TOC");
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
      {/* Every document shows as a checkbox; TOC only makes the failed marksheet required */}
      {DOC_CATALOG.filter((x) => !x.legacy || picked.has(x.type)).map((x) => catalogDoc(x, app.class)).map((c, i, arr) => (
        <div key={c.type}>
          {c.section && c.section !== arr[i - 1]?.section && (
            <div style={{ fontSize: ".68rem", fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: "var(--faint, #94a3b8)", margin: "12px 0 2px" }}>{c.section}</div>
          )}
          <label className={d.check}>
            <input type="checkbox" checked={picked.has(c.type)} onChange={() => toggle(c.type)} />
            <span>{c.label}{c.hint && <small>{c.hint}</small>}</span>
          </label>
        </div>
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
          <option value="3">Stream 3: On Demand Exam (ODES), 10th</option>
          <option value="4">Stream 4: On Demand Exam (ODES), 12th</option>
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

// Dropdown with a search box, for picking one NIOS subject
function SubjectSearch({ list, value, exclude = [], onPick }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const cur = list.find((s) => s.code === value);
  const term = q.trim().toLowerCase();
  const rows = list.filter((s) => s.code === value || !exclude.includes(s.code))
    .filter((s) => !term || s.name.toLowerCase().includes(term) || String(s.code).includes(term));
  return (
    <div ref={box} style={{ position: "relative", flex: 1, minWidth: 0 }}>
      <button type="button" className={a.input} style={{ width: "100%", textAlign: "left", cursor: "pointer", color: cur ? undefined : "var(--muted, #888)" }}
        onClick={() => { setOpen((o) => !o); setQ(""); }}>
        {cur ? `${cur.code} ${cur.name}` : "Choose subject"}
      </button>
      {open && (
        <div style={{ position: "absolute", zIndex: 20, top: "100%", left: 0, right: 0, marginTop: 4, background: "#fff", border: "1px solid #ddd", borderRadius: 8, boxShadow: "0 6px 18px rgba(0,0,0,.12)", padding: 6 }}>
          <input className={a.input} autoFocus placeholder="Search subject or code" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: "100%", marginBottom: 6 }} />
          <div style={{ maxHeight: 220, overflowY: "auto" }}>
            {rows.length === 0 && <div className={a.tiny} style={{ padding: 6 }}>No subject found</div>}
            {rows.map((s) => (
              <div key={s.code} onMouseDown={(e) => { e.preventDefault(); onPick(s); setOpen(false); }}
                style={{ padding: "6px 8px", borderRadius: 6, cursor: "pointer", background: s.code === value ? "#f1f1f5" : undefined }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#f1f1f5"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = s.code === value ? "#f1f1f5" : ""; }}>
                {s.code} {s.name}<span className={a.tiny}> {s.group === "A" ? "Language" : "Subject"}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** Correspondence address proof: the team uploads it here, or the student uploads it in the documents step. */
function CorrProof({ app, act, busy }) {
  const ref = useRef(null);
  const slot = (app.slots || []).find((s) => s.type === "corr_address_proof");
  const doc = slot?.doc;
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error("The file is larger than 5 MB");
    const fd = new FormData();
    fd.append("type", "corr_address_proof");
    fd.append("file", file);
    await act(`/staff/applications/${app.id}/upload-doc`, fd, "Correspondence address proof uploaded");
  };
  return (
    <Field label="Correspondence address proof">
      <input ref={ref} type="file" hidden accept="image/*,application/pdf" onChange={pick} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <button type="button" className={cx(a.btn, a.sm, a.ghost)} disabled={busy} onClick={() => ref.current?.click()}>
          {doc ? "Replace the file" : "Upload proof"}
        </button>
        <span className={cx(a.tiny, a.muted)}>
          {doc ? `Uploaded${doc.status ? ` (${doc.status})` : ""}` : "Electricity bill, rent agreement, bank passbook etc. PDF or photo, up to 5 MB. If not uploaded here, saving the form asks the student for it in the documents list."}
        </span>
      </div>
    </Field>
  );
}

function copyForm(f = {}) {
  return {
    ...f,
    address: { ...(f.address || {}) },
    corr_address: { ...(f.corr_address || {}) },
    corr_same: f.corr_same === true,
    toc_subjects: (f.toc_subjects || []).map((t) => ({ ...(t.code ? { code: +t.code } : {}), name: t.name || "", marks: t.marks || "" })),
  };
}

export function StaffFormEditor({ app, act, busy, onDone }) {
  const [f, setF] = useState(() => copyForm(app.form));
  const [subjects, setSubjects] = useState(() => (app.subjects || []).map(Number));
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const setAd = (k, v, key = "address") => setF((x) => ({ ...x, [key]: { ...x[key], [k]: v } }));
  const err = app.validation?.errors || {};
  // Course is chosen here, together with the form, until the student pays
  const courseOpen = !PAID_OR_LATER.includes(app.status);
  const [track, setTrack] = useState(app.track || "");
  // Nothing is pre-selected until the team chooses the course once
  const courseSet = app.flow !== "v2" || !!app.form?.course_set || !courseOpen;
  const [stream, setStream] = useState(courseSet ? app.stream || "1" : "");
  const [block, setBlock] = useState(courseSet ? app.block || "1" : "");

  const inp = (k, props = {}) => (
    <input className={a.input} value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} {...props} />
  );
  const sel = (k, opts) => (
    <select className={a.input} value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)}>
      <option value="">Choose</option>
      {opts.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}
    </select>
  );
  const ad = (k, label, props = {}, key = "address") => (
    <Field label={label} err={err[`${key}.${k}`]}>
      <input className={a.input} value={f[key][k] ?? ""} onChange={(e) => setAd(k, e.target.value, key)} {...props} />
    </Field>
  );
  const addressFields = (key) => (
    <>
      {ad("line1", "House / street", {}, key)}
      <div className={a.grid2}>
        {ad("city", "Village / town / city", {}, key)}
        {ad("post_office", "Post office", {}, key)}
      </div>
      <div className={a.grid2}>
        {ad("district", "District", {}, key)}
        {ad("state", "State", {}, key)}
      </div>
      {ad("pincode", "Pincode", { inputMode: "numeric", maxLength: 6 }, key)}
    </>
  );
  const toc = stream === "2" || f.toc_wanted;
  const list = SUBJECTS[app.class] || [];
  // NIOS limits: Stream 1 = at most 7 subjects with at most 2 languages; Stream 2 = at most 4.
  // const maxSubjects = stream === "2" ? 4 : 7;
  // Stream 1 or Stream 2: 7 subjects in all, TOC included
  // const maxSubjects = 7;
  // With TOC on: 6 in all (2 TOC -> 4 below, 1 TOC -> 5 below). Without TOC: 7 as before.
  const tocOn = !!f.toc_wanted || (stream === "2" && (f.toc_subjects || []).some((t) => t.code));
  const maxSubjects = tocOn ? 6 : 7;
  const maxLangs = stream === "2" ? Infinity : 2;
  const langCount = subjects.filter((c) => list.find((x) => x.code === c)?.group === "A").length;
  const toggleSubject = (code) => setSubjects((s) => (s.includes(code) ? s.filter((c) => c !== code) : [...s, code]));
  // TOC subjects: picked in the TOC section with their marks (up to maxToc). They count in
  // the total subjects and stay locked in the list below. In Stream 1 with TOC, maxToc slots
  // are kept free for them, so the list below allows only maxSubjects - maxToc (7 - 2 = 5).
  // const maxToc = STREAMS[stream === "2" ? "2" : `1-${block || "1"}`]?.maxToc || 2;
  const maxToc = STREAMS[["2", "3", "4"].includes(stream) ? stream : `1-${block || "1"}`]?.maxToc || 2;
  const tocCodes = toc ? f.toc_subjects.map((t) => t.code).filter(Boolean) : [];
  // const reserveToc = stream !== "2" && f.toc_wanted;
  const reserveToc = stream === "2" || f.toc_wanted;
  // const lowerMax = reserveToc ? maxSubjects - maxToc : maxSubjects;
  // Places kept for TOC = TOC subjects already chosen above (1 TOC -> 6 below), or maxToc while none is chosen yet
  // const tocSlots = tocCodes.length || maxToc;
  // Stream 2 keeps no places before a TOC subject is chosen (its maxToc is 4)
  // const tocSlots = tocCodes.length || (stream === "2" ? 0 : maxToc);
  // No places are held back: until a TOC subject is added all 7 can be ticked below (0 TOC -> 7, 1 -> 6, 2 -> 5)
  const tocSlots = tocCodes.length;
  const lowerMax = reserveToc ? maxSubjects - tocSlots : maxSubjects;
  const lowerCount = reserveToc ? subjects.filter((c) => !tocCodes.includes(c)).length : subjects.length;
  // NIOS needs at least 1 language: with none chosen (TOC included), the last free place is kept for one
  // const needLang = stream !== "2" && langCount === 0;
  // Language is not compulsory any more: no place is held for it
  const needLang = false;
  const langHold = (s) => needLang && s.group !== "A" && lowerCount >= lowerMax - 1;
  const blocked = (s) => !subjects.includes(s.code) && (lowerCount >= lowerMax || (s.group === "A" && langCount >= maxLangs) || langHold(s));
  // Why an unticked subject can't be picked (shown under its name)
  const tocLangs = tocCodes.filter((c) => list.find((x) => x.code === c)?.group === "A").length;
  const blockedWhy = (s) => (!blocked(s) ? "" : lowerCount >= lowerMax ? "" : langHold(s) ? "Last place kept for a language (at least 1 needed)" : tocLangs ? `Max 2 languages (TOC language counts)` : "Max 2 languages");
  // Live subject check: total = ticked below + TOC above (TOC codes are kept in `subjects`)
  const totalPicked = subjects.filter((c) => list.some((x) => x.code === c)).length;
  const liveSubjectErr = stream === "2"
    ? (totalPicked < 1 ? "Select the subject(s) to appear in" : totalPicked > maxSubjects ? `At most ${maxSubjects} subjects in all` : "")
    : [
        totalPicked < 5 && (reserveToc && tocCodes.length
          ? `Select at least ${5 - tocCodes.length} here (5 in all with the ${tocCodes.length} TOC subject${tocCodes.length === 1 ? "" : "s"})`
          : "Select at least 5 subjects (needed for the pass certificate)"),
        totalPicked > maxSubjects && `At most ${maxSubjects} subjects in all${tocOn ? " with TOC" : ""}`,
        // langCount < 1 && "Select at least one language (Group A)",
      ].filter(Boolean).join(". ");
  const setTocName = (i, hit) => {
    const old = f.toc_subjects[i]?.code;
    if (!hit || hit.code === old) return;
    if (f.toc_subjects.some((t, j) => j !== i && t.code === hit.code)) return toast.error("This subject is already added");
    // Stream 2 has no reserved slots: TOC subjects share the 4
    if (!reserveToc && !subjects.includes(hit.code) && subjects.filter((c) => c !== old).length >= maxSubjects) {
      return toast.error(`Already ${maxSubjects} subjects. Untick one below first`);
    }
    // Stream 1/2 with TOC: 7 in all, so 1 TOC leaves 6 below and 2 TOC leave 5.
    // Don't let a TOC subject push the list below past that.
    if (reserveToc) {
      const nextToc = [...tocCodes.filter((c) => c !== old), hit.code];
      const below = subjects.filter((c) => c !== old && !nextToc.includes(c)).length;
      const room = maxSubjects - nextToc.length;
      if (below > room) {
        return toast.error(`With ${nextToc.length} TOC subject${nextToc.length === 1 ? "" : "s"} only ${room} can be ticked below. ${below} are ticked now, untick ${below - room} first`);
      }
    }
    setF((x) => ({ ...x, toc_subjects: x.toc_subjects.map((t, j) => (j === i ? { code: hit.code, name: hit.name, marks: t.marks } : t)) }));
    setSubjects((s) => {
      let n = old && old !== hit?.code ? s.filter((c) => c !== old) : s;
      if (hit && !n.includes(hit.code)) n = [...n, hit.code];
      return n;
    });
  };
  const setTocMarks = (i, v) => setF((x) => ({ ...x, toc_subjects: x.toc_subjects.map((t, j) => (j === i ? { ...t, marks: v } : t)) }));
  const removeToc = (i) => {
    const old = f.toc_subjects[i]?.code;
    setF((x) => ({ ...x, toc_subjects: x.toc_subjects.filter((_, j) => j !== i) }));
    if (old) setSubjects((s) => s.filter((c) => c !== old));
  };

  // Study centre: picked here; saved with the form
  const centreOpen = !["submitted_to_nios", "enrolled", "exam_fee_paid", "cancelled"].includes(app.status);
  const [centre, setCentre] = useState(app.centre || null);
  const [finding, setFinding] = useState(false);

  const save = async () => {
    if (courseOpen && stream === "1" && !block) return toast.error("Choose the block");
    const centreChanged = centreOpen && centre && centre.code !== app.centre?.code;
    const ok = await act(`/staff/applications/${app.id}/save-form`, { form: f, subjects, ...(courseOpen ? { course: { track, stream, block } } : {}), ...(centreChanged ? { centre_code: centre.code } : {}) }, "Form saved");
    if (ok) onDone?.();
  };

  return (
    <div>
      <div className={d.sheet}>
        <h4>Course</h4>
        {!courseOpen && <p className={cx(a.tiny, a.muted)}>The course can&apos;t be changed after payment.</p>}
        <div className={a.grid2}>
          {app.class === "12" && (
            <Field label="Pro batch" optional>
              <select className={a.input} value={track} disabled={!courseOpen} onChange={(e) => setTrack(e.target.value)}>
                <option value="">Not decided yet</option>
                {Object.entries(TRACKS).map(([k, l]) => <option key={k} value={k}>Tarang Pro ({l})</option>)}
              </select>
            </Field>
          )}
          <Field label="Stream">
            <select className={a.input} value={stream} disabled={!courseOpen} onChange={(e) => setStream(e.target.value)}>
              <option value="">Choose</option>
              <option value="1">Stream 1: fresh admission</option>
              <option value="2">Stream 2: failed in a board exam</option>
              <option value="3">Stream 3: On Demand Exam (ODES), 10th</option>
              <option value="4">Stream 4: On Demand Exam (ODES), 12th</option>
            </select>
          </Field>
          {stream === "1" && (
            <Field label="Block">
              <select className={a.input} value={block} disabled={!courseOpen} onChange={(e) => setBlock(e.target.value)}>
                <option value="">Choose</option>
                <option value="1">Block 1 ({STREAMS["1-1"].exam} exam)</option>
                <option value="2">Block 2 ({STREAMS["1-2"].exam} exam)</option>
              </select>
            </Field>
          )}
        </div>
      </div>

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
        {/* Category, religion and disability are not asked.
        <div className={a.grid2}>
          <Field label="Category" err={err.category}>{sel("category", ["General", "OBC", "SC", "ST", "EWS"])}</Field>
          <Field label="Religion" optional>{sel("religion", ["Hindu", "Muslim", "Sikh", "Christian", "Buddhist", "Jain", "Other"])}</Field>
        </div>
        */}
        <div className={a.grid2}>
          <Field label="Aadhaar number" err={err.aadhaar}>{inp("aadhaar", { inputMode: "numeric", maxLength: 14, autoComplete: "off" })}</Field>
          {/* <Field label="Any disability?" optional>{sel("disability", [["no", "No"], ["yes", "Yes"]])}</Field> */}
          <Field label="Medium of study" err={err.medium}>{sel("medium", ["Hindi", "English", "Urdu", "Sanskrit", "Other"])}</Field>
        </div>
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
        <h4>Permanent address</h4>
        <p className={cx(a.tiny, a.muted)} style={{ margin: "0 0 8px" }}>Entered by the student at signup. Correct it here if needed.</p>
        {addressFields("address")}
      </div>

      <div className={d.sheet}>
        <h4>Correspondence address</h4>
        <label className={d.check}>
          <input type="checkbox" checked={f.corr_same} onChange={(e) => set("corr_same", e.target.checked)} />
          <span>Same as the permanent address</span>
        </label>
        {!f.corr_same && (
          <>
            <button type="button" className={cx(a.btn, a.sm, a.ghost)} style={{ margin: "6px 0 10px" }}
              onClick={() => set("corr_address", { ...f.address })}>
              Copy the permanent address
            </button>
            {addressFields("corr_address")}
            <CorrProof app={app} act={act} busy={busy} />
          </>
        )}
      </div>

      <div className={d.sheet}>
        <h4>Education</h4>
        <Field label="Last school attended" err={err.last_school}>{inp("last_school")}</Field>
        {app.class === "10" && ["1", "3", "4"].includes(stream) && (
          <Field label="Last class passed" err={err.highest_class}>
            {sel("highest_class", [["8th", "Class 8th pass"], ["9th", "Class 9th pass"], ["9th-fail", "Class 9th, not passed"], ["none", "No formal schooling (self-certificate)"]])}
          </Field>
        )}
        {app.class === "12" && (
          <>
            <Field label="10th board" err={err.board_10}>{sel("board_10", BOARDS_10)}</Field>
            <div className={a.grid2}>
              {/* <Field label="10th year of passing" err={err.year_10}>{inp("year_10", { inputMode: "numeric", maxLength: 4 })}</Field> */}
              <Field label="10th year of passing" err={err.year_10}><YearSelect className={a.input} value={f.year_10} onChange={(v) => set("year_10", v)} /></Field>
              <Field label="10th roll number" err={err.roll_10}>{inp("roll_10")}</Field>
            </div>
          </>
        )}
        {/* {stream === "1" && ( */}
        {stream !== "2" && (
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
            {/* <Field label="Year of exam" err={err.failed_year}>{inp("failed_year", { inputMode: "numeric", maxLength: 4 })}</Field> */}
            <Field label="Year of exam" err={err.failed_year}><YearSelect className={a.input} value={f.failed_year} onChange={(v) => set("failed_year", v)} /></Field>
            <Field label="Roll number" err={err.failed_roll}>{inp("failed_roll")}</Field>
          </div>
          {/* Failed marksheet original/scanned is now chosen in the Documents checkboxes on the right
          <div ...>Failed marksheet required as</div> radios: original at centre / scanned copy */}
          <p className={cx(a.tiny, a.muted)} style={{ margin: "6px 0 8px" }}>Saving adds "Failed marksheet ({app.class}th) for TOC" to the documents list. The student uploads a copy or chooses to give the original at the centre in 7 days.</p>
          <div className={cx(a.small, a.muted)} style={{ margin: "10px 0 6px" }}>
            TOC subjects (up to {maxToc}): ask the student, choose the subject, then enter the marks. {reserveToc ? (tocSlots ? `These take ${tocSlots} of the ${maxSubjects} subjects, so ${lowerMax} can be chosen below.` : `Each TOC subject takes 1 of the ${maxSubjects} subjects.`) : `These count in the ${maxSubjects} subjects.`} They are locked in the list below.
            {err.toc_subjects && <span style={{ color: "var(--bad)" }}> {err.toc_subjects}</span>}
          </div>
          {f.toc_subjects.map((t, i) => (
            <div key={i} className={a.row} style={{ marginBottom: 6 }}>
              <SubjectSearch list={list} value={t.code} exclude={tocCodes} onPick={(hit) => setTocName(i, hit)} />
              <input className={a.input} style={{ maxWidth: 110 }} placeholder="Marks" inputMode="numeric" value={t.marks}
                onChange={(e) => setTocMarks(i, e.target.value)} />
              <button type="button" className={cx(a.btn, a.sm, a.ghost)} onClick={() => removeToc(i)}>Remove</button>
            </div>
          ))}
          {f.toc_subjects.some((t) => t.name && !t.code) && (
            <div className={a.tiny} style={{ color: "var(--bad)", marginBottom: 6 }}>Some TOC subject is not from the NIOS list. Choose it again from the dropdown.</div>
          )}
          {f.toc_subjects.length < maxToc && (
            <button type="button" className={cx(a.btn, a.sm, a.ghost)} onClick={() => set("toc_subjects", [...f.toc_subjects, { name: "", marks: "" }])}>Add TOC subject</button>
          )}
        </div>
      )}

      <div className={d.sheet}>
        <h4>Subjects ({lowerCount} of {lowerMax} chosen{reserveToc && tocCodes.length ? `, plus ${tocCodes.length} TOC` : !reserveToc && tocCodes.length ? `, ${tocCodes.length} TOC` : ""})</h4>
        <div className={cx(a.small, a.muted)} style={{ marginBottom: 6 }}>{reserveToc && tocCodes.length ? `Choose up to ${lowerMax} here. With the ${tocCodes.length} TOC subject${tocCodes.length === 1 ? "" : "s"} above that makes ${maxSubjects} in all.${needLang ? " Pick at least 1 language." : ""}` : stream === "2" ? `Up to ${maxSubjects} subjects.` : `5 to ${maxSubjects} subjects in all${tocOn ? " (TOC included)" : ""}.`} Untick one to choose another.</div>
        {stream !== "2" && <div className={a.small} style={{ marginBottom: 6 }}>Languages: <b>{langCount} of 2</b>{tocLangs ? ` (${tocLangs} taken as TOC above)` : ""}. NIOS allows at most 2 languages in the whole scheme, TOC included.</div>}
        {lowerCount > lowerMax && <div className={a.small} style={{ color: "var(--bad)", marginBottom: 6 }}>{lowerCount - lowerMax} too many. Untick {lowerCount - lowerMax === 1 ? "one" : "some"} so only {lowerMax} stay here.</div>}
        {/* {err.subjects && <div className={a.small} style={{ color: "var(--bad)", marginBottom: 6 }}>{err.subjects}</div>} */}
        {/* Checked live on what is ticked now (TOC included), not the last saved form */}
        {liveSubjectErr && <div className={a.small} style={{ color: "var(--bad)", marginBottom: 6 }}>{liveSubjectErr}</div>}
        {app.class === "12" && stream !== "2" && <div className={cx(a.small, a.muted)} style={{ marginBottom: 6 }}>For 12th, one subject from each of Groups C to F avoids exam-date clashes.</div>}
        {[...new Set(list.map((s) => s.group))].map((g) => {
          const items = list.filter((s) => s.group === g);
          const n = items.filter((s) => subjects.includes(s.code) && !tocCodes.includes(s.code)).length;
          const nToc = items.filter((s) => tocCodes.includes(s.code)).length;
          const title = g === "A" ? "Languages (Group A)" : g === "B" && stream === "2" ? "Other subjects" : `Group ${g}`;
          return (
            <div key={g} style={{ marginTop: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: "1px solid var(--line)", marginBottom: 4 }}>
                <b style={{ fontSize: ".72rem", letterSpacing: ".05em", textTransform: "uppercase", color: "var(--deep)" }}>{title}</b>
                {n > 0 && <span className={cx(a.tiny, a.muted)}>{n} selected</span>}
                {nToc > 0 && <span className={cx(a.tiny, a.muted)}>{n > 0 ? "+ " : ""}{nToc} TOC (above)</span>}
              </div>
              <div className={a.grid2}>
                {items.map((s) => (
                  <label key={s.code} className={d.check}>
                    <input type="checkbox" checked={subjects.includes(s.code) && !tocCodes.includes(s.code)} disabled={tocCodes.includes(s.code) || blocked(s)} onChange={() => toggleSubject(s.code)} />
                    <span style={tocCodes.includes(s.code) ? { opacity: 0.6 } : undefined}>{s.code} {s.name}<small>{tocCodes.includes(s.code) ? "Taken as TOC above, not counted here" : blockedWhy(s) || (g === "A" ? "Language" : "Subject")}{s.practical && !tocCodes.includes(s.code) ? ", has practical" : ""}</small></span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className={d.sheet}>
        <h4>Study centre</h4>
        {centre ? (
          <p className={a.small} style={{ margin: "0 0 8px" }}><b>{centre.name}</b> (AI {centre.code}), {centre.district}{centre.code !== app.centre?.code ? " — not saved yet" : ""}</p>
        ) : <p className={cx(a.small, a.muted)} style={{ margin: "0 0 8px" }}>Not chosen yet.</p>}
        {!centreOpen ? (
          <p className={cx(a.tiny, a.muted)}>The centre can&apos;t be changed after the NIOS form is submitted.</p>
        ) : finding ? (
          <>
            <button type="button" className={cx(a.btn, a.sm, a.ghost)} style={{ marginBottom: 8 }} onClick={() => setFinding(false)}>Close the centre finder</button>
            <CentreFinder
              pin={f.address?.pincode || ""}
              course={app.class}
              science={subjects.some((c) => SCIENCE_CODES.includes(c))}
              compact
              onPick={(c) => { setCentre({ code: c.code, name: c.name, district: c.district }); setFinding(false); }}
            />
          </>
        ) : (
          <button type="button" className={cx(a.btn, a.sm, a.ghost)} onClick={() => setFinding(true)}>{centre ? "Change the centre" : "Find a centre"}</button>
        )}
      </div>

      <div className={a.row} style={{ position: "sticky", bottom: 0, background: "#fff", padding: "10px 0" }}>
        <button type="button" className={cx(a.btn, a.okBtn)} disabled={busy} onClick={save}>Save form</button>
        {onDone && <button type="button" className={cx(a.btn, a.ghost)} onClick={onDone}>Cancel</button>}
      </div>
    </div>
  );
}
