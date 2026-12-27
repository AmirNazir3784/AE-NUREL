import {
  rampSource,
  clipLook,
  drawSource,
  drawInsert,
  finishFrame,
} from "./social-effects";
import {
  DEFAULT_FRAMING,
  drawFramedVideo,
  framingSize,
} from "./studio-framing";
import { paintStudioScene, type StudioVisualOptions } from "./studio-visual";
import {
  createStudioAudioProcessor,
  DEFAULT_STUDIO_AUDIO,
  hasStudioAudioEdits,
  type StudioAudioSettings,
} from "./studio-audio-mix";
import {
  STUDIO_LIMITS,
  validateStudioFile,
  validateStudioMedia,
  validateStudioStyle,
  studioIssues,
  studioFont,
  loadStudioFonts,
  paintStudioCaptions,
  type StudioMedia,
  chooseDefaultAudioTrack,
  formatAudioTrackLabel,
  type StudioStyle,
} from "./studio-core";
import type { EditorDocument } from "@/lib/subtitle-editor";
import type { StudioAlignment } from "./studio-alignment";
import { sourceAudioMask, type AudioGap } from "./timeline-audio";
import {
  ensureStudioWatermarkLogo,
  paintStudioWatermark,
} from "./studio-watermark";
import { isStudioAudioFile, needsLegacyConversion, studioFileExt } from "./studio-limits";

export type ExportResolution = "original" | "2160" | "1080" | "720";
export type ExportFps = 30 | 60;
export type ExportSettings = { resolution?: ExportResolution; fps?: ExportFps };

/** Scale a framed size to the chosen resolution. The number is the short
 * side (1080 = 1920x1080 landscape, 1080x1920 vertical). Never upscales
 * past the source frame; dimensions stay even for chroma compatibility. */
export function exportSize(width: number, height: number, resolution: ExportResolution = "original") {
  const even = (v: number) => Math.max(2, Math.round(v / 2) * 2);
  if (resolution === "original") return { width: even(width), height: even(height) };
  const target = Number(resolution), short = Math.min(width, height);
  if (!(target > 0) || short <= target) return { width, height };
  const scale = target / short;
  return { width: even(width * scale), height: even(height * scale) };
}

/** Video bitrate scaled by pixels and framerate (~5 Mbps at 1080p30). */
export function exportBitrate(width: number, height: number, fps: ExportFps = 30) {
  return Math.round(Math.min(45_000_000, Math.max(1_500_000, width * height * fps * 0.08)));
}

export async function inspectStudioVideo(
  file: File,
  signal: AbortSignal,
): Promise<StudioMedia> {
  validateStudioFile(file);
  signal.throwIfAborted();
  const { Input, BlobSource, ALL_FORMATS } = await import("mediabunny");
  const input = new Input({
    source: new BlobSource(file),
    formats: ALL_FORMATS,
  });
  const cancel = () => input.dispose();
  signal.addEventListener("abort", cancel, { once: true });
  try {
    const videos = await input.getVideoTracks(),
      audio = await input.getAudioTracks();
    if (videos.length > 1)
      throw new Error("Choose a file containing one video track.");
    if (!videos.length && !audio.length)
      throw new Error("No video or audio track was found in this file.");
    const video = videos[0];
    const primary = await input.getPrimaryAudioTrack().catch(() => null);
    const trackMeta = await Promise.all(audio.map(async (track, index) => {
      const anyTrack = track as unknown as Record<string, unknown>;
      const call = async <T,>(name: string, fallback: T): Promise<T> => {
        try { const fn = anyTrack[name]; return typeof fn === "function" ? await (fn as () => Promise<T>).call(track) : fallback; } catch { return fallback; }
      };
      const language = await call("getLanguageCode", String(anyTrack.languageCode ?? "und"));
      const name = await call<string | null>("getName", (anyTrack.name as string | null) ?? null);
      const channels = await call("getNumberOfChannels", Number(anyTrack.numberOfChannels ?? 0));
      const decodable = !!track.codec && await track.canDecode().catch(() => false);
      return { index, label: formatAudioTrackLabel(index, name, language, channels, track.codec), language, channels, codec: track.codec, decodable, primary: primary === track };
    }));
    const selectedAudioTrack = chooseDefaultAudioTrack(trackMeta);
    const media = {
      // Audio-only files get a 16:9 stage; captions and audio still work.
      width: video?.displayWidth ?? 1280,
      height: video?.displayHeight ?? 720,
      duration: await input.computeDuration(),
      audioTracks: audio.length,
      audioTrackList: trackMeta.map(({ primary: _primary, ...info }) => info),
      selectedAudioTrack,
      videoCodec: video ? (video.codec ?? "unknown") : "audio",
      audioCodec: audio[selectedAudioTrack]?.codec ?? null,
    };
    validateStudioMedia(media);
    // Captions only need decodable audio. An undecodable video codec no
    // longer blocks the file: preview/export may be limited, and
    // prepareStudioFile reports that instead of refusing the upload.
    if (audio.length && !trackMeta.some((track) => track.decodable))
      throw new Error(
        "Your browser cannot decode this file's audio. Choose a different encoding.",
      );
    signal.throwIfAborted();
    return media;
  } finally {
    signal.removeEventListener("abort", cancel);
    input.dispose();
  }
}


export type PreparedStudioFile = {
  /** Working file for captions/export (converted MP4 for legacy formats). */
  file: File;
  media: StudioMedia;
  /** Playable preview URL; may differ from the working file. */
  previewUrl: string;
  posterUrl?: string;
  note: string;
};

const PREVIEW_TEST_EXTS = new Set(["mkv", "ts", "mts", "m2ts", "ogv", "3gp", "3gpp"]);
// Remuxing holds the preview copy in memory; above this, captions/export
// still work from the original and only the preview may stay black.
const PREVIEW_REMUX_MAX_BYTES = 900 * 1024 * 1024;

