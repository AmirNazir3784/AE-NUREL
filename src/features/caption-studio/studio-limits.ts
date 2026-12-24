// Keep the upload entry independent of the editor, painter and media codecs.
// No user-facing upload limits: any file size, duration or resolution is
// accepted (format check only). Audio is extracted and sent in pieces, so
// long videos do not need to fit in memory at once. Practical ceiling is
// the browser/device itself, not an AENural cap.
export const STUDIO_LIMITS = { bytes: Number.POSITIVE_INFINITY, seconds: Number.POSITIVE_INFINITY, pixels: Number.POSITIVE_INFINITY, cues: 100000, outputBytes: Number.POSITIVE_INFINITY } as const;

// Containers the in-browser engine (mediabunny/WebCodecs) reads directly.
export const STUDIO_NATIVE_VIDEO_EXTS = ["mp4", "m4v", "mov", "mkv", "webm", "ts", "mts", "m2ts", "ogv", "3gp", "3gpp"] as const;
// Older containers converted in the browser (ffmpeg.wasm, loaded on demand)
// to MP4 before editing. Conversion uses device memory, so very large
// legacy files may still fail on low-memory devices.
export const STUDIO_LEGACY_VIDEO_EXTS = ["avi", "wmv", "flv", "f4v", "mpg", "mpeg", "vob", "asf", "divx", "rm", "rmvb"] as const;
export const STUDIO_AUDIO_EXTS = ["mp3", "wav", "m4a", "aac", "ogg", "oga", "opus", "flac"] as const;
export const STUDIO_VIDEO_EXTS = [...STUDIO_NATIVE_VIDEO_EXTS, ...STUDIO_LEGACY_VIDEO_EXTS] as const;
export const STUDIO_ACCEPT = [
  ...STUDIO_VIDEO_EXTS.map((ext) => `.${ext}`),
  ...STUDIO_AUDIO_EXTS.map((ext) => `.${ext}`),
  "video/*",
  "audio/*",
].join(",");
export const STUDIO_FORMAT_LABEL =
  "MP4, MKV, MOV, WebM, AVI, WMV, FLV, MPEG, TS, 3GP and audio (MP3, WAV, M4A, FLAC)";

export function studioFileExt(name: string) {
  return name.split(".").pop()?.toLowerCase() ?? "";
}
export function isStudioAudioFile(file: Pick<File, "name">) {
  return (STUDIO_AUDIO_EXTS as readonly string[]).includes(studioFileExt(file.name));
}
export function needsLegacyConversion(file: Pick<File, "name">) {
  return (STUDIO_LEGACY_VIDEO_EXTS as readonly string[]).includes(studioFileExt(file.name));
}
export function validateStudioFile(file: Pick<File, "size" | "name" | "type">) {
  if (!file.size) throw new Error("This file is empty.");
  const ext = studioFileExt(file.name);
  const known =
    (STUDIO_VIDEO_EXTS as readonly string[]).includes(ext) ||
    (STUDIO_AUDIO_EXTS as readonly string[]).includes(ext);
  if (!known || (file.type && !/^(video\/|audio\/|application\/octet-stream$)/.test(file.type)))
    throw new Error(`Choose a supported video or audio file: ${STUDIO_FORMAT_LABEL}.`);
}
