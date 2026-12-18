import { useCallback, useEffect, useRef, useState } from "react";
import { startUrl, clsFromKlass } from "@/lib/onlineAdmission/startUrl";
import Link from "next/link";
import { useRouter } from "next/router";
import { toast } from "sonner";
import { FiAlertCircle, FiCheck, FiClock, FiLock, FiPhone, FiUpload } from "react-icons/fi";
import StudentShell, { useStudent, toLogin } from "@/components/OnlineAdmission/StudentShell";
import { api, rupee, when, dateOnly, loadScript } from "@/components/OnlineAdmission/client";
import { SUBJECTS } from "@/lib/onlineAdmission/config";
import { CopyBtn, Pill, Spinner, cx } from "@/components/OnlineAdmission/ui";
import a from "@/components/OnlineAdmission/App.module.css";

const AFTER_VERIFY = ["verified", "paid", "form_in_progress", "submitted_to_nios", "enrolled", "exam_fee_paid"];
const AFTER_PAY = ["paid", "form_in_progress", "submitted_to_nios", "enrolled", "exam_fee_paid"];
const JOURNEY = [
  ["Form and documents submitted", (s) => s !== "draft", (s) => s === "draft" || s === "changes_requested"],
  ["Documents verified", (s) => AFTER_VERIFY.includes(s), (s) => s === "submitted"],
  ["Payment", (s) => AFTER_PAY.includes(s), (s) => s === "verified"],
  ["NIOS form submitted", (s) => ["submitted_to_nios", "enrolled", "exam_fee_paid"].includes(s), (s) => ["paid", "form_in_progress"].includes(s)],
  ["Enrollment number", (s) => ["enrolled", "exam_fee_paid"].includes(s), (s) => s === "submitted_to_nios"],
  // Exam fee is included in the package: no separate step.
  // ["Exam fee submitted", (s) => s === "exam_fee_paid", (s) => s === "enrolled"],
];