async function previewPlayable(url: string, signal: AbortSignal) {
  const video = document.createElement("video");
  video.muted = true;
  video.preload = "metadata";
  video.src = url;
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), 5000);
      video.onloadedmetadata = () => { clearTimeout(timer); resolve(); };
      video.onerror = () => { clearTimeout(timer); reject(new Error("unplayable")); };
      signal.addEventListener("abort", () => { clearTimeout(timer); reject(new Error("aborted")); }, { once: true });
    });
    return video.videoWidth > 0;
  } catch {
    signal.throwIfAborted();
    return false;
  } finally {
    video.removeAttribute("src");
    video.load();
  }
}

async function remuxPreviewMp4(file: File, signal: AbortSignal, onProgress: (value: number) => void, selectedAudioTrack = 0) {
  const { Input, BlobSource, ALL_FORMATS, Output, BufferTarget, Mp4OutputFormat, Conversion } =
    await import("mediabunny");
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const target = new BufferTarget();
  const output = new Output({ target, format: new Mp4OutputFormat({ fastStart: "in-memory" }) });
  const cancel = () => { input.dispose(); void output.cancel().catch(() => {}); };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    try {
      const { registerAacEncoder } = await import("@mediabunny/aac-encoder");
      registerAacEncoder();
    } catch { /* native encoder may still work */ }
    const conversion = await Conversion.init({ input, output, tracks: "all", audio: (track: { codec?: string | null; numberOfChannels?: number }, n: number) => n - 1 !== selectedAudioTrack ? { discard: true } : track.codec === "aac" ? {} : { codec: "aac" as const, forceTranscode: true, sampleRate: 48000, numberOfChannels: Math.min(2, Math.max(1, track.numberOfChannels || 2)), bitrate: 160_000 } });
    if (!conversion.isValid)
      throw new Error(conversion.discardedTracks[0]?.reason ?? "remux not possible");
    conversion.onProgress = (progress: number) =>
      onProgress(Math.min(99, Math.floor(progress * 100)));
    await conversion.execute();
    signal.throwIfAborted();
    if (!target.buffer) throw new Error("remux produced no data");
    return new Blob([target.buffer], { type: "video/mp4" });
  } finally {
    signal.removeEventListener("abort", cancel);
    input.dispose();
  }
}

// Legacy containers (AVI/WMV/FLV/MPEG/VOB...) are converted with
// ffmpeg.wasm, downloaded only when such a file is chosen. Stream copy is
// tried first (fast, lossless); re-encode is the fallback.
type StudioFfmpeg = {
  load: (opts: Record<string, string>) => Promise<void>;
  on: (event: string, cb: (e: { progress: number }) => void) => void;
  writeFile: (name: string, data: Uint8Array) => Promise<void>;
  readFile: (name: string) => Promise<Uint8Array>;
  exec: (args: string[]) => Promise<number>;
  terminate: () => void;
};

async function loadStudioFfmpeg(signal: AbortSignal) {
  const base = "https://cdn.jsdelivr.net/npm";
  const load = (url: string) =>
    (Function("u", "return import(u)") as (u: string) => Promise<Record<string, unknown>>)(url);
  const [{ FFmpeg }, { fetchFile, toBlobURL }] = await Promise.all([
    load(`${base}/@ffmpeg/ffmpeg@0.12.15/dist/esm/index.js`),
    load(`${base}/@ffmpeg/util@0.12.2/dist/esm/index.js`),
  ]) as [
    { FFmpeg: new () => StudioFfmpeg },
    { fetchFile: (f: Blob) => Promise<Uint8Array>; toBlobURL: (url: string, type: string) => Promise<string> },
  ];
  const ffmpeg = new FFmpeg();
  const abort = () => ffmpeg.terminate();
  signal.addEventListener("abort", abort, { once: true });
  try {
    await ffmpeg.load({
      // The class worker MUST be same-origin: browsers refuse to
      // construct a Worker from the cross-origin jsDelivr script
      // ("Failed to construct 'Worker': ... cannot be accessed from
      // origin 'https://aenural.com'"). public/ffmpeg/worker.js is a
      // self-hosted single-file copy of the @ffmpeg/ffmpeg worker;
      // core/wasm below still stream from the CDN as blob URLs.
      classWorkerURL: `${window.location.origin}/ffmpeg/worker.js`,
      coreURL: await toBlobURL(`${base}/@ffmpeg/core@0.12.10/dist/esm/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${base}/@ffmpeg/core@0.12.10/dist/esm/ffmpeg-core.wasm`, "application/wasm"),
    });
    signal.throwIfAborted();
    return { ffmpeg, fetchFile, dispose: () => signal.removeEventListener("abort", abort) };
  } catch (error) {
    signal.removeEventListener("abort", abort);
    ffmpeg.terminate();
    throw error;
  }
}

/** Mux the newly rendered captioned video with EVERY non-video track from
 * the original file using packet copy only. Audio, subtitles, data and
 * attachment tracks (plus stream metadata, dispositions, chapters and
 * global metadata) are never decoded, converted, resampled or discarded;
 * only the video stream carries the burned captions and watermark. If the
 * requested container cannot hold the original tracks exactly (for
 * example DTS audio or ASS subtitles in MP4), the same packet copy is
 * written as MKV instead of altering any track. */
