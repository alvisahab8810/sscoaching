// SS Coaching app: store links used across the site.
import { useEffect, useState } from "react";

export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=in.sscoaching.app";
export const APP_STORE_URL =
  "https://apps.apple.com/in/app/ss-coaching-nios-classes/id6827432553";

// iPhone / iPad (iPadOS reports itself as a Mac with touch)
export function isIOSDevice() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

// "Download App" link: App Store on iPhone / iPad, Play Store everywhere else.
// Server HTML always has the Play Store link; it switches after the page loads.
export function useAppStoreUrl() {
  const [url, setUrl] = useState(PLAY_STORE_URL);
  useEffect(() => {
    if (isIOSDevice()) setUrl(APP_STORE_URL);
  }, []);
  return url;
}
