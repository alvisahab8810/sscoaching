// Public course detail (/nios-online-courses/<class>/<slug>, old /nios-courses/course/<id>), opened from the course cards
// for visitors who are not signed in. Same detail view as the student dashboard;
// sign-in is asked only on Buy Now / Enroll.
import { useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Header from "@/components/header/Header";
import Offcanvas from "@/components/header/Offcanvas";
import BranchContactCanvas from "@/components/header/BranchContactCanvas";
import Footer from "@/components/footer/Footer";
import { CourseDetailPage } from "@/pages/student/dashboard";
import CourseLanding from "@/components/courseLanding/CourseLanding";
import { landingFor } from "@/lib/courseLanding/content";

const SITE = "https://sscoaching.in";
const cut = (d) => (d.length > 160 ? d.slice(0, 157).replace(/\s+\S*$/, "") + "..." : d);
const abs = (u) => (!u ? "" : /^https?:\/\//i.test(u) ? u : SITE + (u.startsWith("/") ? "" : "/") + u);
function headTags(seo) {
  const m = seo?.meta || {};
  const title = m.title || (seo?.name ? `${seo.name} | NIOS Online Course | SS Coaching` : "NIOS Online Course | SS Coaching");
  const desc = m.description || (seo?.description ? cut(seo.description) : "");
  const url = abs(m.canonical || seo?.url || "");
  const img = abs(m.ogImage || seo?.image || "");
  return [
    <title key="t">{title}</title>,
    desc ? <meta key="d" name="description" content={desc} /> : null,
    m.keywords ? <meta key="k" name="keywords" content={m.keywords} /> : null,
    m.robots ? <meta key="r" name="robots" content={m.robots} /> : null,
    seo?.meta && url ? <link key="c" rel="canonical" href={url} /> : null,
    seo?.meta ? <meta key="ot" property="og:title" content={m.ogTitle || title} /> : null,
    seo?.meta && (m.ogDescription || desc) ? <meta key="od" property="og:description" content={m.ogDescription || desc} /> : null,
    seo?.meta && url ? <meta key="ou" property="og:url" content={url} /> : null,
    seo?.meta ? <meta key="oy" property="og:type" content="website" /> : null,
    seo?.meta && img ? <meta key="oi" property="og:image" content={img} /> : null,
    seo?.meta ? <meta key="tc" name="twitter:card" content={img ? "summary_large_image" : "summary"} /> : null,
  ];
}

// export default function PublicCourse({ courseId }) {
// export default function PublicCourse({ courseId, seo = null }) {
// landing: data of the new course page; when set, the page shows CourseLanding instead of the old detail view
export default function PublicCourse({ courseId, seo = null, landing = null }) {
  const router = useRouter();
  // const { id } = router.query;
  // courseId when opened from /nios-online-courses/<class>/<slug>
  const id = courseId || router.query.id;
  // const page = landing && seo?.url ? landingFor(seo.url) : null;
  const page = landing ? landing.page || (seo?.url ? landingFor(seo.url) : null) : null;

  // Already signed in: show it inside the dashboard, where Start Learning works
  // (not for the new landing page: signed-in students see it too, Join goes to checkout)
  useEffect(() => {
    if (page) return;
    if (id && localStorage.getItem("studentToken")) {
      // router.replace(`/student/dashboard?tab=courses&detailId=${id}`);
      // On the readable URL, keep it in the address bar
      router.replace(`/student/dashboard?tab=courses&detailId=${id}`, courseId ? router.asPath : undefined);
    }
  }, [id, router, page]);

  const back = () => (window.history.length > 1 ? router.back() : router.push("/"));

  return (
    <>
      <Head>
        {/* <title>NIOS Online Course | SS Coaching</title> */}
        {/* <title>{seo?.name ? `${seo.name} | NIOS Online Course | SS Coaching` : "NIOS Online Course | SS Coaching"}</title> */}
        {/* {seo?.description ? <meta name="description" content={seo.description.length > 160 ? seo.description.slice(0, 157).replace(/\s+\S*$/, "") + "..." : seo.description} /> : null} */}
        {/* Title, description, keywords, robots, canonical and share tags; the saved ones (dashboard, seo.meta) first */}
        {headTags(seo)}
      </Head>
      <Header />
      <Offcanvas />
      <BranchContactCanvas />
      {page ? (
        <main><CourseLanding page={page} data={landing} /></main>
      ) : (
      <main style={{ background: "#f6f7fb", padding: "24px 0 48px" }}>
        <div className="container">
          {id && (
            <CourseDetailPage
              courseId={id}
              onBack={back}
              onEnrolled={() => router.push(`/student/dashboard?tab=courses&detailId=${id}`)}
              onOpenPlayer={(cid) => router.push(`/student/dashboard?tab=courses&courseId=${cid}`)}
            />
          )}
        </div>
      </main>
      )}
      <Footer />
    </>
  );
}

