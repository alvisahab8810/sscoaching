// /nios-online-courses/<class>/<slug>
//   class10th/complete-package, class12th/complete-package -> admission start page
//   (steps, course content, basic details form; lib/onlineAdmission/startUrl.js)
//   class10th/yash-pro-batch etc.                           -> public course detail
//   (slug from the course title, lib/courseUrl.js; the course id works too)
import StartAdmission from "../../nios-online-admission/start/[cls]";
import PublicCourse from "@/components/PublicCourse";
import { clsFromKlass, START_SLUGS } from "@/lib/onlineAdmission/startUrl";
import { courseUrl, courseClassSeg } from "@/lib/courseUrl";
import dbConnect from "@/lib/dbConnect";
import Course from "@/models/CourseModel";
import Head from "next/head";
import { jsonLd } from "@/components/JsonLd";
import { courseSchema, faqSchema, courseDemoVideoSchema } from "@/lib/siteSchema";
import { courseSchemas } from "@/lib/courseSeo/schemas";
import { PACKAGES } from "@/lib/onlineAdmission/config";
import { landingFor, buildLanding } from "@/lib/courseLanding/content";

// export default function NiosOnlineCourse({ mode, courseId }) {
//   if (mode === "start") return <StartAdmission />;
//   return <PublicCourse courseId={courseId} />;
// }
// seo = name, description, price, image of this course / package, for the Course schema
// export default function NiosOnlineCourse({ mode, courseId, seo = null }) {
// landing = data of the new course page (lib/courseLanding), only for the courses listed there
export default function NiosOnlineCourse({ mode, courseId, seo = null, landing = null }) {
  // const schema = seo ? <Head>{jsonLd(courseSchema(seo), "course")}</Head> : null;
  // Course + the course FAQs shown on the page (same list, same order)
  // const schema = seo ? <Head>{jsonLd([courseSchema(seo), faqSchema(seo.faqs)], "course")}</Head> : null;
  // Course + its FAQs + the free demo video (VideoObject)
  // const schema = seo ? <Head>{jsonLd([courseSchema(seo), faqSchema(seo.faqs), courseDemoVideoSchema(seo.demo, seo)], "course")}</Head> : null;
  // Schema switches and texts saved from the dashboard (seo.schemaOpts); without them all three show as before
  const schema = seo ? <Head>{jsonLd(courseSchemas(seo), "course")}</Head> : null;
  if (mode === "start") return <>{schema}<StartAdmission /></>;
  // return <>{schema}<PublicCourse courseId={courseId} seo={seo} /></>;
  return <>{schema}<PublicCourse courseId={courseId} seo={seo} landing={landing} /></>;
}

