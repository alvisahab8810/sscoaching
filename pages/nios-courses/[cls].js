// Public list of all NIOS online courses of one class (/nios-courses/10th, /nios-courses/12th).
// Opened from "View all" on the home page; no login needed to browse.
import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import Header from "@/components/header/Header";
import Offcanvas from "@/components/header/Offcanvas";
import BranchContactCanvas from "@/components/header/BranchContactCanvas";
import Footer from "@/components/footer/Footer";
import { CourseCard, SECTIONS, sortCourses, openCourse } from "@/components/home/HomeCourses";

const TABS = [
  ["all", "All courses", () => true],
  ["pro", "Pro batches", (c) => c.courseType === "bundle" && /\bpro\b/i.test(c.title || "")],
  ["bundle", "Bundles", (c) => c.courseType === "bundle"],
  ["subject", "Single subjects", (c) => c.courseType !== "bundle"],
];

export default function NiosCourses() {
  const router = useRouter();
  const section = SECTIONS.find((s) => s.slug === router.query.cls);
  const [courses, setCourses] = useState(null);
  const [tab, setTab] = useState("all");

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then((d) => setCourses(d.success ? d.courses || [] : []))
      .catch(() => setCourses([]));
  }, []);
  useEffect(() => setTab("all"), [router.query.cls]);
  useEffect(() => {
    if (router.isReady && !section) router.replace("/nios-courses/10th");
  }, [router.isReady, section, router]);

  const mine = section && courses ? sortCourses(courses.filter((c) => c.batch === section.batch)) : [];
  const shown = mine.filter(TABS.find((t) => t[0] === tab)[2]);
  const label = section ? section.prefix.replace(" NIOS", "") : "";

  return (
    <>
      <Head>
        <title>{`NIOS Class ${label} Online Courses | SS Coaching`}</title>
        <meta name="description" content={`All NIOS Class ${label} online courses from SS Coaching: Pro batches, bundles and single-subject courses with live classes, study material and doubt sessions.`} />
      </Head>
      <Header />
      <Offcanvas />
      <BranchContactCanvas />
      <main className="ncl-page">
        <div className="container">
          <div className="ncl-head">
            <div>
              <h1><span>{label} NIOS</span> Online Courses</h1>
              <p>Pro batches, bundles and single-subject courses. Sign in when you are ready to buy.</p>
            </div>
            <div className="ncl-switch">
              {SECTIONS.map((s) => (
                <Link key={s.slug} href={`/nios-courses/${s.slug}`} className={s.slug === router.query.cls ? "on" : ""}>Class {s.slug}</Link>
              ))}
            </div>
          </div>

          {courses === null ? (
            <div className="ncl-empty">Loading courses…</div>
          ) : (
            <>
              <div className="ncl-tabs">
                {TABS.map(([k, l, fn]) => {
                  const n = mine.filter(fn).length;
                  if (k !== "all" && !n) return null;
                  return (
                    <button key={k} type="button" className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
                      {l}<small>{n}</small>
                    </button>
                  );
                })}
              </div>
              {shown.length ? (
                <div className="ncl-grid">
                  {shown.map((c) => <CourseCard key={c._id} course={c} onClick={() => openCourse(router, c)} />)}
                </div>
              ) : (
                <div className="ncl-empty">No courses here yet.</div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

// Rendered per request: the site header reads the path, which a static dynamic page doesn't have yet
export async function getServerSideProps({ params }) {
  if (!SECTIONS.some((s) => s.slug === params.cls)) return { notFound: true };
  return { props: {} };
}
