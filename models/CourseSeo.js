import mongoose from "mongoose";

/**
 * SEO, structured data and page text of one course page
 * (/nios-online-courses/<class>/<slug>), edited from the dashboard
 * (Course Reviews > SEO & page). Every field is optional: an empty field
 * keeps what the page shows without it.
 *
 * content: { <landing page key>: value } replaces that key of the page
 *          (title, lead, chips, faqs, steps, plans, ...). A key that is not
 *          here keeps the text written in lib/courseLanding/content.js.
 */
const CourseSeoSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, unique: true },
  seo: {
    title:         { type: String, default: "", trim: true },
    description:   { type: String, default: "", trim: true },
    keywords:      { type: String, default: "", trim: true },
    index:         { type: Boolean, default: true },
    follow:        { type: Boolean, default: true },
    robotsExtra:   { type: String, default: "", trim: true },  // e.g. max-image-preview:large
    canonical:     { type: String, default: "", trim: true },
    ogTitle:       { type: String, default: "", trim: true },
    ogDescription: { type: String, default: "", trim: true },
    ogImage:       { type: String, default: "", trim: true },
  },
  // structured data options (named "structured": "schema" is a reserved name in mongoose)
  structured: {
    course:       { type: Boolean, default: true },
    faq:          { type: Boolean, default: true },
    video:        { type: Boolean, default: true },
    breadcrumb:   { type: Boolean, default: false },
    courseName:   { type: String, default: "", trim: true },
    courseDesc:   { type: String, default: "", trim: true },
    courseImage:  { type: String, default: "", trim: true },
    workload:     { type: String, default: "", trim: true },   // ISO 8601, e.g. PT2H
    videoName:    { type: String, default: "", trim: true },
    videoDesc:    { type: String, default: "", trim: true },
    custom:       { type: String, default: "" },              // extra JSON-LD (one object or a list)
  },
  content: { type: mongoose.Schema.Types.Mixed, default: {} },
  updatedBy: { type: String, default: "" },
}, { timestamps: true, minimize: false });

export default mongoose.models.CourseSeo || mongoose.model("CourseSeo", CourseSeoSchema);
