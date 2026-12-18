// Start page extras: the admission steps (what happens after this form) and a
// look inside the Pro batch course the package unlocks (videos, PDFs, TMA).
// Content is read from the public course API; nothing here is playable.
import { useEffect, useMemo, useState } from "react";
import { FiCheck, FiChevronDown, FiFileText, FiLock, FiPlayCircle, FiBookOpen, FiClock, FiLayers, FiClipboard,
  FiEdit3, FiPhoneCall, FiUploadCloud, FiCreditCard, FiAward, FiShield, FiUsers, FiStar } from "react-icons/fi";
import { JOURNEY, rupee } from "./data";
import x from "./StartInfo.module.css";

/* ── Steps ─────────────────────────────────────────────── */
// One icon per JOURNEY step (same order)
const STEP_ICONS = [FiEdit3, FiPhoneCall, FiUploadCloud, FiCreditCard, FiAward, FiFileText];
export function StartSteps({ klass, price }) {
  return (
    <section className={x.steps} aria-label="Admission steps">
      <div className={x.stepsHead}>
        <div>
          <span className={x.kicker}>Class {klass}th complete package</span>
          <h1 className={x.h1}>Your admission in {JOURNEY.length} simple steps</h1>
          <p className={x.lead}>Fill the short form below. Our team does the rest with you, and you pay only after your documents are verified.</p>
          <div className={x.chips}>
            <span><FiShield /> Pay only after verification</span>
            <span><FiUsers /> Personal admission expert</span>
            <span><FiStar /> Trusted since 2001</span>
          </div>
        </div>
        {price ? (
          <div className={x.priceBox}>
            <span className={x.priceLbl}>Package price</span>
            <strong className={x.price}>{rupee(price)}</strong>
            <span className={x.priceNote}>Admission and exam fee included</span>
          </div>
        ) : null}
      </div>
      <ol className={x.track}>
        {JOURNEY.map(([t, d], i) => {
          const Icon = STEP_ICONS[i] || FiCheck;
          return (
          <li key={t} className={`${x.step} ${i === 0 ? x.stepOn : ""}`}>
            {/* <span className={x.dot}>{i + 1}</span> */}
            <span className={x.dot}><Icon /><em>{i + 1}</em></span>
            <span className={x.stepText}>
              {i === 0 && <span className={x.now}>You are here</span>}
              <strong>{t}</strong>
              <small>{d}</small>
            </span>
            {/* {i === 0 && <span className={x.now}>You are here</span>} */}
          </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ── Course inside ─────────────────────────────────────── */
const secs = (d) => {
  const p = String(d || "").split(":").map(Number);
  if (p.some(isNaN)) return 0;
  return p.reduce((a, n) => a * 60 + n, 0);
};
const hours = (s) => (s >= 3600 ? `${Math.round(s / 3600)}+ hrs` : `${Math.round(s / 60)} min`);
const subjOf = (title) => (String(title).includes(" | ") ? String(title).split(" | ")[0].trim() : "");
const nameOf = (title) => (String(title).includes(" | ") ? String(title).split(" | ").slice(1).join(" | ") : String(title));

export function CourseInside({ klass, inclusions = [] }) {
  const [batches, setBatches] = useState(null); // pro batches of this class
  const [pick, setPick] = useState(0);
  const [course, setCourse] = useState(null);
  const [tab, setTab] = useState("videos");
  const [subj, setSubj] = useState("");
  const [open, setOpen] = useState(0);

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then((d) => {
        const list = (d.courses || []).filter((c) => c.courseType === "bundle" && /pro batch/i.test(c.title || "") && String(c.batch || "").includes(klass));
        list.sort((a, b) => (/science/i.test(a.title) ? -1 : /science/i.test(b.title) ? 1 : 0));
        setBatches(list);
      })
      .catch(() => setBatches([]));
  }, [klass]);

  useEffect(() => {
    const b = batches?.[pick];
    if (!b) return;
    setCourse(null);
    fetch(`/api/courses/${b._id}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) { setCourse(d.course); setSubj(""); setOpen(0); } })
      .catch(() => {});
  }, [batches, pick]);

  const info = useMemo(() => {
    if (!course) return null;
    const contents = course.subjectContents || [];
    const subjects = course.bundledSubjects?.length ? course.bundledSubjects : contents.map((s) => s.subject);
    let lessons = 0, total = 0;
    contents.forEach((s) => (s.chapters || []).forEach((ch) => (ch.lessons || []).forEach((l) => { lessons++; total += secs(l.duration); })));
    const m = course.materials || {};
    const pdfs = ["notes", "books", "assignments", "samplePapers"].flatMap((k) => m[k] || []);
    return { contents, subjects, lessons, total, pdfs, tma: m.tma || [] };
  }, [course]);

  if (batches && !batches.length) return null;

  const active = subj || info?.subjects?.[0] || "";
  const chapters = info?.contents.find((s) => s.subject === active)?.chapters || [];
  const bySubj = (arr) => arr.filter((p) => !subjOf(p.title) || subjOf(p.title) === active);
  const tabs = info ? [
    ["videos", "Video lessons", info.lessons],
    ["pdf", "Study material", info.pdfs.length],
    ["tma", "TMA", info.tma.length],
  ].filter(([, , n]) => n > 0) : [];

  return (
    <aside className={x.inside}>
      <div className={x.insideHead}>
        <span className={x.kickerLight}>What you get after admission</span>
        <h2 className={x.h2}>{course ? course.title.replace(/\s+/g, " ").trim() : "Your Pro batch course"}</h2>
        {batches?.length > 1 && (
          <div className={x.switch} role="tablist">
            {batches.map((b, i) => (
              <button key={b._id} type="button" role="tab" aria-selected={pick === i} className={pick === i ? x.switchOn : ""} onClick={() => setPick(i)}>
                {/commerce/i.test(b.title) ? "Commerce" : /science/i.test(b.title) ? "Science" : `Batch ${i + 1}`}
              </button>
            ))}
          </div>
        )}
        <div className={x.stats}>
          <span><FiLayers /><b>{info ? info.subjects.length : "–"}</b> Subjects</span>
          <span><FiPlayCircle /><b>{info ? info.lessons : "–"}</b> Video lessons</span>
          <span><FiClock /><b>{info ? hours(info.total) : "–"}</b> Of classes</span>
          <span><FiFileText /><b>{info ? info.pdfs.length + info.tma.length : "–"}</b> PDFs</span>
        </div>
      </div>

      {!info ? (
        <div className={x.loading}><span /><span /><span /></div>
      ) : (
        <div className={x.body}>
          <div className={x.tabs}>
            {tabs.map(([k, l, n]) => (
              <button key={k} type="button" className={tab === k ? x.tabOn : ""} onClick={() => setTab(k)}>
                {l} <small>{n}</small>
              </button>
            ))}
          </div>
          {info.subjects.length > 1 && (
            <div className={x.pills}>
              {info.subjects.map((s) => (
                <button key={s} type="button" className={active === s ? x.pillOn : ""} onClick={() => { setSubj(s); setOpen(0); }}>{s}</button>
              ))}
            </div>
          )}

          <div className={x.list}>
            {tab === "videos" && (chapters.length ? chapters.map((ch, i) => {
              const ls = ch.lessons || [];
              const dur = ls.reduce((a, l) => a + secs(l.duration), 0);
              return (
                <div key={i} className={`${x.ch} ${open === i ? x.chOpen : ""}`}>
                  <button type="button" className={x.chHead} onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                    <span className={x.chNum}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={x.chTitle}>{ch.title}</span>
                    <span className={x.chMeta}>{ls.length} {ls.length === 1 ? "video" : "videos"}{dur ? ` · ${hours(dur)}` : ""}</span>
                    <FiChevronDown className={x.chev} />
                  </button>
                  {open === i && (
                    <ul className={x.lessons}>
                      {ls.map((l) => (
                        <li key={l._id || l.title}>
                          <FiPlayCircle className={x.lIcon} />
                          <span>{l.title}</span>
                          {l.duration && <small>{l.duration}</small>}
                          <FiLock className={x.lock} aria-label="Unlocks after admission" />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            }) : <p className={x.empty}>Videos for {active} are being added.</p>)}

            {(tab === "pdf" || tab === "tma") && (() => {
              const arr = bySubj(tab === "pdf" ? info.pdfs : info.tma);
              return arr.length ? (
                <ul className={x.files}>
                  {arr.map((p) => (
                    <li key={p._id || p.title}>
                      <span className={x.fIcon}>{tab === "tma" ? <FiClipboard /> : <FiFileText />}</span>
                      <span className={x.fName}>{nameOf(p.title)}</span>
                      <span className={x.fTag}>PDF</span>
                      <FiLock className={x.lock} aria-label="Unlocks after admission" />
                    </li>
                  ))}
                </ul>
              ) : <p className={x.empty}>{tab === "tma" ? "TMA" : "Study material"} for {active} is being added.</p>;
            })()}
          </div>
          <p className={x.unlock}><FiLock /> Everything unlocks in your account as soon as you pay.</p>
        </div>
      )}

      {inclusions.length > 0 && (
        <div className={x.incl}>
          <h3><FiBookOpen /> Also in your package</h3>
          <ul>
            {inclusions.map((t) => <li key={t}><FiCheck />{t}</li>)}
          </ul>
        </div>
      )}
    </aside>
  );
}

/* ── Under the form ────────────────────────────────────── */
export function FormTrust() {
  return (
    <div className={x.trust}>
      <span><FiLock /> Your details are safe with us</span>
      <span><FiPhoneCall /> Call from our team within 24 hours</span>
      <span><FiCreditCard /> No payment now</span>
    </div>
  );
}
