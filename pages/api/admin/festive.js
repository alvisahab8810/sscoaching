import dbConnect from "@/lib/dbConnect";
import AppFestive from "@/models/AppFestive";
import { requireAdminApi } from "@/lib/requireAdminApi";
import { getFestive, festiveStatus } from "@/lib/appFestive";
import { logActivity } from "@/lib/logActivity";

/**
 * App festival switch. Super admin only.
 * GET                                       current settings
 * PUT { christmasEnabled, christmasEndsAt }  save
 */
export default async function handler(req, res) {
  const admin = requireAdminApi(req, "app-festive");
  if (!admin || admin.role !== "super") return res.status(403).json({ success: false, message: "Super admin only" });
  await dbConnect();

  if (req.method === "GET") {
    return res.status(200).json({ success: true, settings: festiveStatus(await getFestive()) });
  }

  if (req.method === "PUT") {
    const { christmasEnabled, christmasEndsAt } = req.body || {};
    const set = {};
    if (typeof christmasEnabled === "boolean") set.christmasEnabled = christmasEnabled;
    if (christmasEndsAt !== undefined) {
      const d = christmasEndsAt ? new Date(christmasEndsAt) : null;
      if (d && isNaN(d.getTime())) return res.status(400).json({ success: false, message: "Invalid end date" });
      set.christmasEndsAt = d;
    }
    const doc = await AppFestive.findByIdAndUpdate("main", { $set: set }, { new: true, upsert: true, setDefaultsOnInsert: true }).lean();
    logActivity(req, { feature: "app-festive", action: "update", entityType: "AppFestive", entityId: "main", description: `Christmas game ${doc.christmasEnabled ? "on" : "off"}` });
    return res.status(200).json({ success: true, settings: festiveStatus(doc) });
  }

  return res.status(405).end();
}
