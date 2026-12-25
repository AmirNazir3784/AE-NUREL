// Shared by the real preview and video encoder, including frames with no cues.
// Clean semi-transparent AENural watermark in the top-left corner.
export function paintStudioWatermark(ctx: CanvasRenderingContext2D, width: number, height: number, enabled: boolean) {
  if (!enabled || width <= 0 || height <= 0) return;
  const shortSide = Math.min(width, height);
  const size = Math.max(11, Math.min(34, shortSide * 0.032));
  const margin = Math.max(10, Math.min(28, shortSide * 0.028));
  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.font = `700 ${size}px Arial, sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = Math.max(2, size * 0.18);
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = "#ffffff";
  ctx.fillText("AENural", margin, margin);
  ctx.restore();
}
