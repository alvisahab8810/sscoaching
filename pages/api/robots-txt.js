// /robots.txt (rewrite in next.config.mjs): the text saved from the dashboard
// (Course Reviews > SEO & page > robots.txt), else public/robots.txt as before.
import fs from "fs";
import path from "path";
import dbConnect from "@/lib/dbConnect";
import SiteText from "@/models/SiteText";

export function fileRobots() {
  try {
    return fs.readFileSync(path.join(process.cwd(), "public", "robots.txt"), "utf8");
  } catch {
    return "User-agent: *\nAllow: /\n\nSitemap: https://sscoaching.in/sitemap.xml\n";
  }
}

export default async function handler(req, res) {
  let text = "";
  try {
    await dbConnect();
    const d = await SiteText.findOne({ key: "robots.txt" }).lean();
    text = d?.value && d.value.trim() ? d.value : "";
  } catch (e) {
    console.error("robots.txt:", e.message);
  }
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300");
  res.status(200).send(text || fileRobots());
}
