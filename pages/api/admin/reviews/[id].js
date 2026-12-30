import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import CourseReview from "@/models/CourseReview";
import Course from "@/models/CourseModel";
import { requireAdminApi } from "@/lib/requireAdminApi";
import { logActivity } from "@/lib/logActivity";
import { clearCourseRatings } from "@/lib/courseRatings";
import { cleanReview } from "./index";

/**
 * One course review (feature "reviews").
 *
 * PUT    { ...fields }   edit (any subset; course can be changed too)
 * DELETE                 remove
 */
export default async function handler(req, res) {
  const admin = requireAdminApi(req, "reviews");
  if (!admin) return res.status(403).json({ success: false, message: "Not allowed" });
  const { id } = req.query;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: "Invalid review" });
  await dbConnect();

  const review = await CourseReview.findById(id);
  if (!review) return res.status(404).json({ success: false, message: "Review not found" });

  if (req.method === "PUT") {
    const r = cleanReview(req.body, true);
    if (r.error) return res.status(400).json({ success: false, message: r.error });
    if (req.body.course !== undefined) {
      if (!mongoose.isValidObjectId(req.body.course) || !(await Course.exists({ _id: req.body.course }))) {
        return res.status(400).json({ success: false, message: "Course not found" });
      }
      r.data.course = req.body.course;
    }
    const before = review.toObject();
    Object.assign(review, r.data);
    await review.save();
    clearCourseRatings();
    logActivity(req, {
      feature: "reviews",
      action: "update",
      entityType: "CourseReview",
      entityId: review._id,
      description: `Edited the review by ${review.name}`,
      before: { rating: before.rating, isPublished: before.isPublished, text: before.text },
      after: { rating: review.rating, isPublished: review.isPublished, text: review.text },
    });
    return res.status(200).json({ success: true, review });
  }

  if (req.method === "DELETE") {
    await review.deleteOne();
    clearCourseRatings();
    logActivity(req, { feature: "reviews", action: "delete", entityType: "CourseReview", entityId: review._id, description: `Deleted the review by ${review.name}` });
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ success: false, message: "Method not allowed" });
}