async function muxOriginalTracks(
  captioned: Blob,
  original: File,
  format: "mp4" | "webm",
  signal: AbortSignal,
  onProgress: (value: number) => void,
): Promise<Blob> {
  const { ffmpeg, fetchFile, dispose } = await loadStudioFfmpeg(signal);
  try {
    ffmpeg.on("progress", ({ progress }) =>
      onProgress(Math.max(92, Math.min(99, 92 + Math.floor(progress * 7)))));
    const captionedName = `captioned.${format}`;
    const originalName = `original.${studioFileExt(original.name) || "mkv"}`;
    await ffmpeg.writeFile(captionedName, await fetchFile(captioned));
    signal.throwIfAborted();
    await ffmpeg.writeFile(originalName, await fetchFile(original));
    signal.throwIfAborted();
    // Preserve the ORIGINAL timeline exactly. The captioned video is
    // rendered on the source timeline (its first frame may start after
    // 0, e.g. MKV video at 1.521s while audio starts at 0), and the
    // original tracks are packet-copied with their own start offsets.
    // Without -copyts, ffmpeg shifts EACH input so its own start_time
    // becomes 0, moving the video 1.521s earlier than the audio and
    // breaking A/V sync. -copyts keeps every timestamp as authored;
    // only a delay shared by ALL tracks is normalized away with one
    // uniform output shift, which cannot change relative sync.
    let normalizeOffset = 0;
    try {
      const { Input, BlobSource, ALL_FORMATS } = await import("mediabunny");
      const captionedInput = new Input({
        source: new BlobSource(captioned),
        formats: ALL_FORMATS,
      });
      const originalInput = new Input({
        source: new BlobSource(original),
        formats: ALL_FORMATS,
      });
      try {
        const starts: number[] = [];
        const captionedVideo = await captionedInput.getPrimaryVideoTrack();
        if (captionedVideo)
          starts.push(await captionedVideo.getFirstTimestamp());
        for (const track of await originalInput.getTracks())
          if (track.type !== "video")
            starts.push(await track.getFirstTimestamp());
        const earliest = Math.min(...starts);
        if (Number.isFinite(earliest) && earliest > 0.001)
          normalizeOffset = earliest;
      } finally {
        captionedInput.dispose();
        originalInput.dispose();
      }
    } catch {
      signal.throwIfAborted();
      normalizeOffset = 0;
    }
    const attempts: { ext: string; type: string }[] = [
      { ext: format, type: format === "mp4" ? "video/mp4" : "video/webm" },
      { ext: "mkv", type: "video/x-matroska" },
    ];
    for (const attempt of attempts) {
      const outputName = `output.${attempt.ext}`;
      const code = await ffmpeg.exec([
        "-y", "-copyts", "-i", captionedName, "-i", originalName,
        "-map", "0:v:0", "-map", "1", "-map", "-1:v",
        "-map_metadata", "1", "-map_chapters", "1",
        "-c", "copy",
        ...(normalizeOffset
          ? ["-output_ts_offset", (-normalizeOffset).toFixed(6)]
          : []),
        ...(attempt.ext === "mp4" ? ["-movflags", "+faststart"] : []),
        outputName,
      ]);
      signal.throwIfAborted();
      if (code === 0) {
        const data = await ffmpeg.readFile(outputName);
        if (data.byteLength) return new Blob([data as BlobPart], { type: attempt.type });
      }
    }
    throw new Error(
      "The original audio and subtitle tracks could not be preserved exactly in your browser. No altered export was created; download SRT/VTT instead.",
    );
  } finally {
    dispose();
    ffmpeg.terminate();
  }
}

async function convertLegacyToMp4(
  file: File,
  signal: AbortSignal,
  onProgress: (value: number) => void,
): Promise<File> {
  const { ffmpeg, fetchFile, dispose } = await loadStudioFfmpeg(signal);
  try {
    onProgress(1);
    ffmpeg.on("progress", ({ progress }) =>
      onProgress(Math.max(1, Math.min(99, Math.floor(progress * 100)))));
    const inputName = `input.${studioFileExt(file.name) || "video"}`;
    await ffmpeg.writeFile(inputName, await fetchFile(file));
    let code = await ffmpeg.exec(["-i", inputName, "-map", "0:v:0?", "-map", "0:a?", "-c", "copy", "-movflags", "+faststart", "output.mp4"]);
    if (code !== 0) {
      signal.throwIfAborted();
      code = await ffmpeg.exec(["-i", inputName, "-map", "0:v:0?", "-map", "0:a?",
        "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23",
        "-c:a", "aac", "-movflags", "+faststart", "output.mp4"]);
    }
    signal.throwIfAborted();
    if (code !== 0)
      throw new Error("This file could not be converted in your browser. Try a smaller file, or convert it to MP4 first.");
    const data = await ffmpeg.readFile("output.mp4");
    const name = file.name.replace(/\.[^.]+$/, "") + ".mp4";
    return new File([data as BlobPart], name, { type: "video/mp4" });
  } finally {
    dispose();
    ffmpeg.terminate();
  }
}

async function capturePoster(file: File, media: StudioMedia, signal: AbortSignal): Promise<string | undefined> {
  if (media.videoCodec === "audio") return undefined;
  try {
    const { Input, BlobSource, ALL_FORMATS, VideoSampleSink } = await import("mediabunny");
    const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
    try {
      const track = await input.getPrimaryVideoTrack();
      if (!track) return undefined;
      const sink = new VideoSampleSink(track);
      // One fixed timestamp can land on a black/undecodable frame (common in
      // MKV); try several points, then the first decodable sample.
      const times = [0.1, 0.5, 1, 2, media.duration * 0.1, media.duration / 2]
        .filter((t, i, all) => t >= 0 && t < media.duration && all.indexOf(t) === i);
      let sample = null as Awaited<ReturnType<typeof sink.getSample>>;
      for (const t of times) {
        sample = await sink.getSample(t).catch(() => null);
        if (sample) break;
      }
      if (!sample) {
        for await (const frame of sink.samples(0, Math.min(media.duration, 5))) { sample = frame; break; }
      }
      if (!sample) return undefined;
      try {
        const scale = Math.min(1, 1280 / Math.max(1, media.width));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(2, Math.round(media.width * scale));
        canvas.height = Math.max(2, Math.round(media.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return undefined;
        sample.draw(ctx, 0, 0, canvas.width, canvas.height);
        signal.throwIfAborted();
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
        return blob ? URL.createObjectURL(blob) : undefined;
      } finally { sample.close(); }
    } finally { input.dispose(); }
  } catch { signal.throwIfAborted(); return undefined; }
}

// Fallback poster from the playable preview URL itself (remuxed MP4 for MKV):
// seek the browser's own decoder to an early frame and snapshot it.
async function capturePosterFromUrl(url: string, media: StudioMedia, signal: AbortSignal): Promise<string | undefined> {
  if (media.videoCodec === "audio") return undefined;
  const video = document.createElement("video");
  video.muted = true; video.playsInline = true; video.preload = "auto"; video.src = url;
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), 8000);
      const done = (fn: () => void) => () => { clearTimeout(timer); fn(); };
      video.onloadeddata = done(resolve);
      video.onerror = done(() => reject(new Error("unplayable")));
      signal.addEventListener("abort", done(() => reject(new Error("aborted"))), { once: true });
    });
    if (!video.videoWidth) return undefined;
    const target = Math.min(0.5, Math.max(0, (video.duration || media.duration) / 4));
    if (target > 0.05) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 4000);
        video.onseeked = () => { clearTimeout(timer); resolve(); };
        try { video.currentTime = target; } catch { clearTimeout(timer); resolve(); }
      });
    }
    signal.throwIfAborted();
    const scale = Math.min(1, 1280 / Math.max(1, video.videoWidth));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(2, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(2, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob ? URL.createObjectURL(blob) : undefined;
  } catch { signal.throwIfAborted(); return undefined; }
  finally { video.removeAttribute("src"); video.load(); }
}