function Journey({ app }) {
  const s = app.status;
  return (
    <ol className={a.rail}>
      {JOURNEY.map(([label, done, now], i) => {
        const st = s === "changes_requested" && i === 0 ? "now" : done(s) ? "done" : now(s) ? "now" : "todo";
        return (
          <li key={label} className={a[st]}>
            <span className={a.node}>{st === "done" ? <FiCheck size={15} /> : i + 1}</span>
            <b>{label}</b>
            {st === "now" && <span className={a.railText}>{app.status_info?.student}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default function AdmissionOverview() {
  const router = useRouter();
  const me = useStudent();
  const { id } = router.query;
  const [app, setApp] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setApp(await api("GET", `/my/applications/${id}`));
    } catch (e) {
      if (e.status === 401) toLogin(router);
      else setError(e.message);
    }
  }, [id, router]);

  useEffect(() => { if (me && id) load(); }, [me, id, load]);

  return (
    <StudentShell title="My admission" me={me}>
      {error ? (
        <div className={a.card}>
          <h3>Could not load this page</h3>
          <p className={a.muted} style={{ marginTop: 8 }}>{error}</p>
          <Link href="/nios-online-admission/my" className={`${a.btn} ${a.ghost}`}>Go back</Link>
        </div>
      ) : !app ? <Spinner /> : app.flow === "v2" ? <StepFlow app={app} reload={load} /> : <Overview app={app} reload={load} />}
    </StudentShell>
  );
}

function Overview({ app, reload }) {
  const s = app.status;
  const si = app.stream_info;
  const rejected = app.slots.filter((x) => x.doc?.status === "rejected");
  const base = `/nios-online-admission/app/${app.id}`;

  return (
    <div>
      <div className={a.headRow}>
        <div className={a.grow}>
          <h2>Class {app.class}th NIOS admission</h2>
          <div className={`${a.muted} ${a.small}`}>{si ? `${si.label}, ${si.exam} exam` : ""}</div>
          {app.ref_no && <div className={`${a.tiny} ${a.muted} ${a.num}`}>{app.ref_no}</div>}
        </div>
        <Pill status={s}>{app.status_info?.label}</Pill>
      </div>

      <div className={a.ovGrid}>
        <div className={a.ovMain}>
          {app.enrollment_no && (
            <div className={a.enrol}>
              <div className={a.elbl}>Your NIOS enrollment number</div>
              <div className={a.no}>{app.enrollment_no.replace(/(\d{4})(?=\d)/g, "$1 ")} <CopyBtn text={app.enrollment_no} label="enrollment number" /></div>
              <div className={a.small} style={{ color: "#c9d6f5" }}>Use it on sdmis.nios.ac.in for your ID card, TMA, admit card and results.</div>
            </div>
          )}

          <div>
            {s === "draft" && (
              <div className={a.card}>
                <h3>Send your basic details</h3>
                <p className={`${a.muted} ${a.small}`} style={{ marginTop: 6 }}>Tell us your name and your parents' names. Our team will call you and fill the rest of the form with you.</p>
                {/* Old flow: <Link href={`${base}/edit/1`}>Continue the form</Link> */}
                <Link href={startUrl(app.is_test ? "test" : app.class)} className={`${a.btn} ${a.lime} ${a.block}`}>Continue</Link>
              </div>
            )}
            {s === "changes_requested" && (
              <div className={a.card} style={{ borderColor: "#f0b7b9" }}>
                <h3>Your consultant needs a few corrections</h3>
                {app.review_note && <p className={`${a.note} ${a.noteBad}`} style={{ marginTop: 10 }}>{app.review_note}</p>}
                {rejected.map((x) => (
                  <p key={x.type} className={a.small}><b>{x.label}: </b>{x.doc.remark || "Re-upload"}</p>
                ))}
                <Link href={`${base}/edit/${rejected.length ? 6 : 1}`} className={`${a.btn} ${a.block}`}>Fix and resubmit</Link>
              </div>
            )}
            {s === "submitted" && rejected.length > 0 && (
              <div className={cx(a.card, a.statusCard, a.statusBad)}>
                <span className={a.statusIcon}><FiAlertCircle size={22} /></span>
                <div className={a.grow}>
                  <h3>Upload {rejected.length === 1 ? "this document" : "these documents"} again</h3>
                  <p className={cx(a.muted, a.small)}>Our consultant could not accept {rejected.length === 1 ? "it" : "them"}. Upload a clear copy and we will check it again.</p>
                  {rejected.map((x) => <Reupload key={x.type} id={app.id} slot={x} reload={reload} />)}
                </div>
              </div>
            )}
            {s === "submitted" && !rejected.length && (
              <div className={cx(a.card, a.statusCard)}>
                <span className={a.statusIcon}><FiClock size={22} /></span>
                <div className={a.grow}>
                  <h3>We are checking your form</h3>
                  <p className={cx(a.muted, a.small)}>
                    Our consultant is verifying your details and documents. You will get a message when it is done.
                  </p>
                  <a href="tel:09839065533" className={a.statusCall}><FiPhone size={14} /> Questions? Call 098390 65533</a>
                </div>
              </div>
            )}
            {s === "cancelled" && (
              <div className={`${a.note} ${a.noteBad}`}>This application was cancelled. Call 098390 65533 if you have questions.</div>
            )}
            <PayCard app={app} reload={reload} />
          </div>

          <section className={a.card}>
            <h3>Your admission journey</h3>
            <Journey app={app} />
          </section>

          {app.centre && (
            <section className={a.card}>
              <h3>Your NIOS study centre</h3>
              <div>
                <b>{app.centre.name}</b>
                <div className={`${a.small} ${a.muted}`}>AI code {app.centre.code}</div>
                <p className={a.small} style={{ marginTop: 6 }}>
                  {[app.centre.address, app.centre.district, app.centre.state, app.centre.pincode].filter(Boolean).join(", ")}
                </p>
                {app.centre.mobile && (
                  <a className={`${a.btn} ${a.ghost} ${a.sm}`} href={`tel:${app.centre.mobile}`}><FiPhone size={15} /> Call centre</a>
                )}
              </div>
            </section>
          )}

          {(app.enrollment_no || app.nios_ref) && (
            <section className={a.card}>
              <h3>Your NIOS details</h3>
              <div>
                <dl className={a.kv}>
                  {app.enrollment_no && <><dt>Roll No.</dt><dd>{app.enrollment_no}</dd></>}
                  {app.nios_ref && <><dt>Ref. No.</dt><dd>{app.nios_ref}</dd></>}
                </dl>
              </div>
            </section>
          )}
        </div>

        <aside className={a.ovSide}>
          {si && (
            <section className={a.card}>
              <h3>{si.exam} exam timeline</h3>
              <dl className={a.timelineMini}>
                {si.timeline.map(([k, v]) => <TimelineRow key={k} k={k} v={v} />)}
              </dl>
            </section>
          )}

          <section className={a.card}>
            <h3>Documents</h3>
            <div>
              {app.slots.map((sl) => (
                <div key={sl.type} className={a.row} style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
                  <div className={`${a.grow} ${a.small}`}>{sl.label}{sl.doc?.url && <> <a href={sl.doc.url} target="_blank" rel="noreferrer" className={a.tiny} style={{ marginLeft: 4, textDecoration: "underline" }}>View</a></>}</div>
                  {sl.doc ? (
                    <Pill tone={sl.doc.status === "approved" ? "ok" : sl.doc.status === "rejected" ? "bad" : ""}>
                      {sl.doc.status === "pending" ? "Uploaded" : sl.doc.status === "approved" ? "Verified" : "Rejected"}
                    </Pill>
                  ) : sl.required ? <Pill tone="warn">Missing</Pill> : <span className={`${a.tiny} ${a.muted}`}>If applicable</span>}
                </div>
              ))}
            </div>
          </section>

          <section className={a.card}>
            <h3>Updates</h3>
            <ul className={a.events}>
              {[...app.events].reverse().map((e, i) => (
                <li key={i}>{e.message}<time>{when(e.created_at)}</time></li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

const TimelineRow = ({ k, v }) => (<><dt>{k}</dt><dd>{v}</dd></>);

/* ---------------- step-wise flow (flow "v2") ---------------- */
// 1 basic details -> 2 documents the team asked for -> 3 verification -> 4 payment

const V2_STEPS = [
  ["Basic details", () => true, () => false],
  ["Documents", (s) => ["submitted", ...AFTER_VERIFY].includes(s), (s) => ["lead", "docs_requested", "changes_requested"].includes(s)],
  ["Verification", (s) => AFTER_VERIFY.includes(s), (s) => s === "submitted"],
  ["Payment", (s) => AFTER_PAY.includes(s), (s) => s === "verified"],
];

function Stepper({ app }) {
  const s = app.status;
  return (
    <ol className={a.rail}>
      {V2_STEPS.map(([label, done, now], i) => {
        const st = s === "cancelled" ? (i === 0 ? "done" : "todo") : done(s) ? "done" : now(s) ? "now" : "todo";
        return (
          <li key={label} className={a[st]}>
            <span className={a.node}>{st === "done" ? <FiCheck size={15} /> : i + 1}</span>
            <b>{label}</b>
            {st === "now" && <span className={a.railText}>{app.status_info?.student}</span>}
          </li>
        );
      })}
    </ol>
  );
}

function StepFlow({ app, reload }) {
  const s = app.status;
  const f = app.form || {};
  const rejected = app.slots.filter((x) => x.doc?.status === "rejected");
  const paid = AFTER_PAY.includes(s);
  const track = app.track === "science" ? "Science" : app.track === "commerce" ? "Commerce" : "";

  return (
    <div>
      <div className={a.headRow}>
        <div className={a.grow}>
          <h2>Class {app.class}th NIOS admission</h2>
          <div className={`${a.muted} ${a.small}`}>{app.course_label}</div>
          {app.ref_no && <div className={`${a.tiny} ${a.muted} ${a.num}`}>{app.ref_no}</div>}
        </div>
        <Pill status={s}>{app.status_info?.label}</Pill>
      </div>

      <div className={a.ovGrid}>
        <div className={a.ovMain}>
          {app.enrollment_no && (
            <div className={a.enrol}>
              <div className={a.elbl}>Your NIOS enrollment number</div>
              <div className={a.no}>{app.enrollment_no.replace(/(\d{4})(?=\d)/g, "$1 ")} <CopyBtn text={app.enrollment_no} label="enrollment number" /></div>
              <div className={a.small} style={{ color: "#c9d6f5" }}>Use it on sdmis.nios.ac.in for your ID card, TMA, admit card and results.</div>
            </div>
          )}

          {s === "lead" && (
            <div className={cx(a.card, a.statusCard)}>
              <span className={a.statusIcon}><FiPhone size={22} /></span>
              <div className={a.grow}>
                <h3>We received your details</h3>
                <p className={cx(a.muted, a.small)}>
                  Our team will call you on {f.mobile} soon, fill your admission form with you and tell you which documents to upload.
                  The documents step opens here after the call.
                </p>
                <a href="tel:09839065533" className={a.statusCall}><FiPhone size={14} /> Want to talk now? Call 098390 65533</a>
              </div>
            </div>
          )}

          {["docs_requested", "changes_requested"].includes(s) && <DocsStep app={app} reload={reload} />}

          {s === "submitted" && rejected.length > 0 && (
            <div className={cx(a.card, a.statusCard, a.statusBad)}>
              <span className={a.statusIcon}><FiAlertCircle size={22} /></span>
              <div className={a.grow}>
                <h3>Upload {rejected.length === 1 ? "this document" : "these documents"} again</h3>
                <p className={cx(a.muted, a.small)}>Our team could not accept {rejected.length === 1 ? "it" : "them"}. Upload a clear copy and we will check it again.</p>
                {rejected.map((x) => <Reupload key={x.type} id={app.id} slot={x} reload={reload} />)}
              </div>
            </div>
          )}
          {s === "submitted" && !rejected.length && (
            <div className={cx(a.card, a.statusCard)}>
              <span className={a.statusIcon}><FiClock size={22} /></span>
              <div className={a.grow}>
                <h3>We are checking your documents</h3>
                <p className={cx(a.muted, a.small)}>Our team is verifying each document. The payment link opens here when it is done.</p>
                <a href="tel:09839065533" className={a.statusCall}><FiPhone size={14} /> Questions? Call 098390 65533</a>
              </div>
            </div>
          )}
          {s === "cancelled" && (
            <div className={`${a.note} ${a.noteBad}`}>This application was cancelled. Call 098390 65533 if you have questions.</div>
          )}

          {paid && (
            <div className={cx(a.card, a.statusCard)} style={{ borderColor: "#b7dfc4" }}>
              <span className={a.statusIcon}><FiCheck size={22} /></span>
              <div className={a.grow}>
                <h3>{app.course_label} is unlocked</h3>
                <p className={cx(a.muted, a.small)}>
                  Log in on the SS Coaching website or app with your mobile number {f.mobile} to start your classes.
                  Our team will now complete your NIOS admission and add your enrollment number here.
                </p>
                <Link href="/student/login" className={cx(a.btn, a.sm)} style={{ marginTop: 8 }}>Open my course</Link>
              </div>
            </div>
          )}

          {s === "verified" && <FormReview app={app} reload={reload} />}
          {s !== "lead" && <PayCard app={app} reload={reload} />}
          {app.toc_original && s !== "cancelled" && <TocCard app={app} reload={reload} />}

          <section className={a.card}>
            <h3>Your admission steps</h3>
            <Stepper app={app} />
          </section>
        </div>

        <aside className={a.ovSide}>
          <section className={a.card}>
            <h3>Your details</h3>
            <dl className={a.kv}>
              <dt>Name</dt><dd>{f.full_name || "-"}</dd>
              <dt>Father</dt><dd>{f.father_name || "-"}</dd>
              <dt>Mother</dt><dd>{f.mother_name || "-"}</dd>
              <dt>Class</dt><dd>{app.class}th{track ? `, ${track}` : ""}</dd>
              <dt>Mobile</dt><dd className={a.num}>{f.mobile}</dd>
            </dl>
            <p className={cx(a.tiny, a.muted)} style={{ marginTop: 8 }}>To change a detail, call 098390 65533.</p>
          </section>

          {app.slots.length > 0 && (
            <section className={a.card}>
              <h3>Documents</h3>
              <div>
                {app.slots.map((sl) => (
                  <div key={sl.type} className={a.row} style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
                    <div className={`${a.grow} ${a.small}`}>{sl.label}{sl.doc?.url && <> <a href={sl.doc.url} target="_blank" rel="noreferrer" className={a.tiny} style={{ marginLeft: 4, textDecoration: "underline" }}>View</a></>}</div>
                    {sl.doc ? (
                      <Pill tone={sl.doc.status === "approved" ? "ok" : sl.doc.status === "rejected" ? "bad" : ""}>
                        {sl.doc.status === "pending" ? "Uploaded" : sl.doc.status === "approved" ? "Verified" : "Rejected"}
                      </Pill>
                    ) : sl.original ? <Pill>Original at centre</Pill> : <Pill tone="warn">Missing</Pill>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className={a.card}>
            <h3>Updates</h3>
            <ul className={a.events}>
              {[...app.events].reverse().map((e, i) => (
                <li key={i}>{e.message}<time>{when(e.created_at)}</time></li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

/** Step 2: upload every document the team asked for, then send them for verification. */
function DocsStep({ app, reload }) {
  const [busy, setBusy] = useState(false);
  const ready = app.slots.every((x) => x.original || (x.doc && x.doc.status !== "rejected"));
  const left = app.slots.filter((x) => !x.original && (!x.doc || x.doc.status === "rejected")).length;

  const submit = async () => {
    setBusy(true);
    try {
      await api("POST", `/my/applications/${app.id}/submit`, {});
      toast.success("Documents sent for verification");
      await reload();
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  };

  return (
    <div className={a.card} style={app.status === "changes_requested" ? { borderColor: "#f0b7b9" } : undefined}>
      <h3>{app.status === "changes_requested" ? "Fix these and send again" : "Upload your documents"}</h3>
      <p className={`${a.muted} ${a.small}`} style={{ marginTop: 6 }}>
        Photo or PDF, up to 5 MB each. Make sure every corner is visible and the text is readable.
      </p>
      {app.review_note && (
        <p className={cx(a.note, app.status === "changes_requested" ? a.noteBad : a.noteWarn)} style={{ marginTop: 10 }}>
          <b>Note from our team: </b>{app.review_note}
        </p>
      )}
      <div style={{ marginTop: 10 }}>
        {app.slots.map((sl) => <DocRow key={sl.type} id={app.id} slot={sl} reload={reload} />)}
      </div>
      <button type="button" className={cx(a.btn, a.lime, a.block)} style={{ marginTop: 14 }} disabled={busy || !ready} onClick={submit}>
        {busy ? "Sending…" : "Send for verification"}
      </button>
      {!ready && <p className={cx(a.tiny, a.muted)} style={{ marginTop: 6 }}>{left} document{left === 1 ? "" : "s"} still to upload.</p>}
    </div>
  );
}

function DocRow({ id, slot, reload }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const doc = slot.doc;

  const choose = async (choice) => {
    setBusy(true);
    try {
      await api("POST", `/my/applications/${id}/toc-choice`, { choice });
      await reload();
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(false);
  };

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error("File is larger than 5 MB. Use a smaller photo or PDF.");
    if (slot.accept === "image" && !file.type.startsWith("image/")) return toast.error("Upload a photo (JPG or PNG) for this one");
    const fd = new FormData();
    fd.append("type", slot.type);
    fd.append("file", file);
    setBusy(true);
    try {
      await api("POST", `/my/applications/${id}/documents`, fd);
      toast.success(slot.label + " uploaded");
      await reload();
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(false);
  };

  return (
    <div className={a.row} style={{ padding: "10px 0", borderTop: "1px solid var(--line)", flexWrap: "wrap" }}>
      <div className={a.grow}>
        <b className={a.small}>{slot.label}</b>
        {slot.hint && <div className={cx(a.tiny, a.muted)}>{slot.hint}</div>}
        {doc?.status === "rejected" && <div className={a.small} style={{ color: "var(--bad)" }}>{doc.remark || "Upload a clearer copy"}</div>}
        {slot.toc_choice && doc?.status !== "approved" && (
          <div style={{ marginTop: 8 }}>
            <label className={a.small} style={{ display: "flex", gap: 8, alignItems: "flex-start", cursor: "pointer", marginBottom: 6 }}>
              <input type="radio" name={`toc-${slot.type}`} checked={!slot.original} disabled={busy} onChange={() => choose("scanned")} />
              <span>I will upload a scanned or DigiLocker copy now</span>
            </label>
            <label className={a.small} style={{ display: "flex", gap: 8, alignItems: "flex-start", cursor: "pointer" }}>
              <input type="radio" name={`toc-${slot.type}`} checked={!!slot.original} disabled={busy} onChange={() => choose("original")} />
              <span>I will give the original marksheet at the study centre within 7 days of the payment
                <span className={cx(a.tiny, a.muted)} style={{ display: "block" }}>If it does not reach the centre in 7 days, a late fine of Rs 1070 is charged.</span></span>
            </label>
          </div>
        )}
      </div>
      {doc && doc.status !== "rejected" && <Pill tone={doc.status === "approved" ? "ok" : ""}>{doc.status === "approved" ? "Verified" : "Uploaded"}</Pill>}
      {slot.original && !doc && <Pill>Original at centre</Pill>}
      {doc?.url && <a href={doc.url} target="_blank" rel="noreferrer" className={cx(a.btn, a.sm, a.ghost)}>View</a>}
      {doc?.status !== "approved" && !slot.original && (
        <button type="button" className={cx(a.btn, a.sm, doc && doc.status !== "rejected" && a.ghost)} disabled={busy} onClick={() => ref.current?.click()}>
          <FiUpload size={15} /> {busy ? "Uploading…" : doc ? (doc.status === "rejected" ? "Upload again" : "Change") : "Upload"}
        </button>
      )}
      <input ref={ref} type="file" hidden accept={slot.accept === "image" ? "image/*" : "image/*,application/pdf"} onChange={upload} />
    </div>
  );
}

function Reupload({ id, slot, reload }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error("File is larger than 5 MB. Use a smaller photo or PDF.");
    if (slot.accept === "image" && !file.type.startsWith("image/")) return toast.error("Upload a photo (JPG or PNG) for this one");
    const fd = new FormData();
    fd.append("type", slot.type);
    fd.append("file", file);
    setBusy(true);
    try {
      await api("POST", `/my/applications/${id}/documents`, fd);
      toast.success(slot.label + " uploaded. We will check it again.");
      await reload();
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(false);
  };

  return (
    <div className={a.reup}>
      <div className={a.grow}>
        <b className={a.small}>{slot.label}</b>
        <div className={a.small} style={{ color: "var(--bad)" }}>{slot.doc.remark || "Upload a clearer copy"}</div>
      </div>
      <button type="button" className={cx(a.btn, a.sm)} disabled={busy} onClick={() => ref.current?.click()}>
        <FiUpload size={15} /> {busy ? "Uploading…" : "Upload again"}
      </button>
      <input ref={ref} type="file" hidden accept={slot.accept === "image" ? "image/*" : "image/*,application/pdf"} onChange={upload} />
    </div>
  );
}

function PayCard({ app, reload }) {
  const [busy, setBusy] = useState(false);
  const s = app.status;

  const pay = async () => {
    setBusy(true);
    try {
      const o = await api("POST", `/my/applications/${app.id}/pay`, {});
      await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      const rz = new window.Razorpay({
        key: o.key_id, order_id: o.order_id, amount: o.amount, currency: o.currency,
        name: o.name, description: o.description, prefill: o.prefill,
        theme: { color: "#4441E5" },
        method: { emi: false, cardless_emi: false, paylater: false }, // EMI / Pay Later hidden
        handler: async (resp) => {
          try {
            await api("POST", `/my/applications/${app.id}/pay-verify`, resp);
            toast.success("Payment received");
          } catch (e) {
            toast.error(e.message);
          }
          setBusy(false);
          reload();
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on?.("payment.failed", (r) => toast.error(r?.error?.description || "Payment failed. Try again."));
      rz.open();
    } catch (e) {
      toast.error(e.message);
      setBusy(false);
      if (e.status === 409) reload();
    }
  };

  if (app.payment) {
    return (
      <div className={cx(a.paycard, a.payDone)}>
        <div className={a.pic}><FiCheck size={22} /></div>
        <div>
          <b>Paid {rupee(app.payment.amount)}</b>
          <div className={`${a.small} ${a.muted}`}>Received {when(app.payment.paid_at)}. Includes NIOS admission and exam fees.</div>
          <a href={`/api/online-admission/my/applications/${app.id}/receipt`} target="_blank" rel="noopener noreferrer" className={a.small} style={{ fontWeight: 600 }}>Download receipt</a>
        </div>
      </div>
    );
  }
  if (s === "verified" && app.flow === "v2" && app.form?.student_review?.status !== "approved") {
    return (
      <div className={a.paycard}>
        <div className={a.pic}><FiLock size={22} /></div>
        <div>
          <b>Payment {rupee(app.price)}</b>
          <div className={`${a.small} ${a.muted}`}>The payment opens after you check and approve your admission form above.</div>
        </div>
      </div>
    );
  }
  if (s === "verified") {
    return (
      <div className={cx(a.paycard, a.payOpen)}>
        <div className={a.pic}><FiCheck size={22} /></div>
        <div>
          <b>Documents verified. Your payment link is open.</b>
          <div className={`${a.amt} ${a.num}`}>{rupee(app.price)}</div>
          <div className={`${a.small} ${a.muted}`}>Class {app.class}th complete package, including NIOS admission and examination fees</div>
          <button type="button" className={`${a.btn} ${a.lime} ${a.block}`} style={{ marginTop: 10 }} disabled={busy} onClick={pay}>
            {busy ? "Opening payment…" : `Pay ${rupee(app.price)}`}
          </button>
        </div>
      </div>
    );
  }
  if (s === "cancelled") return null;
  return (
    <div className={a.paycard}>
      <div className={a.pic}><FiLock size={22} /></div>
      <div>
        <b>Payment {rupee(app.price)}</b>
        <div className={`${a.small} ${a.muted}`}>
          The payment link opens here after our consultant verifies your documents and details. You never pay for a form that has mistakes.
        </div>
      </div>
    </div>
  );
}

const fullAddress = (x) => (x ? [x.line1, x.city, x.post_office && "PO " + x.post_office, x.district, x.state, x.pincode].filter(Boolean).join(", ") : "");

/** After verification the student checks the form the team filled: approve it, or ask for a correction. */
function FormReview({ app, reload }) {
  const f = app.form || {};
  const r = f.student_review || null;
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const tocCodes = (f.toc_subjects || []).map((t) => +t.code).filter(Boolean);
  const subjects = (app.subjects || []).map((c) => {
    const n = (SUBJECTS[app.class] || []).find((x) => x.code === +c)?.name;
    return n && (tocCodes.includes(+c) ? `${n} (passed, TOC)` : n);
  }).filter(Boolean);
  const send = async (body) => {
    setBusy(true);
    try {
      await api("POST", `/my/applications/${app.id}/review`, body);
      toast.success(body.approve ? "Form approved. You can pay now" : "Sent to our team");
      setAsking(false);
      setNote("");
      reload();
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  };
  const rows = [
    ["Name", f.full_name], ["Father", f.father_name], ["Mother", f.mother_name], ["Date of birth", dateOnly(f.dob)],
    ["Gender", f.gender], ["Aadhaar", f.aadhaar_masked], ["Email", f.email], ["Medium", f.medium],
    ["Permanent address", fullAddress(f.address)],
    ["Correspondence address", f.corr_same ? "Same as the permanent address" : fullAddress(f.corr_address)],
    ["Course", app.course_label], ["Stream", app.stream_info?.label], ["Subjects", subjects.join(", ")],
    ["Study centre", app.centre && [`${app.centre.name} (AI code ${app.centre.code})`, app.centre.address, app.centre.district, app.centre.state, app.centre.pincode].filter(Boolean).join(", ")],
  ];
  return (
    <section className={a.card} style={r?.status === "approved" ? { borderColor: "#b7dfc4" } : undefined}>
      <h3>Check your admission form</h3>
      <p className={cx(a.small, a.muted)}>Our team filled this form with you. Check every detail before you pay.</p>
      <dl className={a.kv} style={{ marginTop: 10 }}>
        {rows.flatMap(([k, v]) => [<dt key={k + "k"}>{k}</dt>, <dd key={k + "v"}>{v || "-"}</dd>])}
      </dl>
      {r?.status === "approved" && <p className={cx(a.note)} style={{ marginTop: 10 }}>You approved this form on {when(r.at)}.</p>}
      {r?.status === "correction" && (
        <p className={cx(a.note, a.noteWarn)} style={{ marginTop: 10 }}>You asked for a correction: {r.note}. Our team will update the form and call you.</p>
      )}
      {r?.status !== "approved" && (asking ? (
        <div style={{ marginTop: 10 }}>
          <textarea className={a.input} style={{ minHeight: 70 }} placeholder="What should be corrected?" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className={a.row} style={{ marginTop: 8 }}>
            <button type="button" className={cx(a.btn, a.sm)} disabled={busy || !note.trim()} onClick={() => send({ note: note.trim() })}>Send to the team</button>
            <button type="button" className={cx(a.btn, a.sm, a.ghost)} disabled={busy} onClick={() => setAsking(false)}>Back</button>
          </div>
        </div>
      ) : (
        <div className={a.row} style={{ marginTop: 10 }}>
          <button type="button" className={cx(a.btn, a.sm)} disabled={busy} onClick={() => send({ approve: true })}>
            <FiCheck size={14} /> The details are correct, approve
          </button>
          <button type="button" className={cx(a.btn, a.sm, a.ghost)} disabled={busy} onClick={() => setAsking(true)}>Ask for a correction</button>
        </div>
      ))}
    </section>
  );
}

/** TOC: the original failed marksheet must reach the study centre in time, else a late fine. */
function TocCard({ app, reload }) {
  const t = app.toc_original;
  const fine = t.fine;
  const [busy, setBusy] = useState(false);
  const payFine = async () => {
    setBusy(true);
    try {
      const o = await api("POST", `/my/applications/${app.id}/fine-pay`, {});
      await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      const rz = new window.Razorpay({
        key: o.key_id, order_id: o.order_id, amount: o.amount, currency: o.currency,
        name: o.name, description: o.description, prefill: o.prefill,
        theme: { color: "#4441E5" },
        method: { emi: false, cardless_emi: false, paylater: false },
        handler: async (resp) => {
          try {
            await api("POST", `/my/applications/${app.id}/pay-verify`, resp);
            toast.success("Fine paid");
          } catch (e) {
            toast.error(e.message);
          }
          setBusy(false);
          reload();
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on?.("payment.failed", (r) => toast.error(r?.error?.description || "Payment failed. Try again."));
      rz.open();
    } catch (e) {
      toast.error(e.message);
      setBusy(false);
      if (e.status === 409) reload();
    }
  };

  let body;
  if (fine?.paid_at) body = <p className={cx(a.small, a.muted)}>Late fine of {rupee(fine.amount)} paid on {when(fine.paid_at)}.</p>;
  else if (fine) {
    body = (
      <>
        <p className={cx(a.note, a.noteBad)}>The original marksheet did not reach the study centre in time. Please pay the late fine of {rupee(fine.amount)}.</p>
        <button type="button" className={cx(a.btn, a.sm)} style={{ marginTop: 8 }} disabled={busy} onClick={payFine}>
          {busy ? "Opening payment…" : `Pay fine ${rupee(fine.amount)}`}
        </button>
      </>
    );
  } else if (t.received_at) body = <p className={cx(a.small, a.muted)}>Received at the study centre on {dateOnly(t.received_at)}. Nothing more to do.</p>;
  else if (!t.due) body = <p className={cx(a.small, a.muted)}>Give your original failed marksheet at the study centre within {t.days} days of the payment. After that a late fine of {rupee(t.fine_amount)} applies.</p>;
  else if (t.late) body = <p className={cx(a.note, a.noteBad)}>The last date ({dateOnly(t.due)}) has passed. A late fine of {rupee(t.fine_amount)} applies. Call 098390 65533.</p>;
  else body = <p className={cx(a.note, a.noteWarn)}>Give your original failed marksheet at the study centre by <b>{dateOnly(t.due)}</b>. After that a late fine of {rupee(t.fine_amount)} applies.</p>;

  return (
    <section className={a.card}>
      <h3>Original marksheet (TOC)</h3>
      {body}
    </section>
  );
}

// Server-rendered so the router (and the site header) knows the path on first paint.
export const getServerSideProps = async () => ({ props: {} });
