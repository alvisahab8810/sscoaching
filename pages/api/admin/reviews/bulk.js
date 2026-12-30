import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import CourseReview from "@/models/CourseReview";
import { requireAdminApi } from "@/lib/requireAdminApi";
import { logActivity } from "@/lib/logActivity";
import { clearCourseRatings } from "@/lib/courseRatings";

/** POST { ids: [...], action: "publish" | "hide" | "delete" } */
export default async function handler(req, res) {
  const admin = requireAdminApi(req, "reviews");
  if (!admin) return res.status(403).json({ success: false, message: "Not allowed" });
  if (req.method !== "POST") return res.status(405).json({ success: false, message: "Method not allowed" });
  await dbConnect();

  const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).filter((id) => mongoose.isValidObjectId(id));
  const { action } = req.body || {};
  if (!ids.length) return res.status(400).json({ success: false, message: "Select at least one review" });
  if (!["publish", "hide", "delete"].includes(action)) return res.status(400).json({ success: false, message: "Unknown action" });

  const r =
    action === "delete"
      ? await CourseReview.deleteMany({ _id: { $in: ids } })
      : await CourseReview.updateMany({ _id: { $in: ids } }, { $set: { isPublished: action === "publish" } });
  const n = r.deletedCount ?? r.modifiedCount ?? 0;
  clearCourseRatings();
  logActivity(req, { feature: "reviews", action: action === "delete" ? "delete" : "update", entityType: "CourseReview", description: `${action === "delete" ? "Deleted" : action === "publish" ? "Published" : "Hid"} ${ids.length} reviews` });
  return res.status(200).json({ success: true, count: n });
}
