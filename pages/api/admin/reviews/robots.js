import dbConnect from "@/lib/dbConnect";
import SiteText from "@/models/SiteText";
import { requireAdminApi } from "@/lib/requireAdminApi";
import { logActivity } from "@/lib/logActivity";
import { fileRobots } from "@/pages/api/robots-txt";

/**
 * robots.txt of the site (feature "reviews").
 * GET               { text, saved, fileText, updatedAt }
 * PUT { text }      saves it (served at /robots.txt)
 * DELETE            removes the saved text, so public/robots.txt is served again
 */
export default async function handler(req, res) {
  const admin = requireAdminApi(req, "reviews");
  if (!admin) return res.status(403).json({ success: false, message: "Not allowed" });
  await dbConnect();
  const cur = await SiteText.findOne({ key: "robots.txt" }).lean();

  if (req.method === "GET") {
    return res.status(200).json({ success: true, text: cur?.value || fileRobots(), saved: !!cur?.value, fileText: fileRobots(), updatedAt: cur?.updatedAt || null });
  }
  if (req.method === "PUT") {
    const text = String(req.body?.text || "").replace(/\r\n/g, "\n");
    if (!text.trim()) return res.status(400).json({ success: false, message: "robots.txt cannot be empty" });
    if (text.length > 20000) return res.status(400).json({ success: false, message: "robots.txt is too long" });
    if (!/user-agent\s*:/i.test(text)) return res.status(400).json({ success: false, message: "Add at least one User-agent line" });
    await SiteText.updateOne({ key: "robots.txt" }, { $set: { value: text, updatedBy: admin.email || admin.id || "" } }, { upsert: true });
    await logActivity(req, { feature: "reviews", action: "update", entityType: "robots.txt", description: "Updated robots.txt", before: { text: cur?.value || "" }, after: { text } });
    return res.status(200).json({ success: true });
  }
  if (req.method === "DELETE") {
    await SiteText.deleteOne({ key: "robots.txt" });
    await logActivity(req, { feature: "reviews", action: "delete", entityType: "robots.txt", description: "Reset robots.txt to the file in the site", before: { text: cur?.value || "" } });
    return res.status(200).json({ success: true });
  }
  res.setHeader("Allow", "GET, PUT, DELETE");
  return res.status(405).json({ success: false, message: "Method not allowed" });
}
