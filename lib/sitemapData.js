// Shared data for /sitemap.xml and the /sitemap page (server side only).
// Site pages: the hand-made list in public/sitemap-pages.xml (was public/sitemap.xml).
// Blogs and courses: read from the DB, so new ones show up on their own.
import fs from "fs";
import path from "path";
import { redirectsMap } from "@/utils/redirects";
import { courseUrl } from "@/lib/courseUrl";

export const SITE_URL = "https://sscoaching.in";

const unescapeXml = (s = "") =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

// A path that redirects somewhere else should not be listed
const redirects = (p) => Boolean(redirectsMap[p.replace(/\/+$/, "") || "/"]);

/** Pages from public/sitemap-pages.xml: [{ path, lastmod, changefreq, priority }] */
export function getStaticPages() {
  let xml = "";
  try {
    xml = fs.readFileSync(path.join(process.cwd(), "public", "sitemap-pages.xml"), "utf8");
  } catch (err) {
    console.error("sitemap-pages.xml read error:", err.message);
  }
  xml = xml.replace(/<!--[\s\S]*?-->/g, "");
  const tag = (block, name) => (block.match(new RegExp(`<${name}>([^<]*)</${name}>`)) || [])[1] || "";
  const out = [];
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = unescapeXml(tag(m[1], "loc").trim());
    if (!loc) continue;
    const p = loc.replace(SITE_URL, "") || "/";
    if (redirects(p)) continue;
    out.push({ path: p, lastmod: tag(m[1], "lastmod"), changefreq: tag(m[1], "changefreq"), priority: tag(m[1], "priority") });
  }
  return out;
}

/** Published blogs: [{ path, title, lastmod }] */
export async function getBlogPages() {
  try {
    const { default: dbConnect } = await import("@/lib/dbConnect");
    const { default: Blog } = await import("@/models/Blog");
    await dbConnect();
    const blogs = await Blog.find({ status: "published" })
      .select("slug title publishDate updatedAt")
      .sort({ publishDate: -1 })
      .lean();
    return blogs
      .map((b) => ({
        path: `/blogs/${String(b.slug || "").replace(/^\/+/, "")}`,
        title: b.title || b.slug,
        lastmod: new Date(b.updatedAt || b.publishDate || Date.now()).toISOString(),
      }))
      .filter((b) => b.path !== "/blogs/" && !redirects(b.path));
  } catch (err) {
    console.error("sitemap blogs error:", err.message);
    return [];
  }
}

/** Course pages: class pages, complete package pages and every published course */
export async function getCoursePages() {
  const fixed = [
    { path: "/nios-courses/10th", title: "NIOS Class 10th Online Courses" },
    { path: "/nios-courses/12th", title: "NIOS Class 12th Online Courses" },
    { path: "/nios-online-courses/class10th/complete-package", title: "NIOS Class 10th Complete Package" },
    { path: "/nios-online-courses/class12th/complete-package", title: "NIOS Class 12th Complete Package" },
  ];
  try {
    const { default: dbConnect } = await import("@/lib/dbConnect");
    const { default: Course } = await import("@/models/CourseModel");
    await dbConnect();
    const list = await Course.find({ status: "published" }).select("title batch className updatedAt").lean();
    const seen = new Set(fixed.map((f) => f.path));
    const courses = [];
    for (const c of list) {
      const p = courseUrl(c);
      if (seen.has(p) || redirects(p)) continue;
      seen.add(p);
      courses.push({
        path: p,
        title: String(c.title || "").split(/\s[–—]\s/)[0] || p,
        lastmod: c.updatedAt ? new Date(c.updatedAt).toISOString() : "",
      });
    }
    courses.sort((a, b) => a.path.localeCompare(b.path));
    return [...fixed, ...courses];
  } catch (err) {
    console.error("sitemap courses error:", err.message);
    return fixed;
  }
}
