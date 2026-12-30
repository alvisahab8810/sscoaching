// Server side data for the course landing page (getServerSideProps only).
// Everything the page shows as a number comes from here, read from the live records.
import Course from "@/models/CourseModel";
import ClassSchedule from "@/models/ClassSchedule";
import CourseReview from "@/models/CourseReview";
import { courseUrl } from "@/lib/courseUrl";

const playable = (l) =>
  !!(l && ((l.videoType === "youtube" && l.youtubeLink) || ((l.videoType === "custom" || l.videoType === "bunny") && l.videoUrl)));

const count = (arr) => (Array.isArray(arr) ? arr.length : 0);

/**
 * @param hit   the published course (lean) of this URL
 * @param list  all published courses (title batch className price ...)
 * @param page  content of this course from lib/courseLanding/content.js
 */
export async function loadLanding(hit, list, page) {
  const c = await Course.findById(hit._id)
    .select("title price isFree featureImage batch className courseType subject bundledSubjects subjectContents chapters materials")
    .lean();
  if (!c) return null;

  // Subjects: chapters with lesson counts, and the free class (first lesson of the first chapter)
  const order = page.subjectOrder || c.bundledSubjects || [];
  const names = [...order.filter((s) => (c.bundledSubjects || []).includes(s)), ...(c.bundledSubjects || []).filter((s) => !order.includes(s))];
  // const subjects = names.map((name) => {
  //   const sc = (c.subjectContents || []).find((x) => x.subject === name);
  // Single-subject course: its own chapters, under its subject name
  const single = !names.length && (c.chapters || []).length;
  const subjects = (single ? [c.subject || c.title || ""] : names).map((name) => {
    const sc = single ? { chapters: c.chapters } : (c.subjectContents || []).find((x) => x.subject === name);
    const chapters = (sc?.chapters || []).map((ch) => ({ title: String(ch.title || ""), lessons: count(ch.lessons) }));
    const first = sc?.chapters?.[0];
    const l = first?.lessons?.[0];
    const demo = playable(l)
      ? {
          title: String(l.title || ""),
          chapter: String(first.title || ""),
          duration: String(l.duration || ""),
          videoType: l.videoType,
          videoUrl: l.videoUrl || "",
          youtubeLink: l.youtubeLink || "",
        }
      : null;
    return { name, chapters, lessons: chapters.reduce((a, ch) => a + ch.lessons, 0), demo };
  });

  const m = c.materials || {};
  const totals = {
    lessons: subjects.reduce((a, s) => a + s.lessons, 0),
    pdfs: count(m.books) + count(m.assignments) + count(m.notes),
    questionBanks: count(m.samplePapers),
    tma: count(m.tma),
  };

  // Plan prices for the compare table (planPricesFor below)
  const planPrices = await planPricesFor(page, list, c.price);

  // Weekly live class timetable (class slots only) for the "next live class" tile
  let schedule = null;
  try {
    const s = await ClassSchedule.findOne({ course: c._id, active: true }).select("days slots").lean();
    if (s) {
      schedule = {
        days: s.days || [],
        slots: (s.slots || [])
          .filter((x) => (x.type || "class") === "class")
          .map((x) => ({ start: x.start, end: x.end, subject: x.subject || "", type: "class", days: x.days || [] })),
      };
    }
  } catch (e) {
    console.error("landing schedule:", e.message);
  }

  // What checkout needs in its cart (same fields as the old detail page sends)
  const course = {
    _id: String(c._id),
    title: c.title || "",
    price: c.price || 0,
    isFree: !!c.isFree,
    featureImage: /^data:/i.test(String(c.featureImage || "")) ? "" : c.featureImage || "",
    batch: c.batch || c.className || "",
    courseType: c.courseType || "",
    subject: c.subject || "",
    bundledSubjects: c.bundledSubjects || [],
  };

  // return { course, subjects, totals, planPrices, schedule };
  const tmaTitles = (m.tma || []).map((x) => String(x.title || "")).filter(Boolean);
  // return { course, subjects, totals, planPrices, schedule, tmaTitles };
  const courseReviews = await reviewsFor(c._id);
  return { course, subjects, totals, planPrices, schedule, tmaTitles, courseReviews };
}

// Published reviews an admin added to this course (Dashboard > Course Reviews), newest first.
// The page shows these in place of the Google reviews when there are any.
const SOURCE_LABEL = { student: "Student", parent: "Parent", google: "Google", other: "" };
async function reviewsFor(courseId) {
  try {
    const all = await CourseReview.find({ course: courseId, isPublished: true })
      .sort({ reviewDate: -1, createdAt: -1 })
      .select("name city rating text source reviewDate")
      .lean();
    if (!all.length) return null;
    const avg = Math.round((all.reduce((a, r) => a + (r.rating || 0), 0) / all.length) * 10) / 10;
    const list = all
      .filter((r) => r.text)
      .slice(0, 60)
      .map((r) => ({
        name: String(r.name || ""),
        stars: Math.min(5, Math.max(1, Math.round(r.rating || 5))),
        text: String(r.text || ""),
        // date as text here, so server and browser render the same thing
        meta: [r.city, SOURCE_LABEL[r.source] ?? "", r.reviewDate ? new Date(r.reviewDate).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : ""].filter(Boolean).join(" · "),
        id: String(r._id),
      }));
    return { avg, count: all.length, list };
  } catch (e) {
    console.error("landing reviews:", e.message);
    return null;
  }
}

// Plan prices for the compare table: other courses by URL, the admission package from settings
export async function planPricesFor(page, list, price) {
  const planPrices = { self: price || 0 };
  for (const col of page.plans?.columns || []) {
    if (col.key === "self") continue;
    if (col.packageClass) {
      try {
        const { PACKAGES } = await import("@/lib/onlineAdmission/config");
        const { getSettings } = await import("@/lib/onlineAdmission/server");
        const st = await getSettings();
        planPrices[col.key] = +st[`price_${col.packageClass}`] || PACKAGES[col.packageClass]?.price || 0;
      } catch (e) {
        console.error("landing package price:", e.message);
      }
    } else if (col.url) {
      const other = list.find((x) => courseUrl(x) === col.url);
      if (other) planPrices[col.key] = other.price || 0;
    }
  }
  return planPrices;
}
