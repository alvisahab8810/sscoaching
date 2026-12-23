/**
 * The browser IDs Meta and GA4 need to match a lead to the ad click and the
 * visitor, read at form submit and saved with the lead (server tracking,
 * Part B1 of the CRM to Meta guide). Browser only; every value may be empty.
 */
import { getLeadAttribution } from "@/lib/leadSource";

function readCookie(name) {
  try {
    const hit = document.cookie.split("; ").find((c) => c.startsWith(name + "="));
    return hit ? decodeURIComponent(hit.slice(name.length + 1)) : "";
  } catch {
    return "";
  }
}

function newEventId() {
  try {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
  } catch {}
  return `lead_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getMetaIds() {
  if (typeof window === "undefined") return {};

  // _fbc is set by the Pixel after an ad click. Without it, an fbclid on this
  // page (or the one saved when the visitor landed) is turned into the same format.
  let fbc = readCookie("_fbc");
  if (!fbc) {
    const fbclid =
      new URLSearchParams(window.location.search).get("fbclid") || getLeadAttribution().fbclid || "";
    if (fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
  }

  // _ga looks like GA1.1.1234567890.1797599000; GA4 wants the last two parts.
  const ga = readCookie("_ga");
  const gaParts = ga.split(".");
  const gaClientId = gaParts.length >= 4 ? gaParts.slice(-2).join(".") : "";

  return {
    fbc,
    fbp: readCookie("_fbp"),
    gaClientId,
    eventId: newEventId(),
    pageUrl: window.location.href,
  };
}
