import mongoose from "mongoose";

/**
 * A review shown on a course (rating + text), added by an admin from the
 * dashboard (Course Reviews). Only published reviews count towards the
 * rating shown on the course cards.
 */
const CourseReviewSchema = new mongoose.Schema({
  course:      { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  name:        { type: String, required: true, trim: true },   // reviewer's name
  city:        { type: String, default: "", trim: true },
  rating:      { type: Number, required: true, min: 1, max: 5 },
  text:        { type: String, default: "", trim: true },
  source:      { type: String, enum: ["student", "parent", "google", "other"], default: "student" },
  reviewDate:  { type: Date, default: Date.now },             // when the review was given
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

CourseReviewSchema.index({ course: 1, isPublished: 1 });

export default mongoose.models.CourseReview || mongoose.model("CourseReview", CourseReviewSchema);
