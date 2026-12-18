import axios from "axios";
import NiosNotification from "@/models/NiosNotification";
import NiosSyncState from "@/models/NiosSyncState";
import StudentUser from "@/models/StudentUser";
import { tidyTitle } from "@/lib/niosNotifications";

// After every NIOS scrape: notifications seen for the first time are sent to the
// students' phones as one push (Expo push, same as the admin "send notification").
//
// Safety:
// - Runs only on the production server (`next start`), never from `next dev`,
//   because the local dev server talks to the live database. NIOS_PUSH=off stops it.
// - The first run only marks everything already stored as sent, so students do not
//   get the whole old list at once.
// - A sudden flood (NIOS changed its links, a parse glitch) is marked as sent
//   without a push.
const MAX_AT_ONCE = 10;

export const niosPushEnabled = () =>
  process.env.NODE_ENV === "production" && String(process.env.NIOS_PUSH || "").toLowerCase() !== "off";

async function sendExpo(title, body, data) {
  const students = await StudentUser.find({ expoPushToken: { $nin: ["", null] } }).select("expoPushToken").lean();
  const tokens = [...new Set(students.map((s) => s.expoPushToken).filter(Boolean))];
  let sent = 0;
  for (let i = 0; i < tokens.length; i += 100) {
    const batch = tokens.slice(i, i + 100).map((to) => ({
      to, title, body, data, sound: "default", priority: "high", channelId: "default",
    }));
    try {
      const r = await axios.post("https://exp.host/--/api/v2/push/send", batch, {
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        timeout: 20000,
      });
      sent += (r.data?.data || []).filter((t) => t.status === "ok").length;
    } catch (err) {
      console.error("nios push:", err?.response?.data || err.message);
    }
  }
  return { sent, total: tokens.length };
}

export async function pushNewNiosNotifications() {
  if (!niosPushEnabled()) return { skipped: "disabled" };

  const state = await NiosSyncState.findOne({ key: "nios" }).lean();
  const now = new Date();

  // First run: whatever is stored already is old news
  if (!state?.pushStartedAt) {
    await NiosNotification.updateMany({ pushedAt: null }, { $set: { pushedAt: now } });
    await NiosSyncState.updateOne({ key: "nios" }, { $set: { pushStartedAt: now } }, { upsert: true });
    return { baseline: true };
  }

  const fresh = await NiosNotification.find({ pushedAt: null, isHidden: { $ne: true } })
    .sort({ publishedAt: -1, firstSeenAt: -1 })
    .lean();
  if (!fresh.length) return { sent: 0 };

  // Claim them first, so a second sync running together cannot send them again
  const ids = fresh.map((n) => n._id);
  const claim = await NiosNotification.updateMany({ _id: { $in: ids }, pushedAt: null }, { $set: { pushedAt: now } });
  if (!claim.modifiedCount) return { sent: 0 };

  if (fresh.length > MAX_AT_ONCE) {
    console.warn(`nios push: ${fresh.length} new at once, marked as sent without a push`);
    return { sent: 0, flood: fresh.length };
  }

  const first = fresh[0].shortTitle || tidyTitle(fresh[0].title);
  const title = fresh.length === 1 ? "New update from NIOS" : `${fresh.length} new updates from NIOS`;
  const body = fresh.length === 1 ? first : `${first} and ${fresh.length - 1} more`;
  const out = await sendExpo(title, body.slice(0, 180), { screen: "Notifications", type: "nios", url: fresh[0].url });
  await NiosSyncState.updateOne({ key: "nios" }, { $set: { lastPushAt: now, lastPushCount: fresh.length } });
  return out;
}
