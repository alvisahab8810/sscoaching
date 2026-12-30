import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import CourseSeo from "@/models/CourseSeo";
import { requireAdminApi } from "@/lib/requireAdminApi";
import { logActivity } from "@/lib/logActivity";
import { coursePageProps, findCourseForPage, CONTENT_KEYS, robotsOf } from "@/lib/courseSeo/server";

/**
 * SEO, schema and page text of one course page (feature "reviews").
 *
 * GET     { course, url, defaults: { title, description, image, schema, page }, saved, contentKeys }
 *         defaults = the page as it is without anything saved here
 * PUT     { seo, schema, content }   saves (content: only the page keys that differ from the default)
 * DELETE  removes everything saved, the page goes back to its default text
 */
const SEO_KEYS = ["title", "description", "keywords", "robotsExtra", "canonical", "ogTitle", "ogDescription", "ogImage"];
const SCHEMA_TEXT = ["courseName", "courseDesc", "courseImage", "workload", "videoName", "videoDesc"];
const SCHEMA_BOOL = ["course", "faq", "video", "breadcrumb"];

const str = (v, max) => String(v ?? "").trim().slice(0, max);

function clean(body) {
  const b = body || {};
  const s = b.seo || {};
  const seo = {};
  for (const k of SEO_KEYS) seo[k] = str(s[k], k === "description" || k === "ogDescription" ? 600 : k === "keywords" ? 1000 : 500);
  seo.index = s.index !== false;
  seo.follow = s.follow !== false;
  const sc = b.schema || {};
  const schema = {};
  for (const k of SCHEMA_BOOL) schema[k] = k === "breadcrumb" ? !!sc[k] : sc[k] !== false;
  for (const k of SCHEMA_TEXT) schema[k] = str(sc[k], k.endsWith("Desc") ? 1000 : 500);
  schema.custom = String(sc.custom ?? "").trim();
  if (schema.custom) {
    let j;
    try {
      j = JSON.parse(schema.custom);
    } catch (e) {
      return { error: `Extra schema is not valid JSON: ${e.message}` };
    }
    const list = Array.isArray(j) ? j : [j];
    if (!list.length || list.some((x) => !x || typeof x !== "object" || Array.isArray(x))) return { error: "Extra schema must be one JSON object or a list of objects" };
    if (list.some((x) => !x["@type"])) return { error: "Every extra schema object needs an @type" };
    if (schema.custom.length > 50000) return { error: "Extra schema is too long" };
    schema.custom = JSON.stringify(j, null, 2);
  }
  if (seo.canonical && !/^(https?:\/\/|\/)/i.test(seo.canonical)) return { error: "Canonical URL must start with https:// or /" };
  const content = {};
  const c = b.content && typeof b.content === "object" && !Array.isArray(b.content) ? b.content : {};
  for (const k of Object.keys(c)) {
    if (!CONTENT_KEYS.includes(k)) continue;
    content[k] = JSON.parse(JSON.stringify(c[k] ?? null));
  }
  if (JSON.stringify(content).length > 400000) return { error: "Page text is too long" };
  return { seo, schema, content };
}

export default async function handler(req, res) {
  const admin = requireAdminApi(req, "reviews");
  if (!admin) return res.status(403).json({ success: false, message: "Not allowed" });
  const { id } = req.query;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: "Invalid course" });
  await dbConnect();

  if (req.method === "GET") {
    const found = await findCourseForPage(id);
    if (!found) return res.status(404).json({ success: false, message: "Course not found or not published" });
    const { hit, list, want } = found;
    const { seo, landing } = await coursePageProps(hit, list, want);
    const doc = await CourseSeo.findOne({ course: id }).lean();
    const description = seo.description.length > 160 ? seo.description.slice(0, 157).replace(/\s+\S*$/, "") + "..." : seo.description;
    return res.status(200).json({
      success: true,
      course: { _id: String(hit._id), title: hit.title || "", batch: hit.batch || "" },
      url: want,
      contentKeys: CONTENT_KEYS,
      defaults: {
        title: `${seo.name} | NIOS Online Course | SS Coaching`,
        description,
        image: seo.image || "",
        seo: { name: seo.name, description: seo.description, url: seo.url, price: seo.price, isFree: seo.isFree, image: seo.image, demo: seo.demo || null, uploadDate: seo.uploadDate || null, faqs: seo.faqs || [] },
        page: landing?.page || null,
      },
      saved: doc ? JSON.parse(JSON.stringify({ seo: doc.seo || {}, schema: doc.structured || {}, content: doc.content || {}, updatedAt: doc.updatedAt, updatedBy: doc.updatedBy || "" })) : null,
    });
  }

  if (req.method === "PUT") {
    const r = clean(req.body);
    if (r.error) return res.status(400).json({ success: false, message: r.error });
    const before = await CourseSeo.findOne({ course: id }).lean();
    await CourseSeo.updateOne(
      { course: id },
      { $set: { seo: r.seo, structured: r.schema, content: r.content, updatedBy: admin.email || admin.name || admin.id || "" } },
      { upsert: true },
    );
    await logActivity(req, {
      feature: "reviews",
      action: before ? "update" : "create",
      entityId: id,
      entityType: "course-seo",
      description: `Saved SEO and page text of a course (robots: ${robotsOf(r.seo)}, ${Object.keys(r.content).length} page sections edited)`,
      before: before ? { seo: before.seo, schema: before.structured, content: before.content } : null,
      after: r,
    });
    return res.status(200).json({ success: true });
  }

  if (req.method === "DELETE") {
    const before = await CourseSeo.findOne({ course: id }).lean();
    if (!before) return res.status(200).json({ success: true });
    await CourseSeo.deleteOne({ course: id });
    await logActivity(req, { feature: "reviews", action: "delete", entityId: id, entityType: "course-seo", description: "Reset SEO and page text of a course to default", before: { seo: before.seo, schema: before.structured, content: before.content } });
    return res.status(200).json({ success: true });
  }

  res.setHeader("Allow", "GET, PUT, DELETE");
  return res.status(405).json({ success: false, message: "Method not allowed" });
}
