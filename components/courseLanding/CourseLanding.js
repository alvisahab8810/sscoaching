// New course landing page (desktop first). Used for the courses listed in lib/courseLanding/content.js;
// the data (price, lessons, chapters, free classes, next live class) comes from lib/courseLanding/server.js.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { BunnyPlayer } from "@/pages/student/dashboard";
import { SITE } from "@/lib/courseLanding/content";
import { istNow, nextClass, fmt12, dayName } from "@/lib/classSchedule";
import s from "./CourseLanding.module.css";

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// "Chapter 4 : SPECIAL PRODUCTS AND FACTORIZATION" -> { no: "4", name: "Special products and factorization" }
function chapterParts(title) {
  const t = String(title || "").replace(/\s+/g, " ").trim();
  const m = t.match(/^c\w*pter\s*(\d+)\s*[:.\-]?\s*(.*)$/i);
  let name = m ? m[2] : t;
  if (name && name === name.toUpperCase()) name = name.charAt(0) + name.slice(1).toLowerCase();
  name = name.replace(/\s+done$/i, ""); // editors' "… Done" marker in some chapter titles
  return { no: m ? m[1] : "", name: name.trim() };
}

// "25:02" -> "25 MIN"; "" when the duration is not mm:ss
function minutes(d) {
  // const m = String(d || "").trim().match(/^(\d+):(\d{2})$/);
  const m = String(d || "").trim().match(/^(\d+):(\d{2})\d?$/); // "27:361" typo in one lesson reads as 27:36
  return m ? `${Math.max(1, Math.round(+m[1] + +m[2] / 60))} MIN` : "";
}

const ytId = (url) => {
  const m = String(url || "").match(/(?:v=|youtu\.be\/|embed\/|live\/)([\w-]{6,})/);
  return m ? m[1] : null;
};

// Thumbnail of a free class: YouTube's own still, or the one Bunny keeps next to the stream
const demoThumb = (d) => {
  if (!d) return "";
  if (d.videoType === "youtube") { const id = ytId(d.youtubeLink); return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : ""; }
  if (d.videoType === "bunny" && /\/playlist\.m3u8/.test(d.videoUrl || "")) return d.videoUrl.replace(/playlist\.m3u8.*$/, "thumbnail.jpg");
  return "";
};

// const SUBJECT_TONES = ["lav", "sky", "sun", "mint"];
const SUBJECT_TONES = ["lav", "sky", "sun", "mint", "rose"];

