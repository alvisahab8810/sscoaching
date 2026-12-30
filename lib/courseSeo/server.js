// Course page data (/nios-online-courses/<class>/<slug>) with the SEO / schema / page text
// saved from the dashboard (models/CourseSeo). Used by the course page and by the
// dashboard editor (which needs the page as it is without the saved changes).
import dbConnect from "@/lib/dbConnect";
import Course from "@/models/CourseModel";
import CourseSeo from "@/models/CourseSeo";
import { courseUrl } from "@/lib/courseUrl";
import { landingFor, buildLanding } from "@/lib/courseLanding/content";

// Course fields the course page reads
export const COURSE_FIELDS = "title batch className description price isFree featureImage faqs courseType subject bundledSubjects";

// Landing page keys the editor offers (others stay as written in content.js)
export const CONTENT_KEYS = [
  "short", "classLabel", "chips", "title", "lead", "includes", "card", "forYou", "notFit", "plans", "steps",
  "demoTitle", "teachers", "reviewsTitle", "reviews", "storyVideos", "faqTitle", "faqs", "centreTitle", "centreText",
  "parents", "finalCta", "trust", "examLabel", "examDate", "validTill", "syllabusPdf", "subjectShort", "subjectOrder", "live", "breadcrumb",
];

/** seo + landing of a course, the same as the course page built them before (pages/nios-online-courses/[klass]/[slug].js) */
export async function coursePageProps(hit, list, want) {
  const img = String(hit.featureImage || "");
  const seo = {
    name: hit.title,
    description: String(hit.description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 500),
    url: want,
    price: hit.price || 0,
    isFree: !!hit.isFree,
    image: /^data:/i.test(img) ? "" : img,
    faqs: (hit.faqs || []).map((q) => ({ question: String(q.question || ""), answer: String(q.answer || "") })),
  };
  // Free demo: first lesson of the first chapter, else (bundle) the first playable subject demo -- same as CourseDetailPage
  try {
    const v = await Course.findById(hit._id).select("createdAt bundledSubjects chapters subjectContents").lean();
    const playable = (l) => !!(l && ((l.videoType === "youtube" && l.youtubeLink) || ((l.videoType === "custom" || l.videoType === "bunny") && l.videoUrl)));
    const subDemo = (sub) => { const l = v?.subjectContents?.find((sc) => sc.subject === sub)?.chapters?.[0]?.lessons?.[0]; return playable(l) ? l : null; };
    const d = v?.chapters?.[0]?.lessons?.[0] || (hit.courseType === "bundle" || v?.bundledSubjects?.length ? (v.bundledSubjects || []).map(subDemo).find(Boolean) : null);
    if (playable(d)) {
      seo.demo = { videoType: d.videoType, youtubeLink: d.youtubeLink || "", videoUrl: d.videoUrl || "", duration: d.duration || "" };
      seo.uploadDate = v.createdAt ? new Date(v.createdAt).toISOString() : null;
    }
  } catch (e) {
    console.error("course demo video:", e.message);
  }
  // Every course gets the new page: hand written text (LANDINGS) or text built from the course (buildLanding)
  let landing = null;
  try {
    const { loadLanding, planPricesFor } = await import("@/lib/courseLanding/server");
    let page = landingFor(want);
    landing = await loadLanding(hit, list, page || {});
    if (!page && landing) {
      page = buildLanding(hit, want, list.map((x) => ({ ...x, url: courseUrl(x) })), landing);
      if (page) landing.planPrices = await planPricesFor(page, list, hit.price);
    }
    if (landing && page) {
      landing.page = page;
      if (page.faqs?.length) seo.faqs = page.faqs.map((q) => ({ question: q.question, answer: q.answer }));
    } else landing = null;
  } catch (e) {
    landing = null;
    console.error("course landing:", e.message);
  }
  return { seo, landing };
}

/** The saved SEO doc of a course as plain JSON, or null */
export async function loadCourseSeo(courseId) {
  try {
    const d = await CourseSeo.findOne({ course: courseId }).lean();
    if (!d) return null;
    return JSON.parse(JSON.stringify({ seo: d.seo || {}, schema: d.structured || {}, content: d.content || {}, updatedAt: d.updatedAt || null }));
  } catch (e) {
    console.error("course seo:", e.message);
    return null;
  }
}

/** Puts the saved doc on seo (seo.meta, seo.schemaOpts) and landing.page (content keys) */
export function applyCourseSeo(seo, landing, doc) {
  if (!doc) return { seo, landing };
  const content = doc.content && typeof doc.content === "object" ? doc.content : {};
  if (landing?.page && Object.keys(content).length) {
    const page = { ...landing.page };
    for (const k of Object.keys(content)) if (CONTENT_KEYS.includes(k)) page[k] = content[k];
    landing.page = page;
    if (Array.isArray(page.faqs)) seo.faqs = page.faqs.map((q) => ({ question: String(q?.question || ""), answer: String(q?.answer || "") })).filter((q) => q.question && q.answer);
  }
  const s = doc.seo || {};
  seo.meta = {
    title: s.title || "",
    description: s.description || "",
    keywords: s.keywords || "",
    robots: robotsOf(s),
    canonical: s.canonical || "",
    ogTitle: s.ogTitle || "",
    ogDescription: s.ogDescription || "",
    ogImage: s.ogImage || "",
  };
  const sc = doc.schema || {};
  let custom = [];
  if (sc.custom && String(sc.custom).trim()) {
    try {
      const j = JSON.parse(sc.custom);
      custom = (Array.isArray(j) ? j : [j]).filter((x) => x && typeof x === "object");
    } catch {
      custom = [];
    }
  }
  seo.schemaOpts = {
    course: sc.course !== false,
    faq: sc.faq !== false,
    video: sc.video !== false,
    breadcrumb: !!sc.breadcrumb,
    courseName: sc.courseName || "",
    courseDesc: sc.courseDesc || "",
    courseImage: sc.courseImage || "",
    workload: sc.workload || "",
    videoName: sc.videoName || "",
    videoDesc: sc.videoDesc || "",
    custom,
  };
  return { seo, landing };
}

export function robotsOf(s = {}) {
  const parts = [s.index === false ? "noindex" : "index", s.follow === false ? "nofollow" : "follow"];
  String(s.robotsExtra || "").split(",").map((x) => x.trim()).filter(Boolean).forEach((x) => parts.push(x));
  return parts.join(", ");
}

/** The published course with this id, its URL and the course list the page needs */
export async function findCourseForPage(courseId) {
  await dbConnect();
  const list = await Course.find({ status: "published" }).select(COURSE_FIELDS).lean();
  const hit = list.find((c) => String(c._id) === String(courseId));
  if (!hit) return null;
  return { hit, list, want: courseUrl(hit) };
}
