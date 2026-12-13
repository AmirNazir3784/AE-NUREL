// Keep the upload entry independent of the editor, painter and media codecs.
// No user-facing limits until payment plans launch.
export const STUDIO_LIMITS = { bytes: 4 * 1024 ** 3, seconds: 60 * 60, pixels: 7680 * 4320, cues: 5000, outputBytes: 4 * 1024 ** 3 } as const;
export function validateStudioFile(file: Pick<File, "size" | "name" | "type">) {
  if (!file.size) throw new Error("This video is empty.");
  if (!/\.(mp4|mov|webm)$/i.test(file.name) || (file.type && !/^(video\/|application\/octet-stream$)/.test(file.type))) throw new Error("Choose an MP4, MOV or WebM video. Codec compatibility is checked before processing.");
}
