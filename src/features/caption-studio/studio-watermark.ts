import { AE_LOGO_DATA_URI } from "@/components/site/ae-logo";

// Shared by the real preview and video encoder, including frames with no cues.
// The exact AE mark and AENural wordmark stay crisp in the top-left corner.
let logoImage: HTMLImageElement | null = null;

function loadLogoImage() {
  if (typeof Image === "undefined") return null;
  if (!logoImage) {
    logoImage = new Image();
    logoImage.decoding = "async";
    logoImage.src = AE_LOGO_DATA_URI;
  }
  return logoImage;
}

// Start decoding as soon as the studio code loads in the browser, so the
// preview does not begin with a text-only watermark.
loadLogoImage();

export async function ensureStudioWatermarkLogo() {
  const image = loadLogoImage();
  if (!image) return;

  if (!image.complete) {
    await new Promise<void>((resolve) => {
      image.addEventListener("load", () => resolve(), { once: true });
      image.addEventListener("error", () => resolve(), { once: true });
    });
  }

  if (image.naturalWidth > 0) {
    try {
      await image.decode();
    } catch {
      // The loaded image can still be drawn if decode() is unavailable or
      // rejects after a successful load.
    }
  }
}

export function paintStudioWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  enabled: boolean,
) {
  if (!enabled || width <= 0 || height <= 0) return;

  const shortSide = Math.min(width, height);
  const textSize = Math.round(Math.max(15, Math.min(38, shortSide * 0.036)));
  const logoHeight = Math.round(textSize * 1.18);
  const logoWidth = Math.round(logoHeight * (176 / 106));
  const gap = Math.round(textSize * 0.32);
  const margin = Math.round(Math.max(12, Math.min(30, shortSide * 0.026)));
  const image = loadLogoImage();
  const logoReady = Boolean(image?.complete && image.naturalWidth > 0);
  const contentHeight = Math.max(logoHeight, textSize);

  ctx.save();
  ctx.font = `800 ${textSize}px Inter, Arial, sans-serif`;
  ctx.globalAlpha = 0.96;
  // No black backing or badge: a soft shadow alone keeps the clean AE mark
  // and white wordmark readable on bright and dark video.
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = Math.max(3, textSize * 0.18);
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 2;

  let textX = margin;
  if (logoReady && image) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      image,
      Math.round(textX),
      Math.round(margin + (contentHeight - logoHeight) / 2),
      logoWidth,
      logoHeight,
    );
    textX += logoWidth + gap;
  }

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("AENural", Math.round(textX), Math.round(margin + contentHeight / 2));
  ctx.restore();
}