export async function getServerSideProps({ params }) {
  const klass = String(params?.klass || "");
  const slug = String(params?.slug || "").toLowerCase();
  const cls = clsFromKlass(klass);
  if (!cls) return { notFound: true };
  // if (slug === START_SLUGS[cls].slug) return { props: { mode: "start" } };
  if (slug === START_SLUGS[cls].slug) {
    const pkg = PACKAGES[cls];
    let price = pkg.price;
    try {
      // live price from the admin settings, same as /api/online-admission/config
      const { getSettings } = await import("@/lib/onlineAdmission/server");
      const st = await getSettings();
      if (+st[`price_${cls}`]) price = +st[`price_${cls}`];
    } catch (e) {
      console.error("nios-online-courses price:", e.message);
    }
    const seo = {
      name: `NIOS ${pkg.label} Complete Package (${pkg.course})`,
      description: `NIOS ${pkg.label} online admission with exam fee, TMA and practical support, live and recorded classes, study material and doubt sessions by SS Coaching, Lucknow.`,
      url: `/nios-online-courses/${klass}/${slug}`,
      price,
    };
    return { props: { mode: "start", seo } };
  }

  try {
    await dbConnect();
    // const list = await Course.find({ status: "published" }).select("title batch className").lean();
    // const list = await Course.find({ status: "published" }).select("title batch className description price isFree featureImage").lean();
    // const list = await Course.find({ status: "published" }).select("title batch className description price isFree featureImage faqs").lean();
    const list = await Course.find({ status: "published" }).select("title batch className description price isFree featureImage faqs courseType subject bundledSubjects").lean();
    const here = list.filter((c) => courseClassSeg(c) === klass);
    const want = `/nios-online-courses/${klass}/${slug}`;
    const hit = here.find((c) => courseUrl(c) === want);
    // if (hit) return { props: { mode: "course", courseId: String(hit._id) } };
    if (hit) {
      // const img = String(hit.featureImage || "");
      // const seo = {
        // name: hit.title,
        // description: String(hit.description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 500),
        // url: want,
        // price: hit.price || 0,
        // isFree: !!hit.isFree,
        // image: /^data:/i.test(img) ? "" : img,
        // faqs: (hit.faqs || []).map((q) => ({ question: String(q.question || ""), answer: String(q.answer || "") })),
      // };
      // // Free demo: first lesson of the first chapter, else (bundle) the first playable subject demo -- same as CourseDetailPage
      // try {
        // const v = await Course.findById(hit._id).select("createdAt bundledSubjects chapters subjectContents").lean();
        // const playable = (l) => !!(l && ((l.videoType === "youtube" && l.youtubeLink) || ((l.videoType === "custom" || l.videoType === "bunny") && l.videoUrl)));
        // const subDemo = (sub) => { const l = v?.subjectContents?.find((sc) => sc.subject === sub)?.chapters?.[0]?.lessons?.[0]; return playable(l) ? l : null; };
        // const d = v?.chapters?.[0]?.lessons?.[0] || (hit.courseType === "bundle" || v?.bundledSubjects?.length ? (v.bundledSubjects || []).map(subDemo).find(Boolean) : null);
        // if (playable(d)) {
          // seo.demo = { videoType: d.videoType, youtubeLink: d.youtubeLink || "", videoUrl: d.videoUrl || "", duration: d.duration || "" };
          // seo.uploadDate = v.createdAt ? new Date(v.createdAt).toISOString() : null;
        // }
      // } catch (e) {
        // console.error("course demo video:", e.message);
      // }
      // // New landing page: its data, and the FAQ schema from the FAQs shown on it
      // // const page = landingFor(want);
      // // let landing = null;
      // // if (page) { ... landing = await loadLanding(hit, list, page); ... }
      // // Every course gets the new page: hand written text (LANDINGS) or text built from the course (buildLanding)
      // let landing = null;
      // try {
        // const { loadLanding, planPricesFor } = await import("@/lib/courseLanding/server");
        // let page = landingFor(want);
        // landing = await loadLanding(hit, list, page || {});
        // if (!page && landing) {
          // page = buildLanding(hit, want, list.map((x) => ({ ...x, url: courseUrl(x) })), landing);
          // if (page) landing.planPrices = await planPricesFor(page, list, hit.price);
        // }
        // if (landing && page) {
          // landing.page = page;
          // if (page.faqs?.length) seo.faqs = page.faqs.map((q) => ({ question: q.question, answer: q.answer }));
        // } else landing = null;
      // } catch (e) {
        // landing = null;
        // console.error("course landing:", e.message);
      // }
      // // return { props: { mode: "course", courseId: String(hit._id), seo } };
      // return { props: { mode: "course", courseId: String(hit._id), seo, landing } };
      // Same page data as before, now built in lib/courseSeo/server.js, plus the SEO, schema and page
      // text saved from the dashboard (Course Reviews > SEO & page)
      const { coursePageProps, loadCourseSeo, applyCourseSeo } = await import("@/lib/courseSeo/server");
      const built = await coursePageProps(hit, list, want);
      const { seo, landing } = applyCourseSeo(built.seo, built.landing, await loadCourseSeo(hit._id));
      return { props: { mode: "course", courseId: String(hit._id), seo, landing } };
    }
    // The course id as slug: send it to its readable URL
    const byId = list.find((c) => String(c._id) === slug);
    if (byId) {
      const url = courseUrl(byId);
      if (url !== want) return { redirect: { destination: url, permanent: true } };
    }
  } catch (e) {
    console.error("nios-online-courses:", e.message);
  }
  return { notFound: true };
}
