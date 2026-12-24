// Keep the upload entry independent of the editor, painter and media codecs.
// No user-facing upload limits: any file size, duration or resolution is
// accepted (format check only). Audio is extracted and sent in pieces, so
// long videos do not need to fit in memory at once. Practical ceiling is
// the browser/device itself, not an AENural cap.
export const STUDIO_LIMITS = { bytes: Number.POSITIVE_INFINITY, seconds: Number.POSITIVE_INFINITY, pixels: Number.POSITIVE_INFINITY, cues: 100000, outputBytes: Number.POSITIVE_INFINITY } as const;
export function validateStudioFile(file: Pick<File, "size" | "name" | "type">) {
  if (!file.size) throw new Error("This video is empty.");
  if (!/\.(mp4|mov|webm)$/i.test(file.name) || (file.type && !/^(video\/|application\/octet-stream$)/.test(file.type))) throw new Error("Choose an MP4, MOV or WebM video. Codec compatibility is checked before processing.");
}
