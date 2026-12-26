/**
 * Server tracking to Meta through server GTM (CRM to Meta guide, Part B4).
 *
 * Events go to https://sgtm.sscoaching.in/mp/collect in GA4 Measurement
 * Protocol format; Ishan's Meta CAPI tags in server GTM pick them up.
 *
 * Sent now:
 *   QualifiedLead  lead status set to Qualified
 *   purchase       lead status set to Converted, or a course bought on web / app
 *
 * Settings (.env): SGTM_URL, GA4_MEASUREMENT_ID, GA4_MP_SECRET.
 * Until they are set, events are stored as pending and go out once they are.
 * Tracking never throws: a failure here must not break a sale or a status save.
 */
import crypto from "crypto";
import dbConnect from "@/lib/dbConnect";
import TrackingEvent from "@/models/TrackingEvent";
import PopupForm from "@/models/PopupForm";

const MAX_ATTEMPTS = 6;
// A status sent days late is counted on the wrong day, so old ones are dropped.
const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
// A purchase already sent for the same phone in this window is not sent again
// (online purchase + the lead marked Converted for the same admission).
const SAME_SALE_MS = 7 * 24 * 60 * 60 * 1000;

function config() {
  const url = (process.env.SGTM_URL || "https://sgtm.sscoaching.in").replace(/\/+$/, "");
  const id = process.env.GA4_MEASUREMENT_ID || "";
  const secret = process.env.GA4_MP_SECRET || "";
  return id && secret ? { url, id, secret } : null;
}

const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

export function phoneKey(phone) {
  const d = String(phone || "").replace(/\D/g, "");
  return d.length >= 10 ? d.slice(-10) : "";
}

function hashedUser({ phone, email }) {
  const out = {};
  const key = phoneKey(phone);
  if (key) out["x-fb-ud-ph"] = sha256("91" + key);
  const em = String(email || "").trim().toLowerCase();
  if (em && em.includes("@")) out["x-fb-ud-em"] = sha256(em);
  return out;
}

// The browser details saved with a lead at form submit (Part B1).
function leadBrowser(lead) {
  if (!lead) return {};
  const out = {};
  if (lead.pageUrl) out.page_location = lead.pageUrl;
  if (lead.clientIp) out.ip_override = lead.clientIp;
  if (lead.userAgent) out.user_agent = lead.userAgent;
  if (lead.fbc) out["x-fb-ck-fbc"] = lead.fbc;
  if (lead.fbp) out["x-fb-ck-fbp"] = lead.fbp;
  return out;
}

async function send(ev) {
  const cfg = config();
  if (!cfg) return false;
  try {
    const url = `${cfg.url}/mp/collect?measurement_id=${encodeURIComponent(cfg.id)}&api_secret=${encodeURIComponent(cfg.secret)}`;
    const headers = { "Content-Type": "application/json" };
    // Only while testing with Ishan's GTM Preview (guide B6).
    if (process.env.SGTM_PREVIEW_HEADER) headers["X-Gtm-Server-Preview"] = process.env.SGTM_PREVIEW_HEADER;
    const r = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        client_id: ev.clientId,
        events: [{ name: ev.name, params: { event_id: ev.eventId, ...ev.params } }],
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    await TrackingEvent.updateOne({ _id: ev._id }, { $set: { status: "sent", sentAt: new Date(), lastError: "" }, $inc: { attempts: 1 } });
    return true;
  } catch (err) {
    await TrackingEvent.updateOne({ _id: ev._id }, { $set: { lastError: String(err.message || err).slice(0, 300) }, $inc: { attempts: 1 } });
    return false;
  }
}

/** Retry what is pending. Called after each new event and by the cron route. */
export async function flushPending(limit = 20) {
  try {
    await dbConnect();
    const cutoff = new Date(Date.now() - MAX_AGE_MS);
    await TrackingEvent.updateMany(
      { status: "pending", $or: [{ createdAt: { $lt: cutoff } }, { attempts: { $gte: MAX_ATTEMPTS } }] },
      { $set: { status: "expired" } }
    );
    if (!config()) return { sent: 0, pending: await TrackingEvent.countDocuments({ status: "pending" }) };
    const list = await TrackingEvent.find({ status: "pending" }).sort({ createdAt: 1 }).limit(limit).lean();
    let sent = 0;
    for (const ev of list) if (await send(ev)) sent++;
    return { sent, tried: list.length };
  } catch (err) {
    console.error("serverTracking flush:", err.message);
    return { error: err.message };
  }
}

