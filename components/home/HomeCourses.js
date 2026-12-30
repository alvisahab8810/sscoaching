import React, { useEffect, useRef, useState } from "react";
import { courseUrl } from "@/lib/courseUrl";
import { useRouter } from "next/router";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const ICON_BASE = "/assets/images/courses/icons";

const FEATURES = [
  { icon: "live-classes.svg", line1: "Live", line2: "Classes" },
  { icon: "study-materials.svg", line1: "Study", line2: "Materials" },
  { icon: "doubt-clearing-sessions.svg", line1: "Doubt Clearing", line2: "Sessions" },
  { icon: "solved-tmas.svg", line1: "Solved", line2: "TMA's" },
  { icon: "question-bank.svg", line1: "Get Question", line2: "Bank" },
  { icon: "study-tracker.svg", line1: "Study", line2: "Tracker" },
  { icon: "experienced-teachers.svg", line1: "Experienced", line2: "Teachers" },
];

// Shown on every card. There is no rating field on the Course model, so this
// mirrors the aggregate Google rating used elsewhere on the site.
// const RATING = { score: "4.7", count: "101K" };
// Now the real rating: average and count of the reviews added in the dashboard
// (Course Reviews), sent as course.rating = { avg, count }. No reviews = no rating shown.
const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}K` : String(n));

// slug: the public "View all" page, /nios-courses/<slug>
export const SECTIONS = [
  { batch: "Class 10", prefix: "10th NIOS", suffix: "Online Courses", slug: "10th" },
  { batch: "Class 12", prefix: "12th NIOS", suffix: "Online Courses", slug: "12th" },
];

// const CARDS_PER_SECTION = 4; // all courses of the class now scroll in a carousel

// Pro batches first, then other bundles, then single-subject courses (newest first inside each)
const rank = (c) => (c.courseType === "bundle" ? (/\bpro\b/i.test(c.title || "") ? 0 : 1) : 2);
export const sortCourses = (list) => [...list].sort((a, b) => rank(a) - rank(b));

// Card click: the course detail. Signed-in students see it inside the dashboard;
// guests get the public detail page and are asked to sign in only on Buy Now.
// export const openCourse = (router) => {
//   const token = typeof window !== "undefined" && localStorage.getItem("studentToken");
//   router.push(token ? "/student/dashboard" : "/student/login");
// };
export const openCourse = (router, course) => {
  const token = typeof window !== "undefined" && localStorage.getItem("studentToken");
  if (!course?._id) return router.push(token ? "/student/dashboard" : "/student/login");
  // router.push(token ? `/student/dashboard?tab=courses&detailId=${course._id}` : `/nios-courses/course/${course._id}`);
  // Readable URL (/nios-online-courses/class10th/yash-pro-batch); signed in, it opens in the dashboard with that URL shown
  const pretty = courseUrl(course);
  if (token) router.push(`/student/dashboard?tab=courses&detailId=${course._id}`, pretty.startsWith("/nios-online-courses/") ? pretty : undefined);
  else router.push(pretty);
};

// Courses store the batch as "Class 10" / "Class 12"; the cards show it ordinal.
function formatBatch(batch) {
  return (batch || "").replace(/(\d+)\s*$/, "$1th");
}

export function CourseCard({ course, onClick }) {
  const isBundle = course.courseType === "bundle";
  const chapters = course.chapters?.length || 0;
  const topics =
    course.chapters?.reduce((a, c) => a + (c.lessons?.length || 0), 0) || 0;
  const subjects = (course.bundledSubjects || []).length;

  return (
    <div className="hc-card" onClick={() => onClick(course)}>
      <div className="hc-thumb">
        {/* a missing upload would otherwise render the alt text inside the card */}
        <img
          src={course.featureImage}
          alt={course.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.visibility = "hidden";
          }}
        />
      </div>

      <div className="hc-tags">
        {isBundle ? (
          <span className="hc-tag hc-tag--bundle">Bundle</span>
        ) : (
          <span className="hc-tag hc-tag--subject">
            {course.subject || "Course"}
          </span>
        )}
        <span className="hc-tag hc-tag--class">{formatBatch(course.batch)}</span>
      </div>

      <h3 className="hc-title">{course.title.trim()}</h3>

      <div className="hc-meta">
        {/* <span className="hc-meta-item hc-meta-item--rating">
          <span className="hc-star">&#9733;</span>
          {RATING.score} ({RATING.count})
        </span> */}
        {course.rating?.count > 0 ? (
          <span className="hc-meta-item hc-meta-item--rating" title={`${course.rating.count} review${course.rating.count === 1 ? "" : "s"}`}>
            <span className="hc-star">&#9733;</span>
            {Number(course.rating.avg).toFixed(1)} ({compact(course.rating.count)})
          </span>
        ) : (
          <span />
        )}

        <span className="hc-meta-right">
          {isBundle ? (
            <span className="hc-meta-item">{subjects} Subjects</span>
          ) : (
            <>
              <span className="hc-meta-item">
                <img src={`${ICON_BASE}/chapter.svg`} alt="" aria-hidden="true" />
                {chapters} Chapters
              </span>
              <span className="hc-meta-item">
                <img src={`${ICON_BASE}/topic.svg`} alt="" aria-hidden="true" />
                {topics} Topics
              </span>
            </>
          )}
        </span>
      </div>

      <button type="button" className="hc-buy">
        BUY NOW
      </button>
    </div>
  );
}

/** Horizontal strip of cards with previous / next buttons (buttons hide when everything fits). */
function Carousel({ children }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [children]);
  const go = (dir) => track.current?.scrollBy({ left: dir * track.current.clientWidth, behavior: "smooth" });
  return (
    <div className="hc-carousel">
      <div className="hc-track" ref={track} onScroll={update}>{children}</div>
      {!edge.start && <button type="button" className="hc-arrow hc-arrow--prev" aria-label="Previous courses" onClick={() => go(-1)}><FiChevronLeft size={20} strokeWidth={2.5} /></button>}
      {!edge.end && <button type="button" className="hc-arrow hc-arrow--next" aria-label="More courses" onClick={() => go(1)}><FiChevronRight size={20} strokeWidth={2.5} /></button>}
    </div>
  );
}

// export default function HomeCourses() {
//   const router = useRouter();
//   const [courses, setCourses] = useState([]);
//   const [loading, setLoading] = useState(true);
// initialCourses: home page ke getStaticProps se (server render)
export default function HomeCourses({ initialCourses = [] }) {
  const router = useRouter();
  const [courses, setCourses] = useState(initialCourses);
  const [loading, setLoading] = useState(!initialCourses.length);

  useEffect(() => {
    if (initialCourses.length) return;
    fetch("/api/courses")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setCourses(d.courses || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleClick = (course) => openCourse(router, course);

  if (loading || !courses.length) return null;

  return (
    <section className="hc-section">
      <div className="container">
        {SECTIONS.map((section) => {
          const list = sortCourses(courses.filter((c) => c.batch === section.batch));

          if (!list.length) return null;

          return (
            <div className="hc-block" key={section.batch}>
              <div className="hc-head">
                <h2 className="hc-head-title">
                  <span>{section.prefix}</span> {section.suffix}
                </h2>
                <a href={`/nios-courses/${section.slug}`} className="hc-view-all">
                  View all 
                </a>
              </div>

              <div className="hc-panel">
                <Carousel>
                  {list.map((course) => (
                    <CourseCard
                      key={course._id}
                      course={course}
                      onClick={handleClick}
                    />
                  ))}
                </Carousel>

                {/* On phones the "View all" link sits inside the panel, under the cards */}
                <a href={`/nios-courses/${section.slug}`} className="hc-view-all hc-view-all--mobile">
                  View all 
                </a>

                <div className="hc-features">
                  {FEATURES.map((f) => (
                    <div className="hc-feature" key={f.icon}>
                      <img src={`${ICON_BASE}/${f.icon}`} alt="" aria-hidden="true" />
                      <span>
                        {f.line1}
                        <br />
                        {f.line2}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </section>
  );
}
