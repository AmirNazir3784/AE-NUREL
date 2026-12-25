"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Icon } from "@/components/ui/icon";
import {
  DEFAULT_COMPRESSION_SETTINGS, compressionPlan, compressedFilename, formatVideoBytes, planCompressionLimits, validateCompressionFile,
  type CompressionMedia, type CompressionMode, type CompressionSettings, type PlanCompressionLimits,
} from "./compression-core";
import { usePlanTier } from "@/features/membership/plan-client";
import { VIDEO_FREE_DAILY_LIMIT, dailyRemaining, dailyUsed, localStorageQuotaStore, recordDailyUse } from "@/lib/plan-limits";
import type { CompressionProgress } from "./compression-media";
import styles from "./video-compressor.module.css";
import { compressorProfiles, validateProfileInput, type CompressorProfile } from "./compressor-profiles";

type Result = { blob: Blob; url: string; filename: string; width: number; height: number; seconds: number };
const modes: { id: CompressionMode; title: string; description: string }[] = [
  { id: "balanced", title: "Balanced", description: "A good place to start" },
  { id: "small", title: "Smaller file", description: "More room to share" },
  { id: "quality", title: "Higher quality", description: "Keep more fine detail" },
  { id: "target", title: "Target a size", description: "Set your own MB budget" },
];

function durationLabel(seconds: number) {
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;
}

