import dbConnect from "@/lib/dbConnect";
import { getFestive, festiveStatus } from "@/lib/appFestive";

/**
 * Public: which festival extras the app should show.
 * GET -> { success, christmas: true|false }
 */
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  try {
    await dbConnect();
    const { christmas } = festiveStatus(await getFestive());
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ success: true, christmas });
  } catch (e) {
    return res.status(500).json({ success: false, christmas: false });
  }
}
