import { flushPending } from "@/lib/serverTracking";

/**
 * Retries Meta server-tracking events that did not go out (server GTM down,
 * or settings not filled in yet). Call every 5-10 minutes from a cron:
 *   GET /api/cron/server-tracking   header  x-cron-secret: <CRON_SECRET>
 */
export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers["x-cron-secret"] !== secret)
    return res.status(401).json({ success: false, message: "Not authorised" });
  const result = await flushPending(50);
  return res.status(200).json({ success: true, ...result });
}
