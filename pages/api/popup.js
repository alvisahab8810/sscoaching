import dbConnect from "@/lib/dbConnect";
import PopupForm from "@/models/PopupForm";
import { resolveLeadSource } from "@/lib/leadSource";
import { nextLeadId } from "@/lib/leadId";
import { autoAssignLead } from "@/lib/salesAssign";

export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ message: "Method not allowed" });

  try {
    await dbConnect();

    // The forms post a raw JSON string, so the body may arrive either parsed
    // or not depending on the caller.
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const attr = body.attribution || {};

    // Server tracking (Meta CAPI): browser IDs from the form, IP and browser
    // from this request. Short strings only.
    const trk = body.tracking || {};
    const clip = (v, n = 300) => String(v || "").trim().slice(0, n);
    // The site is behind Cloudflare: its header carries the visitor's real IP,
    // x-forwarded-for may only hold Cloudflare's own address.
    const clientIp = clip(
      req.headers["cf-connecting-ip"] ||
        req.headers["true-client-ip"] ||
        String(req.headers["x-forwarded-for"] || "").split(",")[0] ||
        req.headers["x-real-ip"] ||
        req.socket?.remoteAddress,
      64
    );

    // Only the known fields are stored; anything else the client sends is
    // ignored so a crafted request cannot set arbitrary document fields.
    const saved = await PopupForm.create({
      fullName: body.fullName,
      email: body.email || "",
      phone: body.phone,
      lookingFor: body.lookingFor || "",
      city: body.city || "",
      formType: body.formType,
      leadId: await nextLeadId(),
      source: resolveLeadSource(attr),
      utmSource: attr.utmSource || "",
      utmMedium: attr.utmMedium || "",
      utmCampaign: attr.utmCampaign || "",
      gclid: attr.gclid || "",
      fbclid: attr.fbclid || "",
      referrer: attr.referrer || "",
      landingPage: attr.landingPage || "",
      fbc: clip(trk.fbc),
      fbp: clip(trk.fbp),
      gaClientId: clip(trk.gaClientId, 80),
      eventId: clip(trk.eventId, 80),
      pageUrl: clip(trk.pageUrl, 1000),
      clientIp,
      userAgent: clip(req.headers["user-agent"], 500),
    });

    // Hand the lead to whoever's turn it is in the sales rotation.
    await autoAssignLead(saved._id);

    return res.status(201).json({
      success: true,
      message: "Form submitted successfully",
      data: saved,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