async function queue(doc) {
  try {
    await dbConnect();
    const ev = await TrackingEvent.create(doc);
    await send(ev.toObject());
  } catch (err) {
    // 11000: this lead stage / order was already queued, which is the point.
    if (err.code !== 11000) console.error("serverTracking queue:", err.message);
  }
  flushPending(10).catch(() => {});
}

async function recentPurchase(key) {
  if (!key) return false;
  return !!(await TrackingEvent.exists({
    name: "purchase",
    phoneKey: key,
    createdAt: { $gt: new Date(Date.now() - SAME_SALE_MS) },
  }));
}

/**
 * A lead's status changed. Only Qualified and Converted are sent for now.
 * `lead` is the saved PopupForm document.
 */
export async function trackLeadStatus(lead, prevStatus) {
  try {
    if (!lead || lead.status === prevStatus) return;
    const handle = lead.leadId || String(lead._id);
    const key = phoneKey(lead.phone);
    const base = {
      clientId: lead.gaClientId || `lead.${handle}`,
      kind: "lead",
      refId: String(lead._id),
      phoneKey: key,
    };
    const params = { ...leadBrowser(lead), ...hashedUser(lead) };

    if (lead.status === "Qualified") {
      await queue({ ...base, name: "QualifiedLead", eventId: `ql_${handle}`, params });
    } else if (lead.status === "Converted") {
      await dbConnect();
      // Converted is now its own event (not "purchase"), so it is sent even
      // when the student also bought a course online.
      // if (await recentPurchase(key)) return;
      // Converted is a plain status event like QualifiedLead: no amount.
      // let value = Number(lead.admissionAmount || 0);
      // if (!value && key) value = await latestPaidAmount(key);
      // if (value > 0) Object.assign(params, { value, currency: "INR" });
      // await queue({ ...base, name: "purchase", eventId: `pur_${handle}`, params });
      await queue({ ...base, name: "Converted", eventId: `cv_${handle}`, params });
    }
  } catch (err) {
    console.error("trackLeadStatus:", err.message);
  }
}

// What the student with this phone most recently paid online, for a lead
// marked Converted without an amount.
async function latestPaidAmount(key) {
  try {
    const { default: StudentUser } = await import("@/models/StudentUser");
    const { default: Enrollment } = await import("@/models/EnrollmentModel");
    const students = await StudentUser.find({ phone: { $regex: `${key}$` } }).select("_id").lean();
    if (!students.length) return 0;
    const e = await Enrollment.findOne({ student: { $in: students.map((s) => s._id) }, amountPaid: { $gt: 1 } })
      .sort({ createdAt: -1 }).select("amountPaid").lean();
    return Number(e?.amountPaid || 0);
  } catch {
    return 0;
  }
}

/**
 * A course order was paid on the website or in the app (Razorpay or Apple).
 * amount is the total actually paid for the order, in INR.
 */
export async function trackCoursePurchase({ orderId, student, amount, source }) {
  try {
    // 0 = free / fully wallet or coupon, 1 = test payment
    if (!orderId || !(amount > 1)) return;
    await dbConnect();
    const key = phoneKey(student?.phone);
    // Marked Converted by sales in the last few days: already sent.
    if (await recentPurchase(key)) return;
    // The lead this student came from, for the ad click IDs.
    const lead = key
      ? await PopupForm.findOne({ phone: { $regex: `${key}$` } }).sort({ createdAt: -1 }).lean()
      : null;
    await queue({
      name: "purchase",
      eventId: `pur_${orderId}`,
      clientId: lead?.gaClientId || `student.${student?.id || orderId}`,
      kind: "course",
      refId: String(orderId),
      phoneKey: key,
      params: {
        ...leadBrowser(lead),
        ...hashedUser(student || {}),
        value: amount,
        currency: "INR",
        ...(source ? { purchase_source: String(source) } : {}),
      },
    });
  } catch (err) {
    console.error("trackCoursePurchase:", err.message);
  }
}
