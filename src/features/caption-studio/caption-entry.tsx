"use client";

import { useEffect, useId, useRef, useState, type ComponentType } from "react";
import { Icon } from "@/components/ui/icon";
import { FocusedToolContent } from "./inspector-ui";
import { LongVideoClipMaker } from "./long-video-clip-maker";
import { STUDIO_ACCEPT, validateStudioFile } from "./studio-limits";
import type { VideoFraming } from "./studio-framing";
import { IMG_caec6ca6 as demo } from "@/components/home/home-v4-images";
import css from "./caption-entry.module.css";

type Workflow = "captions" | "burn";
type EditorProps = { autoSpeech?: boolean; transcriptionAvailable?: boolean; embedded?: boolean; initialFile?: File; accessEnabled?: boolean; freeFeatures?: boolean; initialProjectId?: string; initialFraming?: VideoFraming; workflow?: Workflow };
const features = [
  ["AI Captions", "Fast, editable, word timing"],
  ["Silence + Filler Removal", "Cut pauses, um, uh, you know"],
  ["Translation", "Captions in another language"],
  ["Speakers + Chapters", "Labels and YouTube chapters"],
] as const;

export function CaptionEntry({ transcriptionAvailable, projectId, accessEnabled = true, freeFeatures = false, workflow = "captions" }: {
  transcriptionAvailable: boolean; projectId?: string; accessEnabled?: boolean; freeFeatures?: boolean; workflow?: Workflow;
}) {
  const [editor, setEditor] = useState<{ View: ComponentType<EditorProps>; file: File; framing?: VideoFraming }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [clipOpen, setClipOpen] = useState(false);
  const [autoSpeech, setAutoSpeech] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  const demoVideo = useRef<HTMLVideoElement>(null);

  // Respect reduced-motion: keep the poster frame instead of playing.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) demoVideo.current?.pause();
  }, []);
  const opening = useRef(false);
  const depth = useRef(0);
  const uid = useId();

  async function openVideo(file: File, framing?: VideoFraming) {
    if (opening.current) return;
    opening.current = true;
    setLoading(true);
    setError("");
    try {
      const { CaptionStudio } = await import("./caption-studio");
      setEditor({ View: CaptionStudio, file, framing });
    } catch {
      setError("Couldn’t open the editor. Choose your video to try again.");
    } finally {
      opening.current = false;
      setLoading(false);
    }
  }

  function select(files: FileList | null) {
    if (opening.current) return;
    if (!files?.length) return;
    if (files.length !== 1) { setError("Choose one video at a time."); return; }
    try {
      validateStudioFile(files[0]);
      void openVideo(files[0]);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Choose a supported video.");
    }
  }

  if (editor) {
    const { View, file, framing } = editor;
    return <View autoSpeech={autoSpeech} embedded transcriptionAvailable={transcriptionAvailable} initialFile={file} initialFraming={framing}
      accessEnabled={accessEnabled} freeFeatures={freeFeatures} initialProjectId={accessEnabled ? projectId : undefined} workflow={workflow} />;
  }

  const captions = workflow === "captions";
  const showClipMaker = captions && !projectId;
  return (
    <section className={css.front} aria-label={captions ? "Caption Studio" : "Burn subtitles"}>
      <div className={css.card}>
        <figure className={css.demo} aria-hidden="true" data-nosnippet>
          {/* Same demo video as the homepage "What does" section, with a
              normal word-by-word caption highlight animation over it. */}
          <video ref={demoVideo} src="/home/caption-studio-demo.mp4" poster={demo}
            autoPlay muted loop playsInline preload="metadata" tabIndex={-1} />
          <div className={css.demoCaption}>
            <span className={`${css.demoLine} ${css.demoLine1} ${css.presetBeast}`}><i>Create</i> <i>effortless</i> <i>captions</i> <i>in</i> <i>seconds</i></span>
            <span className={`${css.demoLine} ${css.demoLine2} ${css.presetWarm}`}><i>Style</i> <i>every</i> <i>word</i> <i>your</i> <i>way</i></span>
            <span className={`${css.demoLine} ${css.demoLine3} ${css.presetBold}`}><i>Export</i> <i>SRT,</i> <i>VTT</i> <i>or</i> <i>video</i> <i>instantly</i></span>
            <span className={`${css.demoLine} ${css.demoLine4} ${css.presetPodcast}`}><i>Create</i> <i>effortless</i> <i>captions</i> <i>in</i> <i>seconds</i></span>
            <span className={`${css.demoLine} ${css.demoLine5} ${css.presetMarker}`}><i>Style</i> <i>every</i> <i>word</i> <i>your</i> <i>way</i></span>
            <span className={`${css.demoLine} ${css.demoLine6} ${css.presetTypewriter}`}><i>Export</i> <i>SRT,</i> <i>VTT</i> <i>or</i> <i>video</i> <i>instantly</i></span>
            <span className={`${css.demoLine} ${css.demoLine7} ${css.presetPop}`}><i>Create</i> <i>effortless</i> <i>captions</i> <i>in</i> <i>seconds</i></span>
          </div>
        </figure>

        <div className={css.drop}
          data-dragging={dragging || undefined}
          aria-busy={loading}
          onDragEnter={event => {
            event.preventDefault();
            if (!loading && event.dataTransfer.types.includes("Files")) {
              depth.current += 1;
              setDragging(true);
            }
          }}
          onDragOver={event => {
            event.preventDefault();
            event.dataTransfer.dropEffect = !loading && event.dataTransfer.types.includes("Files") ? "copy" : "none";
          }}
          onDragLeave={() => {
            depth.current = Math.max(0, depth.current - 1);
            if (!depth.current) setDragging(false);
          }}
          onDrop={event => {
            event.preventDefault();
            depth.current = 0;
            setDragging(false);
            select(event.dataTransfer.files);
          }}>
          <input ref={input} hidden type="file" accept={STUDIO_ACCEPT} disabled={loading}
            onChange={event => { select(event.currentTarget.files); event.currentTarget.value = ""; }} />
          <span className={css.uploadIcon}><Icon name="upload" size={21} /></span>
          <div className={css.dropText}>
            <h2>{captions ? "Upload a video or audio" : "Upload a video to add subtitles"}</h2>
            <p id={`${uid}-hint`}>Drop a clip here, or choose a file from your device.</p>
          </div>
          <ul className={css.formats} aria-label="Accepted formats">
            {["MP4", "MKV", "MOV", "WEBM", "AVI", "WMV", "FLV", "MPEG", "TS", "MP3"].map(format => <li key={format}>{format}</li>)}
          </ul>
          <button className={css.choose} type="button" disabled={loading} aria-describedby={`${uid}-hint`}
            onClick={() => input.current?.click()}>Choose file <Icon name="upload" size={16} /></button>
          {loading && <p className={css.feedback} role="status">Opening your video editor…</p>}
          {error && <p className={css.error} role="alert">{error}</p>}
        </div>

        {captions && !projectId && (freeFeatures || !accessEnabled) && <label className={css.scan}><input type="checkbox" checked={autoSpeech} onChange={e=>setAutoSpeech(e.target.checked)} /> Scan speech on this device for the Guide (first use downloads a model). Turn off to skip the scan.</label>}
        <ul className={css.features} aria-label={captions ? "Caption Studio features" : "Subtitle tools"}>
          {(captions ? features : [["Burn Subtitles", "Export a video with subtitles visible"], ["Editable subtitles", "Import an SRT or VTT file"]]).map(([label, detail]) =>
            <li key={label}><strong>{label}</strong><span>{detail}</span></li>)}
        </ul>

        <div className={css.actions}>
          <ul className={css.trust} aria-label="Upload details">
            {(freeFeatures || !accessEnabled ? ["Free", "No sign-up", "No watermark"] : ["Free to start", "Runs in your browser"]).map(label =>
              <li key={label}><Icon name="check" size={15} />{label}</li>)}
          </ul>
          {showClipMaker && <div className={css.ready}>
            <span className={css.clipIcon}><Icon name="check" size={17} /></span>
            <span><strong>Get Your Video Ready For Posting</strong><small>Captions, cuts and exports in one place</small></span>
          </div>}
          {showClipMaker && <div className={css.clip}>
            <button className={css.clipToggle} type="button" aria-expanded={clipOpen} aria-controls={`${uid}-clip`}
              onClick={() => setClipOpen(value => !value)}>
              <span className={css.clipIcon}><Icon name="scissors" size={17} /></span>
              <span><strong>Clip Maker</strong><small>Extract a clip from video</small></span>
              <Icon name="chevron" size={15} className={css.chevron} />
            </button>
            <div className={css.clipBody} id={`${uid}-clip`} hidden={!clipOpen}>
              {clipOpen && <FocusedToolContent><LongVideoClipMaker disabled={loading} onClip={openVideo} /></FocusedToolContent>}
            </div>
          </div>}
        </div>
      </div>
    </section>
  );
}