async function posterFor(file: File, media: StudioMedia, previewUrl: string, signal: AbortSignal) {
  return (await capturePoster(file, media, signal)) ?? capturePosterFromUrl(previewUrl, media, signal);
}

export async function prepareStudioFile(
  file: File,
  signal: AbortSignal,
  onProgress: (stage: string, value: number) => void,
): Promise<PreparedStudioFile> {
  validateStudioFile(file);
  if (needsLegacyConversion(file)) {
    onProgress("Converting to MP4", 0);
    const converted = await convertLegacyToMp4(file, signal, (value) =>
      onProgress("Converting to MP4", value));
    const media = await inspectStudioVideo(converted, signal);
    const convertedUrl = URL.createObjectURL(converted);
    return {
      file: converted,
      media,
      previewUrl: convertedUrl,
      posterUrl: await posterFor(converted, media, convertedUrl, signal),
      note: `${studioFileExt(file.name).toUpperCase()} converted to MP4 in your browser.`,
    };
  }
  const media = await inspectStudioVideo(file, signal);
  const previewUrl = URL.createObjectURL(file);
  if (isStudioAudioFile(file) || media.videoCodec === "audio")
    return { file, media, previewUrl, posterUrl: await posterFor(file, media, previewUrl, signal), note: "Audio file: captions work on the 16:9 stage." };
  if (!PREVIEW_TEST_EXTS.has(studioFileExt(file.name)))
    return { file, media, previewUrl, posterUrl: await posterFor(file, media, previewUrl, signal), note: "" };
  if (await previewPlayable(previewUrl, signal))
    return { file, media, previewUrl, posterUrl: await posterFor(file, media, previewUrl, signal), note: "" };
  if (file.size > PREVIEW_REMUX_MAX_BYTES)
    return {
      file, media, previewUrl, posterUrl: await posterFor(file, media, previewUrl, signal),
      note: "Preview is not available for this large file in your browser, but captions and export still work.",
    };
  try {
    onProgress("Preparing preview", 0);
    const blob = await remuxPreviewMp4(file, signal, (value) =>
      onProgress("Preparing preview", value), media.selectedAudioTrack);
    URL.revokeObjectURL(previewUrl);
    const remuxUrl = URL.createObjectURL(blob);
    return { file, media, previewUrl: remuxUrl, posterUrl: (await capturePosterFromUrl(remuxUrl, media, signal)) ?? (await capturePoster(file, media, signal)), note: "" };
  } catch {
    signal.throwIfAborted();
    return {
      file, media, previewUrl, posterUrl: await posterFor(file, media, previewUrl, signal),
      note: "Preview could not be prepared for this file, but captions and export still work.",
    };
  }
}

