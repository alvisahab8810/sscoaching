import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import CourseReview from "@/models/CourseReview";
import Course from "@/models/CourseModel";
import { requireAdminApi } from "@/lib/requireAdminApi";
import { logActivity } from "@/lib/logActivity";
import { clearCourseRatings } from "@/lib/courseRatings";

/**
 * Course reviews (feature "reviews").
 *
 * GET                    every review, plus every course with its review count and average
 * POST { courses: [ids], name, city, rating, text, source, reviewDate, isPublished }
 *                        adds the same review to each chosen course
 */
export default async function handler(req, res) {
  const admin = requireAdminApi(req, "reviews");
  if (!admin) return res.status(403).json({ success: false, message: "Not allowed" });
  await dbConnect();

  if (req.method === "GET") {
    const [reviews, courses, totals] = await Promise.all([
      CourseReview.find({}).sort({ reviewDate: -1, createdAt: -1 }).lean(),
      Course.find({}).select("title batch courseType subject status price").sort({ batch: 1, title: 1 }).lean(),
      CourseReview.aggregate([
        {
          $group: {
            _id: "$course",
            count: { $sum: 1 },
            published: { $sum: { $cond: ["$isPublished", 1, 0] } },
            sum: { $sum: { $cond: ["$isPublished", "$rating", 0] } },
            last: { $max: "$createdAt" },
          },
        },
      ]),
    ]);
    const byId = Object.fromEntries(totals.map((t) => [String(t._id), t]));
    return res.status(200).json({
      success: true,
      reviews: reviews.map((r) => ({ ...r, _id: String(r._id), course: String(r.course) })),
      courses: courses.map((c) => {
        const t = byId[String(c._id)];
        return {
          _id: String(c._id),
          title: c.title || "",
          batch: c.batch || "",
          courseType: c.courseType || "",
          subject: c.subject || "",
          status: c.status || "",
          count: t?.count || 0,
          published: t?.published || 0,
          avg: t?.published ? Math.round((t.sum / t.published) * 10) / 10 : 0,
          lastAdded: t?.last || null,
        };
      }),
    });
  }

  if (req.method === "POST") {
    const r = cleanReview(req.body);
    if (r.error) return res.status(400).json({ success: false, message: r.error });
    const ids = [...new Set((Array.isArray(req.body.courses) ? req.body.courses : [req.body.course]).filter((id) => mongoose.isValidObjectId(id)))];
    if (!ids.length) return res.status(400).json({ success: false, message: "Choose at least one course" });
    const found = await Course.find({ _id: { $in: ids } }).select("title").lean();
    if (found.length !== ids.length) return res.status(400).json({ success: false, message: "A chosen course was not found" });

    const created = await CourseReview.insertMany(found.map((c) => ({ ...r.data, course: c._id })));
    clearCourseRatings();
    logActivity(req, {
      feature: "reviews",
      action: "create",
      entityType: "CourseReview",
      entityId: created[0]?._id,
      description: `Added a ${r.data.rating}-star review by ${r.data.name} to ${found.length === 1 ? found[0].title : `${found.length} courses`}`,
    });
    return res.status(201).json({ success: true, count: created.length });
  }

  return res.status(405).json({ success: false, message: "Method not allowed" });
}

/** Checks and tidies a review from the admin form. Returns { data } or { error }. */
export function cleanReview(b = {}, partial = false) {
  const data = {};
  if (!partial || b.name !== undefined) {
    data.name = String(b.name || "").trim().slice(0, 60);
    if (!data.name) return { error: "Enter the reviewer's name" };
  }
  if (!partial || b.rating !== undefined) {
    data.rating = Math.round(Number(b.rating));
    if (!(data.rating >= 1 && data.rating <= 5)) return { error: "Rating must be 1 to 5 stars" };
  }
  if (!partial || b.text !== undefined) data.text = String(b.text || "").trim().slice(0, 1500);
  if (!partial || b.city !== undefined) data.city = String(b.city || "").trim().slice(0, 60);
  if (!partial || b.source !== undefined) data.source = ["student", "parent", "google", "other"].includes(b.source) ? b.source : "student";
  if (!partial || b.reviewDate !== undefined) {
    const d = b.reviewDate ? new Date(b.reviewDate) : new Date();
    if (isNaN(d)) return { error: "Enter a valid date" };
    if (d > new Date(Date.now() + 86400000)) return { error: "The review date cannot be in the future" };
    data.reviewDate = d;
  }
  if (!partial || b.isPublished !== undefined) data.isPublished = b.isPublished !== false;
  return { data };
}
