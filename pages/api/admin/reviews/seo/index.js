import dbConnect from "@/lib/dbConnect";
import Course from "@/models/CourseModel";
import CourseSeo from "@/models/CourseSeo";
import { requireAdminApi } from "@/lib/requireAdminApi";
import { courseUrl } from "@/lib/courseUrl";

/**
 * GET  every published course with what is saved for its page
 * (SEO title / description, robots, schema switches, edited page sections). Feature "reviews".
 */
export default async function handler(req, res) {
  const admin = requireAdminApi(req, "reviews");
  if (!admin) return res.status(403).json({ success: false, message: "Not allowed" });
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }
  await dbConnect();
  const [courses, docs] = await Promise.all([
    Course.find({ status: "published" }).select("title batch className courseType subject bundledSubjects").sort({ batch: 1, title: 1 }).lean(),
    CourseSeo.find({}).lean(),
  ]);
  const byId = Object.fromEntries(docs.map((d) => [String(d.course), d]));
  return res.status(200).json({
    success: true,
    courses: courses.map((c) => {
      const d = byId[String(c._id)];
      const sc = d?.structured || {};
      return {
        _id: String(c._id),
        title: c.title || "",
        batch: c.batch || "",
        courseType: c.courseType || "",
        url: courseUrl(c),
        saved: !!d,
        seoTitle: d?.seo?.title || "",
        seoDescription: d?.seo?.description || "",
        keywords: d?.seo?.keywords || "",
        noindex: d?.seo?.index === false,
        nofollow: d?.seo?.follow === false,
        schemaOff: d ? ["course", "faq", "video"].filter((k) => sc[k] === false) : [],
        customSchema: !!(sc.custom && String(sc.custom).trim()),
        contentKeys: d?.content ? Object.keys(d.content) : [],
        updatedAt: d?.updatedAt || null,
      };
    }),
  });
}