export async function exportStudioVideo(
  file: File,
  media: StudioMedia,
  captions: EditorDocument,
  style: StudioStyle,
  format: "mp4" | "webm",
  signal: AbortSignal,
  onProgress: (value: number) => void,
  alignment: StudioAlignment = [],
  watermark = false,
  settings: ExportSettings = {},
): Promise<Blob> {
  const issues = studioIssues(captions, media.duration);
  if (issues.length) throw new Error(issues[0]);
  validateStudioFile(file);
  validateStudioMedia(media);
  if (media.videoCodec === "audio")
    throw new Error("This is an audio file, so there is no video to export. Download the captions as SRT/VTT instead.");
  validateStudioStyle(style);
  signal.throwIfAborted();
  const {
    Input,
    BlobSource,
    ALL_FORMATS,
    Output,
    BufferTarget,
    Mp4OutputFormat,
    WebMOutputFormat,
    Conversion,
    Quality,
    canEncodeVideo,
  } = await import("mediabunny");
  const { width, height } = exportSize(media.width, media.height, settings.resolution),
    codec = format === "mp4" ? "avc" : "vp9",
    quality = new Quality({ bitrate: exportBitrate(width, height, settings.fps) });
  if (!(await canEncodeVideo(codec, { width, height, quality })))
    throw new Error(
      `Your browser cannot encode ${format.toUpperCase()} at this size. Try the other video format, or download SRT/VTT.`,
    );
  await loadStudioFonts(style, captions.cues);
  await document.fonts.ready;
  if (watermark) await ensureStudioWatermarkLogo();
  signal.throwIfAborted();
  const font = studioFont(style),
    reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    canvas.width = 0;
    canvas.height = 0;
    throw new Error("A video drawing surface could not be created.");
  }
  const input = new Input({
      source: new BlobSource(file),
      formats: ALL_FORMATS,
    }),
    target = new BufferTarget();
  const output = new Output({
    target,
    format:
      format === "mp4"
        ? new Mp4OutputFormat()
        : new WebMOutputFormat(),
  });
  let conversion: Awaited<ReturnType<typeof Conversion.init>> | undefined;
  async function stop() {
    if (conversion) {
      if (!["canceled", "done"].includes(conversion.state))
        await conversion.cancel();
    } else await output.cancel();
  }
  const cancel = () => {
    void stop().catch(() => {});
    input.dispose();
  };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    // Fail before allocating encoders when any speech interval cannot fit safely.
    const preflight = [...captions.cues]
      .sort((a, b) => (b.text?.length ?? 0) - (a.text?.length ?? 0))
      .slice(0, 24);
    for (let index = 0; index < preflight.length; index++) {
      const cue = preflight[index];
      signal.throwIfAborted();
      paintStudioCaptions(
        ctx,
        width,
        height,
        captions,
        cue.start! + Math.min(1, (cue.end! - cue.start!) / 2),
        style,
        font,
        reducedMotion,
        alignment,
        undefined,
        media.duration,
      );
      if (index % 16 === 15)
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
    target.on("write", ({ end }) => {
      if (end > STUDIO_LIMITS.outputBytes)
        throw new Error(
          "The exported video is too large for this browser to finish. Try exporting captions (SRT/VTT) instead.",
        );
    });
    conversion = await Conversion.init({
      input,
      output,
      tracks: "all",
      trim: { start: 0 },
      copy: { shiftTolerance: 0 },
      showWarnings: false,
      video: {
        codec,
        quality,
        width,
        height,
        fit: "fill",
        frameRate: settings.fps ?? 30,
        processedWidth: width,
        processedHeight: height,
        allowTransformationMetadata: false,
        hardwareAcceleration: "prefer-hardware",
        keyFrameInterval: 5,
        forceTranscode: true,
        process: (sample) => {
          signal.throwIfAborted();
          ctx.fillStyle = "#000";
          ctx.fillRect(0, 0, width, height);
          sample.draw(ctx, 0, 0, width, height);
          paintStudioCaptions(
            ctx,
            width,
            height,
            captions,
            sample.timestamp * 1000,
            style,
            font,
            reducedMotion,
            alignment,
            undefined,
            media.duration,
          );
          paintStudioWatermark(ctx, width, height, watermark);
          return canvas;
        },
      },
      // Intermediate render is video-only (captions + watermark). Every
      // original audio/subtitle/data/attachment track is packet-copied
      // back in by muxOriginalTracks below, exactly as it was.
      audio: { discard: true },
    });
    signal.throwIfAborted();
    if (!conversion.isValid || conversion.utilizedTracks.length < 1)
      throw new Error(
        "This video could not be rendered in your browser. Try the other export format, or download SRT/VTT.",
      );
    conversion.onProgress = (value) =>
      onProgress(Math.min(90, Math.floor(value * 90)));
    await conversion.execute();
    signal.throwIfAborted();
    if (!target.buffer?.byteLength)
      throw new Error("The encoder returned an empty video.");
    onProgress(92);
    const muxed = await muxOriginalTracks(
      new Blob([target.buffer], { type: format === "mp4" ? "video/mp4" : "video/webm" }),
      file,
      format,
      signal,
      onProgress,
    );
    signal.throwIfAborted();
    const check = new Input({
      source: new BlobSource(muxed),
      formats: ALL_FORMATS,
    });
    try {
      const video = await check.getPrimaryVideoTrack(),
        audio = await check.getAudioTracks(),
        originalVideo = await input.getPrimaryVideoTrack(),
        originalAudio = await input.getAudioTracks();
      const startsOf = async (
        tracks: (typeof audio)[number][],
        primary: typeof video,
      ) =>
        primary
          ? [
              await primary.getFirstTimestamp(),
              ...(await Promise.all(
                tracks.map((track) => track.getFirstTimestamp()),
              )),
            ]
          : [];
      const outputStarts = await startsOf(audio, video),
        originalStarts = await startsOf(originalAudio, originalVideo);
      // Compare timeline SPANS, not raw end timestamps: a delay
      // shared by every original track is normalized to start at 0
      // during the mux, which shifts the end by the same amount
      // without changing duration or sync.
      const outputSpan =
          (await check.computeDuration()) - Math.min(0, ...outputStarts),
        originalSpan =
          media.duration - Math.min(0, ...originalStarts);
      if (
        !video ||
        video.displayWidth !== width ||
        video.displayHeight !== height ||
        audio.length !== media.audioTracks ||
        Math.abs(outputSpan - originalSpan) > 0.15
      )
        throw new Error(
          "The exported video failed its dimension, audio track or duration check. No successful export was reported.",
        );
      // A/V sync check: the offset between the video start and each
      // audio start must be exactly what it was in the original file
      // (only captions + watermark were added). A uniform timeline
      // normalization is fine; a relative shift is not.
      if (originalVideo && originalAudio.length === audio.length) {
        for (let index = 0; index < audio.length; index++) {
          const originalOffset =
              originalStarts[0] - originalStarts[index + 1],
            offset = outputStarts[0] - outputStarts[index + 1];
          if (Math.abs(offset - originalOffset) > 0.15)
            throw new Error(
              "The exported video failed its audio/video sync check. No successful export was reported.",
            );
        }
      }
    } finally {
      check.dispose();
    }
    onProgress(100);
    return muxed;
  } catch (error) {
    await stop().catch(() => {});
    signal.throwIfAborted();
    throw error;
  } finally {
    signal.removeEventListener("abort", cancel);
    input.dispose();
    canvas.width = 0;
    canvas.height = 0;
  }
}

type VideoGap = { start: number; end: number };

/** Edit decision list export. Source-ordered cuts use a single decode pass.
 * Reordered clips use bounded source passes in output order, without caching media. */
