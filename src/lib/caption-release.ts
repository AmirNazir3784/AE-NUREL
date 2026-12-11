import { sitePreviewEnabled } from "./site-preview.ts";
// Released live by default (Faisal, Dec 11, 2026) so free users can use
// the tool. Setting NEXT_PUBLIC_AENURAL_AUTO_CAPTION_RELEASE=0 in the
// hosting environment is the kill switch that hides it again.
export function autoCaptionReleased() {
  return process.env.NEXT_PUBLIC_AENURAL_AUTO_CAPTION_RELEASE !== "0";
}
export function autoCaptionAvailable() {
  return autoCaptionVisible() || process.env.AENURAL_AUTO_CAPTION_QA === "1";
}
export function autoCaptionVisible() {
  return process.env.NODE_ENV === "development" || autoCaptionReleased() || sitePreviewEnabled();
}
