// Homepage: the two NIOS complete packages (12th and 10th) side by side, under
// the stats row. Prices and the included points come from the public admission
// config, the banner and free demos from the Pro batch that goes with the package.
import { useEffect, useState } from "react";
import { startUrl, clsFromKlass } from "@/lib/onlineAdmission/startUrl";
import { createPortal } from "react-dom";
import Link from "next/link";
import { FiArrowRight, FiX } from "react-icons/fi";
import { MdCheckCircle, MdOutlinePlayCircle } from "react-icons/md";
import s from "./HomeAdmission.module.css";

const PRODUCTS = [
  { id: "12", title: "12th Complete Package" },
  { id: "10", title: "10th Complete Package" },
];
// Shown until the config has loaded
const POINTS = [
  "Admission & Examination fee", "TMA support", "Practical support", "Live classes", "Recorded classes",
  "Study material in PDF", "Important question banks", "Previous question papers", "Doubt clearing sessions",
];
const BUNNY_LIBRARY = "687989";

const proBatch = (courses, cls) => {
  const list = courses.filter((c) => c.courseType === "bundle" && /pro batch/i.test(c.title || "")
    && String(c.batch || "").includes(cls));
  return list.find((c) => /science/i.test(c.title)) || list[0];
};

// Lesson -> address for the video frame
const embedOf = (l) => {
  if (!l) return "";
  const yt = (l.youtubeLink || "").match(/(?:v=|youtu\.be\/|embed\/|live\/)([\w-]{11})/)?.[1];
  if (yt) return `https://www.youtube.com/embed/${yt}?autoplay=1&rel=0`;
  const id = l.bunnyVideoId || (l.videoUrl || "").match(/\/([0-9a-f-]{36})\/playlist\.m3u8/i)?.[1];
  return id ? `https://iframe.mediadelivery.net/embed/${BUNNY_LIBRARY}/${id}?autoplay=true&responsive=true` : "";
};

/** The first lesson of every subject in the batch is its free demo. */
function DemoModal({ courseId, title, onClose }) {
  const [demos, setDemos] = useState(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    let alive = true;
    fetch(`/api/courses/${courseId}`)
      .then((r) => r.json())
      .then((d) => {
        const list = (d.course?.subjectContents || [])
          .map((x) => ({ subject: x.subject, src: embedOf(x.chapters?.[0]?.lessons?.[0]) }))
          .filter((x) => x.src);
        if (alive) setDemos(list);
      })
      .catch(() => alive && setDemos([]));
    return () => { alive = false; };
  }, [courseId]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className={s.overlay} onClick={onClose}>
      <div className={s.modal} role="dialog" aria-modal="true" aria-label={`${title} free demo`} onClick={(e) => e.stopPropagation()}>
        <div className={s.modalHead}>
          <div className={s.modalTitle}>{title}: Free Demo</div>
          <button type="button" className={s.close} aria-label="Close" onClick={onClose} autoFocus><FiX size={22} /></button>
        </div>
        <div className={s.video}>
          {demos?.length > 0 ? (
            <iframe
              key={demos[at].src}
              src={demos[at].src}
              title={`${demos[at].subject} demo class`}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <p>{demos ? "Demo could not be loaded. Please try again." : "Loading demo..."}</p>
          )}
        </div>
        {demos?.length > 1 && (
          <div className={s.subjects}>
            {demos.map((d, i) => (
              <button type="button" key={d.subject} aria-pressed={i === at} className={i === at ? s.subjectOn : s.subject} onClick={() => setAt(i)}>
                {d.subject}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

/**
 * The two package cards. Also used on /nios-online-admission.
 * onNotify: while admissions are not live, the arrow calls this with the class
 * instead of opening a page.
 */
// linkTo(id): where the card arrow goes (default: the start page)
export function PackageCards({ packages, points, live, onNotify, linkTo }) {
  const [courses, setCourses] = useState([]);
  const [demo, setDemo] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/courses")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d && setCourses(d.courses || []))
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <>
      <div className={s.grid}>
        {PRODUCTS.map(({ id, title }) => {
          const batch = proBatch(courses, id);
          const price = packages?.[id]?.price;
          return (
            <div key={id} className={s.cell}>
              <div className={s.card}>
                <div className={s.banner}>
                  {/* a missing upload would otherwise show the alt text on the banner */}
                  {batch?.featureImage && (
                    <img
                      src={batch.featureImage}
                      alt={batch.title.trim()}
                      loading="lazy"
                      onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
                    />
                  )}
                  {batch && (
                    <button type="button" className={s.demo} onClick={() => setDemo({ courseId: batch._id, title })}>
                      <MdOutlinePlayCircle aria-hidden="true" /> Watch Free Demo
                    </button>
                  )}
                </div>

                <h3 className={s.title}>{title}</h3>

                <ul className={s.points} style={{ "--rows": 1 + Math.ceil((points.length - 1) / 2) }}>
                  {points.map((t) => (
                    <li key={t}><MdCheckCircle aria-hidden="true" /><span>{t}</span></li>
                  ))}
                </ul>

                <div className={s.foot}>
                  <span className={s.price}>{price ? `${Number(price).toLocaleString("en-IN")}/-` : "\u00a0"}</span>
                  {/* Covers the whole card, so a click anywhere opens the admission */}
                  {!live && onNotify ? (
                    <button type="button" className={s.go} aria-label={`Notify me: ${title}`} onClick={() => onNotify(id)}>
                      <span><FiArrowRight aria-hidden="true" /></span>
                    </button>
                  ) : (
                    <Link
                      // href={live ? `/nios-online-admission/start/${id}` : "/nios-online-admission"}
                      href={linkTo ? linkTo(id) : live ? startUrl(id) : "/nios-online-admission"}
                      className={s.go}
                      aria-label={`Take admission: ${title}`}
                    >
                      <span><FiArrowRight aria-hidden="true" /></span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {demo && <DemoModal {...demo} onClose={() => setDemo(null)} />}
    </>
  );
}

export default function HomeAdmission() {
  const [cfg, setCfg] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/online-admission/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d && setCfg(d))
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <section className={s.section}>
      <div className="container">
        <PackageCards
          packages={cfg?.packages}
          points={cfg?.inclusions?.length ? cfg.inclusions.map((i) => i.title) : POINTS}
          live={cfg?.launch_mode === "live"}
          // Cards open the class start page directly (default of PackageCards)
          // linkTo={(id) => `/nios-online-admission?c=${id}`}
        />
      </div>
    </section>
  );
}