export function VideoCompressor({ tenMB = false, profile, minimal = false }: { tenMB?: boolean; profile?: CompressorProfile; minimal?: boolean }) {
  const compact = minimal || tenMB || !!profile;
  const preset = profile ? compressorProfiles[profile] : undefined;
  const fileInput = useRef<HTMLInputElement>(null);
  const sequence = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const urls = useRef({ source: "", result: "" });
  const [file, setFile] = useState<File | null>(null);
  const [media, setMedia] = useState<CompressionMedia | null>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [settings, setSettings] = useState<CompressionSettings>(() => tenMB ? { ...DEFAULT_COMPRESSION_SETTINGS, mode: "target", targetMB: 10 } : preset?.initial ?? DEFAULT_COMPRESSION_SETTINGS);
  const [result, setResult] = useState<Result | null>(null);
  const [preview, setPreview] = useState<"original" | "compressed">("original");
  const [busy, setBusy] = useState<"inspecting" | "compressing" | null>(null);
  const [progress, setProgress] = useState<CompressionProgress | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dragging, setDragging] = useState(false);
  const { tier, limitsApply } = usePlanTier();
  const tierLimits: PlanCompressionLimits | null = limitsApply ? planCompressionLimits(tier) : null;
  const [videosUsed, setVideosUsed] = useState(() => dailyUsed(localStorageQuotaStore(), "video"));
  const [limitHit, setLimitHit] = useState(false);

  // When the plan resolves to Free, drop the Premium-only quality mode.
  // (Render-phase adjustment: the documented way to respond to a value
  // change without an effect.)
  const [prevPlan, setPrevPlan] = useState({ limitsApply, tier });
  if (prevPlan.limitsApply !== limitsApply || prevPlan.tier !== tier) {
    setPrevPlan({ limitsApply, tier });
    if (limitsApply && tier === "free") setSettings(previous => (previous.mode === "quality" ? { ...previous, mode: "balanced" } : previous));
  }

  useEffect(() => () => {
    sequence.current++;
    controller.current?.abort();
    if (urls.current.source) URL.revokeObjectURL(urls.current.source);
    if (urls.current.result) URL.revokeObjectURL(urls.current.result);
  }, []);

  let plan: ReturnType<typeof compressionPlan> | null = null;
  let planError = "";
  if (media) {
    try { plan = compressionPlan(media, settings, tierLimits); }
    catch (failure) { planError = failure instanceof Error ? failure.message : "Check your settings."; }
  }

  function clearResult() {
    if (urls.current.result) URL.revokeObjectURL(urls.current.result);
    urls.current.result = "";
    setResult(null);
    setPreview("original");
  }

  function changeSettings(patch: Partial<CompressionSettings>) {
    clearResult();
    setSettings(previous => ({ ...previous, ...patch, ...(preset?.format ? { format: preset.format } : {}), ...(tenMB ? { mode: "target" as const, targetMB: 10 } : {}) }));
    setError("");
    setNotice("");
    setLimitHit(false);
  }

  async function chooseFile(candidate: File) {
    setDragging(false);
    try { validateCompressionFile(candidate, tierLimits?.inputBytes); validateProfileInput(candidate.name, profile); }
    catch (failure) { setError(failure instanceof Error ? failure.message : "Choose a supported video."); return; }
    const operation = ++sequence.current;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    setBusy("inspecting"); setError(""); setNotice(""); setProgress(null); setLimitHit(false);
    try {
      const { inspectCompressionVideo } = await import("./compression-media");
      const inspected = await inspectCompressionVideo(candidate, abort.signal, tierLimits);
      if (operation !== sequence.current) return;
      clearResult();
      if (urls.current.source) URL.revokeObjectURL(urls.current.source);
      const url = URL.createObjectURL(candidate);
      urls.current.source = url;
      setFile(candidate); setMedia(inspected); setSourceUrl(url);
      setNotice("Video ready. Choose your settings, then compress.");
    } catch (failure) {
      if (!abort.signal.aborted && operation === sequence.current) setError(failure instanceof Error ? failure.message : "The video could not be opened. Try another browser-supported file.");
    } finally {
      if (operation === sequence.current) { setBusy(null); controller.current = null; }
    }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (selected) void chooseFile(selected);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault(); setDragging(false);
    const files = event.dataTransfer.files;
    if (files.length !== 1) { setError("Add one video at a time."); return; }
    void chooseFile(files[0]);
  }

  function cancel() {
    sequence.current++;
    controller.current?.abort(); controller.current = null;
    setBusy(null); setProgress(null); setError("");
    setNotice("Cancelled. Your original video has not changed.");
  }

  function reset() {
    cancel(); clearResult();
    if (urls.current.source) URL.revokeObjectURL(urls.current.source);
    urls.current.source = "";
    setFile(null); setMedia(null); setSourceUrl(""); setNotice("");
  }

  async function compress() {
    if (!file || !media || !plan || busy) return;
    if (limitsApply && tier === "free" && dailyUsed(localStorageQuotaStore(), "video") >= VIDEO_FREE_DAILY_LIMIT) {
      setError("You've used your 3 free videos today.");
      setLimitHit(true);
      return;
    }
    const operation = ++sequence.current;
    const abort = new AbortController(); controller.current = abort;
    clearResult(); setBusy("compressing"); setError(""); setNotice(""); setLimitHit(false);
    if (limitsApply && tier === "free") setVideosUsed(recordDailyUse(localStorageQuotaStore(), "video"));
    setProgress({ pass: 1, percent: null, phase: "preparing" });
    try {
      const { compressVideo } = await import("./compression-media");
      const output = await compressVideo(file, media, settings, abort.signal, value => {
        if (operation === sequence.current) setProgress(previous => previous?.percent === value.percent && previous.phase === value.phase && previous.pass === value.pass ? previous : value);
      }, tierLimits);
      if (operation !== sequence.current) return;
      const url = URL.createObjectURL(output.blob); urls.current.result = url;
      setResult({ ...output, url, filename: compressedFilename(file.name, settings.format) });
      setPreview("compressed"); setNotice("Compression complete. Preview and download your video.");
    } catch (failure) {
      if (!abort.signal.aborted && operation === sequence.current) setError(failure instanceof Error ? failure.message : "Compression could not finish in this browser. Try a smaller resolution.");
    } finally {
      if (operation === sequence.current) { setBusy(null); setProgress(null); controller.current = null; }
    }
  }

  const saved = file && result ? (1 - result.blob.size / file.size) * 100 : 0;
  const stage = busy === "inspecting" ? "Checking your video…" : progress?.phase === "preparing" ? "Preparing your video…" : progress?.phase === "finishing" ? "Finishing and checking the file…" : "Compressing, please wait…";

  return <section data-profile={profile} className={`${styles.workspace}${compact ? " " + styles.compact : ""}`} data-empty={compact && !file || undefined} aria-label="Video compressor workspace" aria-busy={!!busy}>
    <input ref={fileInput} className={styles.fileInput} type="file" accept={preset?.accept ?? ".mp4,.m4v,.mov,.webm,.mkv"} aria-label="Choose video file" onChange={onFileChange} />
    <div className={styles.mainPanel}>
      {file && <div className={styles.panelHead}><span><Icon name="video" size={18} /> Your video</span><span className={styles.localBadge}><i /> Original preserved</span></div>}
      {!file ? <div className={`${styles.dropzone} upload-zone ${dragging ? styles.dragging : ""}`} role="region" aria-label="Video file drop area" onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop}>
        <span className={`${styles.uploadIcon} upload-icon`}><Icon name="upload" size={29} /></span>
        <h2 className="upload-title">Drop your video file here</h2>
        <p className={`upload-description ${profile === "whatsapp" || profile === "mov" ? styles.description : ""}`}>or click to select file from your device</p>
        {(profile === "whatsapp" || profile === "mov") && <p className={styles.limitText}>{limitsApply && tier === "free" ? "Up to 100 MB · 20 minutes" : "Up to 500 MB · 20 minutes"}</p>}
        <div className="upload-formats">{(preset ? preset.accept.split(",") : [".mp4", ".mov", ".m4v", ".webm", ".mkv"]).map(format => <span key={format}>{format.replace(".", "").toUpperCase()}</span>)}</div>
        <button className={`${styles.primary} button button-primary`} type="button" onClick={() => fileInput.current?.click()}>Upload Video File <Icon name="upload" size={18} /></button>
        {profile !== "whatsapp" && profile !== "mov" && <small className="upload-note">{limitsApply && tier === "free" ? `Up to 100 MB · 20 minutes · 1080p input · ${dailyRemaining(VIDEO_FREE_DAILY_LIMIT, videosUsed)} of 3 free videos left today` : "Up to 500 MB · 20 minutes · 4K input"}</small>}
      </div> : <>
        <div className={styles.fileRow}><div><strong title={file.name}>{file.name}</strong><span>{formatVideoBytes(file.size)} · {media ? durationLabel(media.duration) : ""}</span></div><button type="button" className={styles.textButton} onClick={() => fileInput.current?.click()}>Change video</button><button type="button" className={styles.iconButton} aria-label="Remove video" onClick={reset}><Icon name="close" size={18} /></button></div>
        <div className={styles.previewToolbar}><div role="group" aria-label="Video preview"><button type="button" aria-pressed={preview === "original"} onClick={() => setPreview("original")}>Original</button><button type="button" disabled={!result} aria-pressed={preview === "compressed"} onClick={() => setPreview("compressed")}>Compressed</button></div><span>{preview === "compressed" && result ? `${result.width} × ${result.height}` : media ? `${media.width} × ${media.height}` : ""}</span></div>
        <div className={styles.videoStage}><video key={preview === "compressed" && result ? result.url : sourceUrl} src={preview === "compressed" && result ? result.url : sourceUrl} controls playsInline preload="metadata" aria-label={`${preview === "compressed" ? "Compressed" : "Original"} video preview`} /></div>
        <div className={styles.mediaFacts}><span><Icon name="clock" size={16} /> {media ? durationLabel(media.duration) : ""}</span><span><Icon name="monitor" size={16} /> {media?.videoCodec.toUpperCase()}</span><span><Icon name={media?.audioTracks ? "volume" : "volume-off"} size={16} /> {media?.audioCodec ? media.audioCodec.toUpperCase() + " audio" : "No audio track"}</span></div>
      </>}
      {busy && <div className={styles.progressPanel} role="status" aria-live="polite"><div><strong>{stage}</strong><span>{progress?.pass === 2 ? "Pass 2 · " : ""}{progress?.percent !== null && progress?.percent !== undefined ? `${progress.percent}%` : ""}</span></div><progress max={100} value={progress?.percent ?? undefined} aria-label={stage} /><button type="button" className={styles.textButton} onClick={cancel}>Cancel {busy === "inspecting" ? "loading" : "compression"}</button></div>}
      {error && <p className={styles.error} role="alert"><Icon name="warning" size={18} />{error}</p>}
      {limitHit && <p className={styles.notice} role="status"><a href="/checkout?product=source-window">Upgrade to Premium for unlimited videos</a></p>}
      {!busy && notice && <p className={styles.notice} role="status">{notice}</p>}
      {tenMB && file && file.size <= 10_000_000 && !busy && !result && <p className={styles.notice}>Already under 10 MB. <a href={sourceUrl} download={file.name}>Download original</a> or compress a copy.</p>}
      {result && file && <div className={styles.result}>
        {settings.mode === "target" && <p className={styles.notice}><strong>{settings.targetMB} MB limit passed.</strong> {result.blob.size.toLocaleString("en-US")} / {Math.floor(settings.targetMB * 1_000_000).toLocaleString("en-US")} bytes · {formatVideoBytes(settings.targetMB * 1_000_000 - result.blob.size)} below the limit.</p>}
        <div className={styles.resultHeading}><div><span className={styles.eyebrow}>YOUR RESULT</span><h2>{saved > 0 ? "Ready to share." : "Your converted video is ready."}</h2></div><span className={saved > 0 ? styles.savings : styles.larger}>{saved > 0 ? `${saved.toFixed(0)}% smaller` : "Larger than original"}</span></div>
        <div className={styles.comparison}><div><span>Original <b>{formatVideoBytes(file.size)}</b></span><div><i style={{ width: `${file.size / Math.max(file.size, result.blob.size) * 100}%` }} /></div></div><div><span>Compressed <b>{formatVideoBytes(result.blob.size)}</b></span><div><i className={styles.resultBar} style={{ width: `${result.blob.size / Math.max(file.size, result.blob.size) * 100}%` }} /></div></div></div>
        {saved <= 0 && <p className={styles.notice}>This source was already efficiently encoded. Try Smaller file or a lower resolution to reduce it further.</p>}
        <div className={styles.downloadRow}><a className={styles.primary} href={result.url} download={result.filename}><Icon name="download" size={18} />Download {settings.format.toUpperCase()}</a><span>{result.width} × {result.height} · {result.seconds.toFixed(1)}s processing<br />{settings.keepAudio && media?.audioTracks ? "Audio retained" : "No audio"} · No watermark</span></div>
      </div>}
    </div>

    {(!compact || file) && <aside className={styles.settingsPanel} aria-label="Compression settings">
      <div className={styles.settingsHeading}>{compact ? <h2>Settings</h2> : <><span className={styles.eyebrow}>MAKE IT YOURS</span><h2>Smaller, your way.</h2><p>Start with a preset. Fine-tune the details.</p></>}</div>
      <fieldset disabled={!!busy} className={styles.settingsFields}>
        <legend className={styles.srOnly}>Compression settings</legend>
        {tenMB ? <div className={styles.estimate}><span>MAXIMUM FILE SIZE</span><strong>10 MB</strong><small>10,000,000 bytes. Output size is checked.</small></div> : <><span className={styles.label}>Compression mode</span>
        <div className={styles.modes} role="group" aria-label="Compression mode">{modes.map(mode => <button key={mode.id} type="button" disabled={limitsApply && tier === "free" && mode.id === "quality"} aria-pressed={settings.mode === mode.id} onClick={() => changeSettings({ mode: mode.id })}><span>{mode.title}{limitsApply && tier === "free" && mode.id === "quality" ? " · Premium" : ""}</span>{!compact && <small>{mode.description}</small>}<i aria-hidden="true">{settings.mode === mode.id ? <Icon name="check" size={13} /> : null}</i></button>)}</div>
        {settings.mode === "target" && <div className={styles.target}><label className={styles.label} htmlFor="compression-target">Target file size (MB)</label><div><input id="compression-target" type="number" min="0.1" max="250" step="0.1" value={settings.targetMB || ""} onChange={event => changeSettings({ targetMB: event.target.valueAsNumber || 0 })} /><span>MB</span></div><div className={styles.quickTargets}>{[5, 10, 25].map(size => <button key={size} type="button" aria-pressed={settings.targetMB === size} onClick={() => changeSettings({ targetMB: size })}>{size} MB</button>)}</div></div>}</>}
        <div className={styles.selects}><label>Resolution<select aria-label="Resolution" value={settings.resolution} onChange={event => changeSettings({ resolution: event.target.value as CompressionSettings["resolution"] })}><option value="original">Keep source size</option><option value="1080">{compact ? "1080p" : "1080p · more detail"}</option><option value="720">{compact ? "720p" : "720p · balanced"}</option><option value="480">{compact ? "480p" : "480p · smaller"}</option></select></label><label>Output format<select aria-label="Output format" disabled={!!preset?.format} value={settings.format} onChange={event => changeSettings({ format: event.target.value as CompressionSettings["format"] })}><option value="mp4">{compact ? "MP4" : "MP4 · H.264"}</option>{!preset?.format && <option value="webm">WebM</option>}</select></label></div>
        <small className={styles.hint}>{compact ? "Aspect ratio kept. No upscaling." : "Your video keeps its aspect ratio and is never upscaled."}</small>
        {profile === "mov" && <small className={styles.hint}>Supported codecs only. ProRes is not supported.</small>}
        <label className={styles.audio}><span><Icon name={settings.keepAudio ? "volume" : "volume-off"} size={19} /><span>Keep sound{(!compact || media && !media.audioTracks) && <small>{media && !media.audioTracks ? "This video has no audio track" : "Uncheck to create a silent video"}</small>}</span></span><input type="checkbox" checked={settings.keepAudio} disabled={!!media && !media.audioTracks} onChange={event => changeSettings({ keepAudio: event.target.checked })} /></label>
      </fieldset>
      <div className={styles.estimate}><span>ESTIMATED OUTPUT</span><strong>{plan ? `About ${formatVideoBytes(plan.estimatedBytes)}` : media ? "Adjust your settings" : "Choose a video"}</strong><small>{plan ? `${plan.width} × ${plan.height} · ${settings.format.toUpperCase()}${compact ? "" : " · actual size checked after compression"}` : media ? "Check the message below to calculate a new estimate." : "See the estimated size before you start."}</small></div>
      {planError && <p className={styles.error} role="alert">{planError}</p>}
      <button className={`${styles.primary} ${styles.compressButton}`} type="button" disabled={!file || !plan || !!busy} onClick={() => void compress()}><Icon name="video" size={18} />{busy === "compressing" ? "Compressing…" : tenMB ? "Compress to 10 MB" : "Compress video"}<Icon name="arrow" size={18} /></button>
      <p className={styles.privateNote}><Icon name="shield" size={15} />{limitsApply && tier === "free" ? "Free plan · 3 videos a day · No watermark" : limitsApply ? "Premium · Unlimited videos · No watermark" : "Free to use. No account or watermark."}</p>
    </aside>}
  </section>;
}