const Check = () => (
  <svg className={s.check} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const Play = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>
);
const Star = () => (
  <svg className={s.star} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" /></svg>
);
const WhatsAppIcon = () => (
  <svg className={s.waIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.3A8.5 8.5 0 1 1 20.5 11.6z" />
  </svg>
);

// third value: shorter label on mobile
const NAV = [
  // ["for-you", "Is it for you"],
  ["for-you", "Is it for you", "For you"],
  ["plans", "Plans"],
  ["free-classes", "Free classes"],
  ["syllabus", "Syllabus"],
  ["teachers", "Teachers"],
  ["reviews", "Reviews"],
  ["faq", "FAQ"],
];

export default function CourseLanding({ page, data }) {
  const router = useRouter();
  const { course, subjects, totals, planPrices, schedule } = data;
  const short = page.short;
  const subjectsWithDemo = subjects.filter((x) => x.demo);
  const shortName = (n) => page.subjectShort?.[n] || n;

  /* ── video modal ── */
  const [video, setVideo] = useState(null); // demo lesson
  useEffect(() => {
    if (!video) return;
    const onKey = (e) => e.key === "Escape" && setVideo(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    // return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
    document.body.classList.add("cl-video-open"); // hides the chat and notice buttons over the player
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; document.body.classList.remove("cl-video-open"); };
  }, [video]);

  /* ── time based bits, after mount (IST timetable, months to exam) ── */
  const [nextLive, setNextLive] = useState("");
  const [monthsLeft, setMonthsLeft] = useState(null);
  useEffect(() => {
    if (schedule?.slots?.length) {
      const now = istNow();
      const n = nextClass(schedule, now);
      if (n) {
        const diff = Math.round((n.date.getTime() - now.date.getTime()) / 86400000);
        const day = diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : dayName(n.date.getUTCDay());
        setNextLive(`${day}, ${fmt12(n.slot.start)}`);
      }
    }
    if (page.examDate) {
      const days = (new Date(page.examDate).getTime() - Date.now()) / 86400000;
      setMonthsLeft(days > 0 ? Math.max(1, Math.round(days / 30.4)) : 0);
    }
  }, [schedule, page.examDate]);

  /* ── tabs: scroll spy ── */
  const [active, setActive] = useState(NAV[0][0]);
  useEffect(() => {
    const els = NAV.map(([id]) => document.getElementById(id)).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-120px 0px -60% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* ── syllabus ── */
  const syllabusSubjects = subjects.filter((x) => x.chapters.length);
  const [sylSub, setSylSub] = useState(syllabusSubjects[0]?.name || "");
  const [sylAll, setSylAll] = useState(false);
  const sylCur = syllabusSubjects.find((x) => x.name === sylSub) || syllabusSubjects[0];

  /* ── faq ── */
  const [openFaq, setOpenFaq] = useState(0);

  /* ── join: same cart + checkout as the old detail page ── */
  const join = () => {
    localStorage.setItem("ss_checkout_cart", JSON.stringify([course]));
    if (!localStorage.getItem("studentToken")) {
      router.push("/student/login?next=" + encodeURIComponent("/student/checkout"));
      return;
    }
    router.push("/student/checkout");
  };

  const wa = (text) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
  const askText = `Hi, I want to know about ${course.title.split(/\s[–—]\s/)[0].trim()} (NIOS ${page.classLabel}).`;
  const subjectsCount = course.bundledSubjects.length || subjects.length;
  const perSubject = subjectsCount ? Math.round(course.price / subjectsCount) : 0;

  // const stats = [
  //   { label: "Valid till", value: page.validTill },
  //   totals.lessons ? { label: "Video lessons", value: `${totals.lessons} + live` } : null,
  //   totals.pdfs || totals.questionBanks
  //     ? { label: "Study PDFs", value: `${totals.pdfs}${totals.questionBanks ? ` + ${totals.questionBanks} question banks` : ""}` }
  //     : null,
  //   nextLive ? { label: "Next live class", value: nextLive } : null,
  // ].filter(Boolean);
  // live: false = recorded / PDF course (no "+ live", no next live class tile)
  const live = page.live !== false;
  const stats = [
    { label: "Valid till", value: page.validTill },
    totals.lessons ? { label: "Video lessons", value: live ? `${totals.lessons} + live` : `${totals.lessons}` } : null,
    totals.pdfs
      ? { label: "Study PDFs", value: `${totals.pdfs}${totals.questionBanks ? ` + ${totals.questionBanks} question bank${totals.questionBanks === 1 ? "" : "s"}` : ""}` }
      : totals.questionBanks ? { label: "Question bank", value: totals.questionBanks === 1 ? "1 PDF" : `${totals.questionBanks} PDFs` } : null,
    totals.tma ? { label: "TMA solutions", value: `${totals.tma} subject${totals.tma === 1 ? "" : "s"}` } : null,
    live && nextLive ? { label: "Next live class", value: nextLive } : null,
  ].filter(Boolean);

  const priceOf = (key) => planPrices?.[key];
  const notFit = (page.notFit || []).map((p, i) => {
    if (typeof p === "string") {
      return <span key={i}>{p.replace(/\{price:(\w+)\}/g, (_, k) => (priceOf(k) ? inr(priceOf(k)) : ""))}</span>;
    }
    // const col = page.plans.columns.find((c) => c.key === p.link);
    if (p.href) return <Link key={i} href={p.href}>{p.text}</Link>;
    const col = page.plans?.columns?.find((c) => c.key === p.link);
    return col?.url ? <Link key={i} href={col.url}>{p.text}</Link> : <span key={i}>{p.text}</span>;
  });

  // Mobile plan cards: what a plan has ("Yes" rows, or "label: value") and what it lacks ("No" rows)
  const planHas = (ci) => (page.plans?.rows || []).filter((r) => r[ci + 1] && r[ci + 1] !== "No").map((r) => (r[ci + 1] === "Yes" ? r[0] : `${r[0]}: ${r[ci + 1]}`));
  const planLacks = (ci) => (page.plans?.rows || []).filter((r) => r[ci + 1] === "No").map((r) => `no ${r[0].charAt(0).toLowerCase()}${r[0].slice(1)}`);
  const joinShort = short.length <= 12 ? `Join ${short}` : "Join now"; // sticky bar button
  const media = subjectsWithDemo.length > 0 || !!course.featureImage;

  const teachers = (page.teachers || []).filter((t) => t.name);
  // const reviews = (page.reviews || []).filter((r) => r.text && r.name);
  // Reviews added from the dashboard win; the Google reviews stay as the fallback
  const own = data.courseReviews && data.courseReviews.count > 0 ? data.courseReviews : null;
  const reviews = own ? own.list : (page.reviews || []).filter((r) => r.text && r.name);
  const [allReviews, setAllReviews] = useState(false);
  const stories = (page.storyVideos || []).filter((v) => v.url);
  const nav = NAV.filter(([id]) =>
    id === "plans" ? page.plans?.columns?.length : id === "teachers" ? teachers.length : id === "free-classes" ? subjectsWithDemo.length : id === "syllabus" ? syllabusSubjects.length : true
  );

  return (
    <div className={s.page}>
      {/* ───────── HERO ───────── */}
      <section className={s.heroBand}>
        {/* mobile / tablet: the free class thumbnail on top (the price card becomes the sticky bar) */}
        {media && (
          <button
            type="button"
            className={s.mMedia}
            onClick={() => subjectsWithDemo[0] && setVideo(subjectsWithDemo[0].demo)}
            disabled={!subjectsWithDemo.length}
            style={course.featureImage ? { backgroundImage: `linear-gradient(rgba(36,33,140,.35), rgba(36,33,140,.35)), url("${course.featureImage}")` } : undefined}
          >
            {subjectsWithDemo.length > 0 && <span className={s.cardPlay}><Play className={s.cardPlayIcon} /> Watch a free class</span>}
          </button>
        )}
        <div className="container">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://sscoaching.in/" },
                { "@type": "ListItem", position: 2, name: page.breadcrumb.label, item: "https://sscoaching.in" + page.breadcrumb.href },
                { "@type": "ListItem", position: 3, name: course.title.split(/\s[–—]\s/)[0].trim() },
              ],
            }) }}
          />
          <nav className={s.crumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href={page.breadcrumb.href}>{page.breadcrumb.label}</Link>
            <span>/</span>
            <b>{course.title.split(/\s[–—]\s/)[0].trim()}</b>
          </nav>

          <div className={s.heroGrid}>
            <div className={s.heroMain}>
              <div className={s.chips}>
                {page.chips.map((c, i) => (
                  <span key={c} className={i === 0 ? s.chipMain : s.chip}>{c}</span>
                ))}
              </div>
              <h1 className={s.h1}>{page.title}</h1>
              <p className={s.lead}>{page.lead}</p>

              <div className={s.trust}>
                {SITE.googleRating && (
                  <a className={s.trustRating} href={SITE.googleReviewsUrl} target="_blank" rel="noreferrer">
                    <Star /> <b>{SITE.googleRating} Google rating{SITE.googleReviewCount ? ` · ${SITE.googleReviewCount} reviews` : ""}</b>
                  </a>
                )}
                {page.trust.map((t) => <span key={t}>{t}</span>)}
              </div>

              <div className={s.stats} style={{ gridTemplateColumns: `repeat(${stats.length}, 1fr)` }}>
                {stats.map((st) => (
                  <div key={st.label} className={s.stat}>
                    <small>{st.label}</small>
                    <b>{st.value}</b>
                  </div>
                ))}
              </div>

              <div className={s.includes}>
                <h2 className={s.h3}>What you get in {short}</h2>
                <ul>
                  {page.includes.map(([b, rest]) => (
                    <li key={b}><Check /><span><b>{b}</b>{rest && !rest.startsWith(",") ? " " : ""}{rest}</span></li>
                  ))}
                </ul>
              </div>

              {/* mobile / tablet: counsellor button and payment notes from the price card */}
              <div className={s.mInfo}>
                <a className={s.btnWa} href={wa(askText)} target="_blank" rel="noreferrer">
                  <WhatsAppIcon /> Ask a counsellor on WhatsApp
                </a>
                <ul className={s.cardNotes}>
                  {page.card.notes.map((n) => <li key={n}>{n}</li>)}
                </ul>
              </div>
            </div>

            {/* price card */}
            <aside className={s.cardCol}>
              <div className={s.card}>
                <button
                  type="button"
                  className={s.cardMedia}
                  onClick={() => subjectsWithDemo[0] && setVideo(subjectsWithDemo[0].demo)}
                  disabled={!subjectsWithDemo.length}
                  style={course.featureImage ? { backgroundImage: `linear-gradient(rgba(36,33,140,.35), rgba(36,33,140,.35)), url("${course.featureImage}")` } : undefined}
                >
                  {subjectsWithDemo.length > 0 && (
                    <span className={s.cardPlay}><Play className={s.cardPlayIcon} /> Watch a free class</span>
                  )}
                </button>
                <div className={s.cardBody}>
                  <div className={s.price}>{course.isFree ? "Free" : inr(course.price)}</div>
                  {!course.isFree && page.card.perSubjectNote && perSubject > 0 && (
                    <div className={s.priceSub}>one time · about {inr(perSubject)} per subject</div>
                  )}
                  <p className={s.cardSummary}>{page.card.summary}</p>
                  <button type="button" className={s.btnPrimary} onClick={join}>
                    Join {short} {course.isFree ? "for free" : `for ${inr(course.price)}`}
                  </button>
                  <a className={s.btnWa} href={wa(askText)} target="_blank" rel="noreferrer">
                    <WhatsAppIcon /> Ask a counsellor on WhatsApp
                  </a>
                  <ul className={s.cardNotes}>
                    {page.card.notes.map((n) => <li key={n}>{n}</li>)}
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ───────── SECTION TABS ───────── */}
      <div className={s.tabsBar}>
        <div className="container">
          <nav className={s.tabs}>
            {/* {nav.map(([id, label]) => (
              <a key={id} href={`#${id}`} className={active === id ? s.tabOn : s.tab}>{label}</a>
            ))} */}
            {nav.map(([id, label, mobile]) => (
              <a key={id} href={`#${id}`} className={active === id ? s.tabOn : s.tab}>
                {mobile ? <><span className={s.onlyWide}>{label}</span><span className={s.onlyNarrow}>{mobile}</span></> : label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="container">
        {/* ───────── IS IT FOR YOU ───────── */}
        <section id="for-you" className={s.section}>
          <h2 className={s.h2}>Is {short} right for you?</h2>
          <div className={s.forYou}>
            {page.forYou.map((f) => (
              <div key={f.title} className={s.box}>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
          {notFit.length > 0 && (
            <div className={s.notFit}><b>Not the right fit if</b><span>{notFit}</span></div>
          )}
        </section>

        {/* ───────── PLANS ───────── */}
        {page.plans?.columns?.length > 0 && (
        <section id="plans" className={s.section}>
          <h2 className={s.h2}>{page.plans.title}</h2>
          <div className={s.planWrap}>
            <table className={s.plans}>
              <thead>
                <tr>
                  <th className={s.planFirst}>What you get</th>
                  {page.plans.columns.map((col) => (
                    <th key={col.key} className={col.key === "self" ? s.planSelf : undefined}>
                      <div className={s.planName}>
                        {col.name}
                        {col.badge && <span className={s.badge}>{col.badge}</span>}
                      </div>
                      <div className={s.planPrice}>
                        {priceOf(col.key) ? `${inr(priceOf(col.key))} · ` : ""}{col.sub}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {page.plans.rows.map(([label, ...vals]) => (
                  <tr key={label}>
                    <td className={s.planFirst}>{label}</td>
                    {vals.map((v, i) => (
                      <td key={i} className={page.plans.columns[i]?.key === "self" ? s.planSelf : undefined}>{v}</td>
                    ))}
                  </tr>
                ))}
                <tr className={s.planCtaRow}>
                  <td className={s.planFirst} />
                  {page.plans.columns.map((col) => (
                    <td key={col.key} className={col.key === "self" ? s.planSelf : undefined}>
                      {col.key === "self" ? (
                        <button type="button" className={s.btnSmall} onClick={join}>{col.cta}</button>
                      ) : col.url ? (
                        <Link href={col.url} className={s.planLink}>{col.cta}</Link>
                      ) : null}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          {/* mobile: the table becomes cards, this course first and open */}
          <div className={s.planCards}>
            {[...page.plans.columns.map((col, ci) => ({ col, ci }))]
              .sort((a, b) => (a.col.key === "self" ? -1 : b.col.key === "self" ? 1 : 0))
              .map(({ col, ci }) =>
                col.key === "self" ? (
                  <div key={col.key} className={s.planCardSelf}>
                    <div className={s.planCardHead}>
                      <b>{col.name}</b>
                      {col.badge && <span className={s.badge}>{col.badge}</span>}
                    </div>
                    <div className={s.planCardPrice}>{course.isFree ? "Free" : inr(course.price)}</div>
                    <ul className={s.planCardList}>
                      {planHas(ci).map((x) => <li key={x}><Check /><span>{x}</span></li>)}
                    </ul>
                    <button type="button" className={s.btnPrimary} onClick={join}>{col.cta}</button>
                  </div>
                ) : col.url ? (
                  <Link key={col.key} href={col.url} className={s.planCard}>
                    <span>
                      <b>{col.name}{col.badge && <span className={s.badge}>{col.badge}</span>}</b>
                      <small>{[col.sub, ...planLacks(ci).slice(0, 2)].join(" · ")}</small>
                    </span>
                    {priceOf(col.key) ? <strong>{inr(priceOf(col.key))}</strong> : null}
                  </Link>
                ) : null
              )}
          </div>
        </section>
        )}

        {/* ───────── HOW IT WORKS ───────── */}
        {page.steps?.length > 0 && (
        <section className={s.section}>
          <h2 className={s.h2}>How it works after you join</h2>
          <ol className={s.steps}>
            {page.steps.map(([t, d], i) => (
              <li key={t} className={s.box}>
                <span className={s.stepNo}>{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </section>
        )}

        {/* ───────── FREE CLASSES ───────── */}
        {subjectsWithDemo.length > 0 && (
          <section id="free-classes" className={s.section}>
            <div className={s.headRow}>
              {/* <h2 className={s.h2}>Watch a free class in every subject</h2> */}
              <h2 className={s.h2}>{page.demoTitle || "Watch a free class in every subject"}</h2>
              <span className={s.muted}>No login needed</span>
            </div>
            <div className={s.demos} style={{ "--cols": Math.min(5, Math.max(subjectsWithDemo.length, 4)) /* one free class keeps the card size of 4 */ }}>
              {subjectsWithDemo.map((sub, i) => {
                const ch = chapterParts(sub.demo.chapter);
                const tone = SUBJECT_TONES[i % SUBJECT_TONES.length];
                const mins = minutes(sub.demo.duration);
                const thumb = demoThumb(sub.demo);
                return (
                  <button key={sub.name} type="button" className={s.demo} onClick={() => setVideo(sub.demo)}>
                    {/* <span className={`${s.demoThumb} ${s["tone_" + tone]}`}><Play className={s.demoPlay} /></span> */}
                    <span className={`${s.demoThumb} ${s["tone_" + tone]} ${thumb ? s.demoThumbImg : ""}`}>
                      {thumb && <img src={thumb} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                      <Play className={s.demoPlay} />
                    </span>
                    <span className={s.demoBody}>
                      <span className={`${s.demoMeta} ${s["ink_" + tone]}`}>
                        {shortName(sub.name).toUpperCase()}{mins ? ` · ${mins}` : ""}
                      </span>
                      <span className={s.demoTitle}>{ch.name || sub.demo.title}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ───────── SYLLABUS ───────── */}
        {sylCur && (
          <section id="syllabus" className={s.section}>
            <div className={s.headRow}>
              <h2 className={s.h2}>Full syllabus, chapter by chapter</h2>
              {page.syllabusPdf && (
                <a className={s.textLink} href={page.syllabusPdf} target="_blank" rel="noreferrer">Download syllabus and timetable (PDF)</a>
              )}
            </div>
            <div className={s.panel}>
              <div className={s.pills}>
                {syllabusSubjects.map((sub) => (
                  <button
                    key={sub.name}
                    type="button"
                    className={sub.name === sylCur.name ? s.pillOn : s.pill}
                    onClick={() => { setSylSub(sub.name); setSylAll(false); }}
                  >
                    {/* {shortName(sub.name)} · {sub.chapters.length} chapters */}
                    {shortName(sub.name)}<span className={s.pillDot}> · </span><span className={s.pillCount}>{sub.chapters.length}</span><span className={s.onlyWide}> chapters</span>
                  </button>
                ))}
              </div>
              <div className={s.chapters}>
                {(sylAll ? sylCur.chapters : sylCur.chapters.slice(0, 6)).map((ch, i) => {
                  const p = chapterParts(ch.title);
                  return (
                    <div key={i} className={s.chapter}>
                      <span>{p.no && <b>Ch {p.no}</b>} {p.name}</span>
                      <small>
                        {i === 0 && sylCur.demo ? "1 free · " : ""}
                        {ch.lessons} lecture{ch.lessons === 1 ? "" : "s"}
                      </small>
                    </div>
                  );
                })}
              </div>
              {sylCur.chapters.length > 6 && (
                <button type="button" className={s.textLinkBtn} onClick={() => setSylAll((v) => !v)}>
                  {sylAll ? "Show fewer chapters" : `Show all ${sylCur.chapters.length} ${shortName(sylCur.name)} chapters`}
                </button>
              )}
            </div>
          </section>
        )}

        {/* ───────── TEACHERS ───────── */}
        {teachers.length > 0 && (
          <section id="teachers" className={s.section}>
            <h2 className={s.h2}>Meet your teachers</h2>
            <div className={s.teachers}>
              {teachers.map((t, i) => (
                <div key={t.name} className={s.teacher}>
                  <div className={`${s.teacherPhoto} ${s["tone_" + SUBJECT_TONES[i % SUBJECT_TONES.length]]}`}>
                    {t.photo ? <img src={t.photo} alt={t.name} loading="lazy" /> : null}
                  </div>
                  <b>{t.name}</b>
                  <small>{t.role}</small>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ───────── REVIEWS ───────── */}
        <section id="reviews" className={s.section}>
          {/* <h2 className={s.h2}>What students and parents say</h2> */}
          {/* <h2 className={s.h2}>{page.reviewsTitle || "What students and parents say"}</h2> */}
          <h2 className={s.h2}>{own ? "What students and parents say" : page.reviewsTitle || "What students and parents say"}</h2>
          <div className={s.reviews}>
            {own ? (
            <div className={s.ratingBox}>
              <div className={s.ratingNo}>{own.avg.toFixed(1)}</div>
              <div className={s.stars} aria-label={`${own.avg} out of 5`}>{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ opacity: i < Math.round(own.avg) ? 1 : 0.25, display: "inline-flex" }}><Star /></span>)}</div>
              <small>From {own.count} review{own.count === 1 ? "" : "s"} of {short}</small>
              {SITE.googleRating && <a href={SITE.googleReviewsUrl} target="_blank" rel="noreferrer" className={s.textLink}>{SITE.googleRating} on Google · read reviews</a>}
            </div>
            ) : (
            <div className={s.ratingBox}>
              <div className={s.ratingNo}>{SITE.googleRating}</div>
              <div className={s.stars}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}</div>
              <small>Google rating{SITE.googleReviewCount ? ` from ${SITE.googleReviewCount} reviews` : ""}</small>
              <a href={SITE.googleReviewsUrl} target="_blank" rel="noreferrer" className={s.textLink}>Read all reviews on Google</a>
            </div>
            )}
            {/* {reviews.map((r) => (
              <div key={r.name + r.date} className={s.review}>
                <b>{r.name}</b>
                <small>{[r.source || "Google", r.date].filter(Boolean).join(" · ")}</small>
                <p title={r.text}>{r.text}</p>
              </div>
            ))} */}
            {/* {(allReviews ? reviews : reviews.slice(0, 7)).map((r) => (
              <div key={r.name + r.date} className={s.review}> */}
            <div className={s.reviewList}>
            {reviews.map((r, ri) => (
              <div key={r.id || r.name + r.date} className={`${s.review} ${!allReviews && ri >= 7 ? s.reviewMore : ""}`}>
                <div className={s.reviewHead}>
                  <span className={s.avatar} aria-hidden="true">{r.name.trim().charAt(0).toUpperCase()}</span>
                  <div>
                    <b>{r.name}</b>
                    {/* <small>{[r.source || "Google", r.date].filter(Boolean).join(" · ")}</small> */}
                    <small>{r.meta !== undefined ? r.meta : [r.source || "Google", r.date].filter(Boolean).join(" · ")}</small>
                  </div>
                </div>
                <div className={s.reviewStars} aria-label={(r.stars || 5) + " out of 5 stars"}>
                  {Array.from({ length: r.stars || 5 }).map((_, i) => <Star key={i} />)}
                </div>
                <p title={r.text}>{r.text}</p>
              </div>
            ))}
            </div>
          </div>
          {reviews.length > 7 && (
            <button type="button" className={`${s.textLinkBtn} ${s.onlyWide}`} onClick={() => setAllReviews((v) => !v)}>
              {/* {allReviews ? "Show fewer reviews" : `Show all ${reviews.length} reviews`} */}
              {allReviews ? "Show less" : "Show all"}
            </button>
          )}
          {stories.length > 0 && (
            <>
              <div className={s.stories}>
                {stories.map((v) => (
                  <video key={v.url} className={s.story} src={v.url} poster={v.poster || undefined} controls preload="none" title={v.title} />
                ))}
              </div>
              <p className={s.fine}>Stories shown with each student's written consent.</p>
            </>
          )}
        </section>

        {/* ───────── CENTRE + PARENTS ───────── */}
        <section className={`${s.section} ${s.centreRow}`}>
          <div className={s.centre}>
            <h2>{page.centreTitle}</h2>
            <p>{page.centreText}</p>
            <div className={s.branches}>
              {SITE.branches.map((b) => (
                <div key={b.name}><b>{b.name}</b><span>{b.address}</span></div>
              ))}
            </div>
          </div>
          <div className={s.parents}>
            <h2>{page.parents.title}</h2>
            <p>{page.parents.text}</p>
            <a
              className={s.btnOutline}
              href={wa(`Hi, please call me back about ${course.title.split(/\s[–—]\s/)[0].trim()} for my child (NIOS ${page.classLabel}).`)}
              target="_blank"
              rel="noreferrer"
            >
              Request a call back
            </a>
          </div>
        </section>

        {/* ───────── FAQ ───────── */}
        {page.faqs?.length > 0 && (
          <section id="faq" className={s.section}>
            <h2 className={s.h2}>{page.faqTitle}</h2>
            <div className={s.faqs}>
              {page.faqs.map((f, i) => (
                <div key={f.question} className={s.faq}>
                  <button type="button" className={s.faqQ} aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                    {f.question}
                    <svg className={openFaq === i ? s.faqArrOn : s.faqArr} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                  </button>
                  {/* answer stays in the HTML for search engines (FAQ schema uses the same text) */}
                  <div hidden={openFaq !== i} className={s.faqA}>{f.answer}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ───────── FINAL CTA ───────── */}
        <section className={s.final}>
          <div>
            <h2>
              {monthsLeft
                ? `Your ${page.examLabel} exam is about ${monthsLeft} month${monthsLeft === 1 ? "" : "s"} away`
                : `Get ready for your ${page.examLabel} exam`}
            </h2>
            <p>{page.finalCta}</p>
          </div>
          <div className={s.finalBtns}>
            <button type="button" className={s.btnWhite} onClick={join}>
              Join {short} {course.isFree ? "for free" : `for ${inr(course.price)}`}
            </button>
            <a className={s.btnGhost} href={`tel:${SITE.phone}`}>Talk to a counsellor</a>
          </div>
        </section>

        <p className={s.disclaimer}>{SITE.disclaimer}</p>
      </div>

      {/* ───────── STICKY BUY BAR (mobile / tablet) ───────── */}
      <div className={s.buyBar}>
        <div className={s.buyPrice}>
          <b>{course.isFree ? "Free" : inr(course.price)}</b>
          <small>till {page.validTill}</small>
        </div>
        <button type="button" className={s.buyBtn} onClick={join}>
          <span className={s.onlyWide}>{joinShort}</span>
          <span className={s.onlyNarrow}>Join now</span>
        </button>
      </div>
      {/* lift the chat and notice buttons above the bar */}
      <style jsx global>{`
        @media (max-width: 991px) {
          body { padding-bottom: calc(76px + env(safe-area-inset-bottom)); } /* site footer stays above the bar */
          .sw-launch { bottom: 92px !important; }
          .sw-tip { bottom: 104px !important; }
          .ann-bubble { bottom: 92px !important; }
        }
        @media (max-width: 767px) {
          .sw-tip { display: none !important; } /* the bubble text covered page content on phones */
        }
        body.cl-video-open .sw-launch, body.cl-video-open .sw-tip, body.cl-video-open .ann-bubble { display: none !important; }
      `}</style>

      {/* ───────── VIDEO MODAL ───────── */}
      {video && (
        <div className={s.modal} onClick={() => setVideo(null)} role="dialog" aria-modal="true">
          <div className={s.modalBox} onClick={(e) => e.stopPropagation()}>
            <button type="button" className={s.modalClose} onClick={() => setVideo(null)} aria-label="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <div className={s.modalVideo}>
              {video.videoType === "youtube" && ytId(video.youtubeLink) ? (
                <iframe
                  src={`https://www.youtube.com/embed/${ytId(video.youtubeLink)}?autoplay=1&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Free class"
                />
              ) : video.videoType === "bunny" ? (
                <BunnyPlayer src={video.videoUrl} />
              ) : (
                <video controls autoPlay src={video.videoUrl} />
              )}
            </div>
            <div className={s.modalTitle}>{chapterParts(video.chapter).name || video.title}</div>
          </div>
        </div>
      )}
    </div>
  );
}