export async function exportEditedStudioVideo(
  file: File,
  media: StudioMedia,
  captions: EditorDocument,
  style: StudioStyle,
  format: "mp4" | "webm",
  kept: readonly import("./studio-cleanup").KeptRange[],
  signal: AbortSignal,
  onProgress: (value: number) => void,
  alignment: StudioAlignment = [],
  watermark = false,
  options: StudioVisualOptions & ExportSettings & {
    audio?: StudioAudioSettings;
    audioGaps?: readonly AudioGap[];
    videoGaps?: readonly VideoGap[];
  } = {},
): Promise<Blob> {
  const last = kept.at(-1),
    total = last ? last.output + last.end - last.start : 0;
  const reordered = kept.some(
    (range, index) => index > 0 && range.start < kept[index - 1].end,
  );
  const videoGaps = (options.videoGaps ?? [])
    .filter(
      (gap) =>
        Number.isFinite(gap.start) &&
        Number.isFinite(gap.end) &&
        gap.end > gap.start,
    )
    .slice()
    .sort((a, b) => a.start - b.start)
    .reduce<VideoGap[]>((merged, gap) => {
      const previous = merged.at(-1);
      if (previous && gap.start <= previous.end)
        previous.end = Math.max(previous.end, gap.end);
      else merged.push({ ...gap });
      return merged;
    }, []);
  if (total < 100)
    throw new Error(
      "Keep at least 0.1 seconds of the source before exporting.",
    );
  const issues = studioIssues(captions, total / 1000, true);
  if (issues.length) throw new Error(issues[0]);
  validateStudioFile(file);
  validateStudioMedia(media);
  if (media.videoCodec === "audio")
    throw new Error("This is an audio file, so there is no video to export. Download the captions as SRT/VTT instead.");
  validateStudioStyle(style);
  signal.throwIfAborted();
  const {
    Input,
    BlobSource,
    ALL_FORMATS,
    Output,
    BufferTarget,
    Mp4OutputFormat,
    WebMOutputFormat,
    CanvasSource,
    VideoSampleSink,
    AudioBufferSink,
    AudioBufferSource,
    Quality,
    canEncodeVideo,
    canEncodeAudio,
  } = await import("mediabunny");
  const framing = options.framing ?? DEFAULT_FRAMING;
  const framed = options.social60
      ? { width: 1080, height: 1920 }
      : framingSize(media.width, media.height, framing);
  const { width, height } = exportSize(framed.width, framed.height, options.resolution);
  const fps: ExportFps = options.fps ?? (options.social60 ? 60 : 30);
  const videoCodec = format === "mp4" ? "avc" : "vp9",
    audioCodec = format === "mp4" ? "aac" : "opus";
  const quality = new Quality({ bitrate: exportBitrate(width, height, fps) });
  if (!(await canEncodeVideo(videoCodec, { width, height, quality })))
    throw new Error(
      `Your browser cannot encode ${format.toUpperCase()} at this size. Try the other format.`,
    );
  await loadStudioFonts(style, captions.cues);
  await document.fonts.ready;
  if (watermark) await ensureStudioWatermarkLogo();
  signal.throwIfAborted();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("A video drawing surface could not be created.");
  const font = studioFont(style),
    reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const input = new Input({
      source: new BlobSource(file),
      formats: ALL_FORMATS,
    }),
    target = new BufferTarget();
  const output = new Output({
    target,
    format:
      format === "mp4"
        ? new Mp4OutputFormat({ fastStart: "in-memory" })
        : new WebMOutputFormat(),
  });
  let stopping = false;
  const stop = () => {
    stopping = true;
    input.dispose();
    void output.cancel().catch(() => {});
  };
  const check = () => {
    signal.throwIfAborted();
    if (stopping) throw new Error("The encoder stopped.");
  };
  signal.addEventListener("abort", stop, { once: true });
  let jobs: Promise<void>[] = [];
  try {
    target.on("write", ({ end }) => {
      if (end > STUDIO_LIMITS.outputBytes)
        throw new Error(
          "The exported video is too large for this browser to finish. Try exporting captions (SRT/VTT) instead.",
        );
    });
    const videoTrack = await input.getPrimaryVideoTrack(),
      audioTracks = await input.getAudioTracks();
    if (!videoTrack || audioTracks.length !== media.audioTracks)
      throw new Error("The source tracks changed during export.");
    const videoSource = new CanvasSource(canvas, {
      codec: videoCodec,
      quality,
      hardwareAcceleration: "prefer-hardware",
      keyFrameInterval: 5,
    });
    output.addVideoTrack(videoSource);
    // Chromium variants can decode AAC but not encode it. Load the packaged
    // software encoder only if MP4 needs it, keeping WebM and native AAC lean.
    // Visual-only enhancements on the full, uncut timeline keep every
    // original track exact: render video-only, then packet-copy mux.
    // Cuts, gaps or explicit audio edits necessarily rebuild audio.
    const preserveOriginalTracks =
      kept.length === 1 &&
      kept[0].start <= 1 &&
      kept[0].output <= 1 &&
      Math.abs(total - media.duration * 1000) <= 150 &&
      !options.audioGaps?.length &&
      !videoGaps.length &&
      !(options.audio && hasStudioAudioEdits(options.audio));
    const tracks: {
      track: (typeof audioTracks)[number] | null;
      sampleRate: number;
      numberOfChannels: number;
    }[] = preserveOriginalTracks ? [] : audioTracks[media.selectedAudioTrack] ? [{
      track: audioTracks[media.selectedAudioTrack],
      sampleRate: audioTracks[media.selectedAudioTrack].sampleRate,
      numberOfChannels: audioTracks[media.selectedAudioTrack].numberOfChannels,
    }] : [];
    if (!tracks.length && options.audio?.music && options.audio.musicVolume > 0)
      tracks.push({ track: null, sampleRate: 48000, numberOfChannels: 2 });
    const audioConfigs = tracks.map(({ sampleRate, numberOfChannels }) => ({
      sampleRate: audioCodec === "opus" ? 48000 : sampleRate,
      numberOfChannels,
      bitrate: numberOfChannels > 2 ? 256_000 : 160_000,
    }));
    if (
      audioCodec === "aac" &&
      (
        await Promise.all(
          audioConfigs.map((config) => canEncodeAudio("aac", config)),
        )
      ).some((supported) => !supported)
    ) {
      const { registerAacEncoder } = await import("@mediabunny/aac-encoder");
      registerAacEncoder();
      check();
    }
    const audioSources = await Promise.all(
      audioConfigs.map(async (config) => {
        if (!(await canEncodeAudio(audioCodec, config)))
          throw new Error(
            `Your browser cannot encode all audio tracks in ${format.toUpperCase()}. Try the other format.`,
          );
        return new AudioBufferSource({
          codec: audioCodec,
          bitrate: config.bitrate,
          transform:
            audioCodec === "opus"
              ? { sampleRate: config.sampleRate }
              : undefined,
        });
      }),
    );
    for (const source of audioSources) output.addAudioTrack(source);
    check();
    await output.start();
    const progress = Array(tracks.length + 1).fill(0) as number[];
    const report = (index: number, ms: number) => {
      progress[index] = Math.max(progress[index], Math.min(ms, total));
      const value =
        progress.reduce((a, b) => a + b, 0) / progress.length / total;
      onProgress(Math.min(preserveOriginalTracks ? 90 : 99, Math.floor(value * (preserveOriginalTracks ? 90 : 100))));
    };
    const renderVideo = async () => {
      const sink = new VideoSampleSink(videoTrack),
        retimed = new VideoSampleSink(videoTrack);
      type Frame = NonNullable<Awaited<ReturnType<typeof sink.getSample>>>;
      type Range = (typeof kept)[number];
      let emitted = 0,
        decoded = 0,
        nextFrame = 0;
      async function emit(
        frame: Frame | null,
        range: Range,
        start: number,
        end: number,
      ) {
        if (end - start < 0.001) return;
        const firstTime = range.output + start - range.start,
          limit = firstTime + end - start;
        do {
          const time = Math.max(firstTime, (nextFrame * 1000) / fps);
          if (time >= limit - 0.00001) break;
          const span = Math.min(total - time, 1000 / fps, limit - time);
          const local = clipLook(options.finish, options.slots, time, total);
          ctx!.fillStyle = "#000";
          ctx!.fillRect(0, 0, width, height);
          if (frame) {
            const ramp = rampSource(options.finish, options.slots, time);
            const sample =
              ramp == null ? null : await retimed.getSample(ramp / 1000);
            try {
              if (ramp != null && !sample)
                throw Error(
                  "A speed ramp frame could not be read. Reset the ramp and try again.",
                );
              drawSource(
                ctx!,
                width,
                height,
                media.width,
                media.height,
                framing,
                local.fx,
                local.t,
                local.duration,
                (x, y, w, h) => (sample ?? frame).draw(ctx!, x, y, w, h),
              );
            } finally {
              sample?.close();
            }
          }
          const insert = options.finish?.insert;
          if (insert && time >= insert.start && time < insert.end)
            drawInsert(ctx!, await insert.frame(time));
          if (options.finish && options.slots)
            finishFrame(ctx!, time, options.finish, options.slots, framing);
          paintStudioScene(
            ctx!,
            width,
            height,
            captions,
            time,
            style,
            font,
            reducedMotion,
            alignment,
            { ...options, durationSeconds: total / 1000 },
          );
          paintStudioWatermark(ctx!, width, height, watermark);
          await videoSource.add(time / 1000, span / 1000);
          nextFrame++;
          emitted++;
          report(0, time + span);
          check();
        } while (true);
      }
      async function push(
        frame: Frame | null,
        range: Range,
        begin: number,
        finish: number,
      ) {
        let start = Math.max(range.start, begin);
        const end = Math.min(range.end, finish);
        if (end - start < 0.001) return;
        // Split frames at picture lift edges; none of the underlying source
        // picture can leak into a black range after a video-only edit.
        let lo = 0,
          hi = videoGaps.length;
        while (lo < hi) {
          const mid = (lo + hi) >>> 1;
          if (videoGaps[mid].end <= start) lo = mid + 1;
          else hi = mid;
        }
        for (
          let i = lo;
          i < videoGaps.length && videoGaps[i].start < end;
          i++
        ) {
          const gap = videoGaps[i];
          if (gap.start > start) await emit(frame, range, start, gap.start);
          const until = Math.min(gap.end, end);
          await emit(null, range, Math.max(gap.start, start), until);
          start = until;
        }
        await emit(frame, range, start, end);
      }

      if (reordered) {
        for (const range of kept) {
          let previous: Frame | null = null,
            cursor = range.start;
          try {
            check();
            previous = await sink.getSample(range.start / 1000);
            if (previous) decoded++;
            for await (const frame of sink.samples(
              range.start / 1000,
              range.end / 1000,
            )) {
              try {
                check();
                decoded++;
                const next = frame.timestamp * 1000;
                if (next > cursor) await push(previous, range, cursor, next);
                cursor = Math.max(cursor, next);
                previous?.close();
                previous = frame;
              } catch (error) {
                frame.close();
                throw error;
              }
            }
            await push(previous, range, cursor, range.end);
          } finally {
            previous?.close();
          }
        }
      } else {
        let previous: Frame | null = null,
          rangeIndex = 0;
        const endOfSource = kept.at(-1)!.end;
        async function pushSorted(
          frame: Frame | null,
          begin: number,
          finish: number,
        ) {
          while (rangeIndex < kept.length && kept[rangeIndex].end <= begin)
            rangeIndex++;
          for (
            let i = rangeIndex;
            i < kept.length && kept[i].start < finish;
            i++
          )
            await push(frame, kept[i], begin, finish);
        }
        try {
          for await (const frame of sink.samples(0, endOfSource / 1000)) {
            try {
              check();
              decoded++;
              const timestamp = frame.timestamp * 1000;
              if (previous)
                await pushSorted(
                  previous,
                  previous.timestamp * 1000,
                  timestamp,
                );
              else if (timestamp > 0) await pushSorted(null, 0, timestamp);
              previous?.close();
              previous = frame;
            } catch (error) {
              frame.close();
              throw error;
            }
          }
          if (previous)
            await pushSorted(previous, previous.timestamp * 1000, endOfSource);
        } finally {
          previous?.close();
        }
      }
      if (!decoded) throw new Error("No decoded video frames were found.");
      if (!emitted) throw new Error("The selected cuts leave no video frames.");
      videoSource.close();
    };
    const renderAudio = async (
      {
        track,
        sampleRate: rate,
        numberOfChannels: channels,
      }: (typeof tracks)[number],
      index: number,
    ) => {
      const audioSource = audioSources[index];
      // Fades/music are timed against the edited output, never a
      // caller-supplied source duration: override seconds with the
      // kept total. Clip gain/mute arrives as audioGaps (source-time
      // ranges) and is masked per kept interval in push() below.
      const mixer =
        options.audio || options.audioGaps?.length
          ? createStudioAudioProcessor(
              { ...(options.audio ?? DEFAULT_STUDIO_AUDIO), seconds: total / 1000 },
              { rate, channels, primary: index === 0 },
            )
          : null;
      const intervals = kept.map((r) => ({
        start: Math.round((r.start * rate) / 1000),
        end: Math.round((r.end * rate) / 1000),
        output: Math.round((r.output * rate) / 1000),
        finish: Math.round(((r.output + r.end - r.start) * rate) / 1000),
      }));
      const endOfOutput = Math.round((total * rate) / 1000);
      let cursor = 0,
        rangeIndex = 0;
      const empty = (length: number) =>
        new AudioBuffer({
          length,
          numberOfChannels: channels,
          sampleRate: rate,
        });
      async function fill(until: number) {
        while (cursor < until) {
          check();
          const length = Math.min(32768, until - cursor);
          await audioSource.add(
            mixer ? mixer.empty(length, cursor) : empty(length),
          );
          cursor += length;
        }
      }
      if (track) {
        const sink = new AudioBufferSink(track);
        type Item = NonNullable<Awaited<ReturnType<typeof sink.getBuffer>>>;
        async function push(item: Item, r: (typeof intervals)[number]) {
          check();
          if (
            item.buffer.sampleRate !== rate ||
            item.buffer.numberOfChannels !== channels
          )
            throw new Error("The audio track changes format mid-video.");
          const head = Math.round(item.timestamp * rate),
            tail = head + item.buffer.length;
          const from = Math.max(head, r.start),
            until = Math.min(tail, r.end);
          if (from >= until) return;
          const out = r.output + from - r.start;
          await fill(Math.min(r.finish, out));
          const skip = Math.max(0, cursor - out),
            length = Math.min(until - from - skip, r.finish - cursor);
          if (length <= 0) return;
          const buf = empty(length);
          const fade = Math.min(
            Math.round(rate * 0.003),
            Math.floor((r.end - r.start) / 2),
          );
          for (let ch = 0; ch < channels; ch++) {
            const samples = buf.getChannelData(ch);
            samples.set(
              item.buffer
                .getChannelData(ch)
                .subarray(from - head + skip, from - head + skip + length),
            );
            for (let k = 0; k < length && fade > 0; k++) {
              const pos = from + skip + k;
              samples[k] *= Math.min(
                1,
                (pos - r.start) / fade,
                (r.end - 1 - pos) / fade,
              );
            }
          }
          const mask = options.audioGaps?.length
            ? sourceAudioMask(options.audioGaps, from + skip, length, rate)
            : undefined;
          mixer?.process(buf, cursor, mask);
          await audioSource.add(buf);
          cursor += length;
          report(index + 1, (cursor / rate) * 1000);
        }
        if (reordered) {
          for (const r of intervals) {
            check();
            await fill(r.output);
            const leading = await sink.getBuffer(r.start / rate);
            if (leading && Math.round(leading.timestamp * rate) < r.start)
              await push(leading, r);
            for await (const item of sink.buffers(r.start / rate, r.end / rate))
              await push(item, r);
            await fill(r.finish);
          }
        } else {
          for await (const item of sink.buffers()) {
            check();
            const head = Math.round(item.timestamp * rate),
              tail = head + item.buffer.length;
            while (
              rangeIndex < intervals.length &&
              intervals[rangeIndex].end <= head
            )
              rangeIndex++;
            if (rangeIndex === intervals.length) break;
            for (
              let j = rangeIndex;
              j < intervals.length && intervals[j].start < tail;
              j++
            )
              await push(item, intervals[j]);
          }
        }
      }
      await fill(endOfOutput);
      report(index + 1, total);
      audioSource.close();
    };
    jobs = [renderVideo(), ...tracks.map(renderAudio)];
    await Promise.all(jobs);
    check();
    await output.finalize();
    check();
    if (!target.buffer?.byteLength)
      throw new Error("The encoder returned an empty video.");
    const rendered = new Blob([target.buffer], {
      type: format === "mp4" ? "video/mp4" : "video/webm",
    });
    const finalBlob = preserveOriginalTracks
      ? await muxOriginalTracks(rendered, file, format, signal, onProgress)
      : rendered;
    check();
    const verified = new Input({
      source: new BlobSource(finalBlob),
      formats: ALL_FORMATS,
    });
    try {
      const video = await verified.getPrimaryVideoTrack(),
        audio = await verified.getAudioTracks();
      const duration = await verified.computeDuration();
      if (
        !video ||
        video.displayWidth !== width ||
        video.displayHeight !== height ||
        audio.length !== (preserveOriginalTracks ? media.audioTracks : tracks.length) ||
        Math.abs(duration - total / 1000) > 0.15
      )
        throw new Error(
          "The edited export did not pass its dimension, audio track and duration checks.",
        );
      for (const track of [video, ...audio]) {
        // A track may legitimately start after 0 (its original start
        // offset is preserved for A/V sync); what must match the
        // output timeline is its end timestamp, and it must not
        // start before the timeline or after it ends.
        const first = await track.getFirstTimestamp();
        if (
          first < -0.15 ||
          first > total / 1000 + 0.15 ||
          Math.abs((await track.computeDuration()) - total / 1000) > 0.15
        )
          throw new Error("An edited track did not match the output timeline.");
      }
    } finally {
      verified.dispose();
    }
    check();
    onProgress(100);
    return finalBlob;
  } catch (error) {
    stop();
    await Promise.allSettled(jobs);
    signal.throwIfAborted();
    throw error;
  } finally {
    signal.removeEventListener("abort", stop);
    input.dispose();
    canvas.width = 0;
    canvas.height = 0;
  }
}
