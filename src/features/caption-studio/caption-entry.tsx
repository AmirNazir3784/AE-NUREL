"use client";
import { useState, type ComponentType } from "react";
import { FileUpload } from "@/components/tools/file-upload";
import { validateStudioFile } from "./studio-limits";
import { LongVideoClipMaker } from "./long-video-clip-maker";
import type { VideoFraming } from "./studio-framing";
import ui from "./workbench.module.css";
import { IMG_caec6ca6 } from "@/components/home/home-v4-images";

type EditorProps = { transcriptionAvailable?: boolean; embedded?: boolean; initialFile?: File; accessEnabled?:boolean; freeFeatures?:boolean; initialProjectId?:string; initialFraming?:VideoFraming; workflow?: "captions" | "burn" };
export function CaptionEntry({ transcriptionAvailable,projectId,accessEnabled=true,freeFeatures=false,workflow="captions" }: { transcriptionAvailable: boolean;projectId?:string;accessEnabled?:boolean;freeFeatures?:boolean;workflow?: "captions" | "burn" }) {
  const [Editor, setEditor] = useState<ComponentType<EditorProps> | null>(null);
  const [file, setFile] = useState<File>(), [framing,setFraming]=useState<VideoFraming>(), [loading, setLoading] = useState(false), [error, setError] = useState("");
  async function openVideo(video: File, settings?:VideoFraming) {
    if (loading) return;
    setLoading(true); setError("");
    try {
      const { CaptionStudio } = await import("./caption-studio");
      setFile(video); setFraming(settings); setEditor(() => CaptionStudio);
    } catch { setError("The editor could not load. Check your connection and choose your video again."); }
    finally { setLoading(false); }
  }
  if (Editor) return <Editor embedded transcriptionAvailable={transcriptionAvailable} initialFile={file} initialFraming={framing} accessEnabled={accessEnabled} freeFeatures={freeFeatures} initialProjectId={accessEnabled?projectId:undefined} workflow={workflow} />;
  return <section className={`cap-entry ${ui.entrySkin}`} aria-label="Caption Studio" data-empty="true">
    <div className={ui.entryGrid}>
    <div className={ui.entryPreview}><div className={ui.entryScreen}><img src={IMG_caec6ca6} alt="Person speaking to camera in a studio"/><span className={ui.entryCaption}>Your captions, <b>styled your way</b></span></div><ul className={ui.entryFeatures}><li><b>AI Captions</b><span>Fast, editable, word timing</span></li><li><b>Silence + Filler Removal</b><span>Cut pauses, um, uh, you know</span></li><li><b>Translation</b><span>Captions in another language</span></li><li><b>Speakers + Chapters</b><span>Labels and YouTube chapters</span></li></ul></div>
    <div className={ui.entryPick}>
    <FileUpload clean formats={["MP4", "MOV", "WEBM"]} accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm" title="Upload a video" description="Drop a clip here or choose a file." buttonLabel="Choose video" hint={accessEnabled&&!freeFeatures?"Free: 60 seconds · Package: 2 minutes · 200 MiB · 4K":"Up to 2 minutes · 200 MiB · 4K"} busy={loading} validateFile={validateStudioFile} onFile={video => void openVideo(video)} onError={setError} />
    {workflow==="captions"&&!projectId&&<div className={ui.entryAlt}><LongVideoClipMaker disabled={loading} onClip={openVideo}/></div>}
    {loading && <p role="status">Opening your video editor…</p>}{error && <p role="alert">{error}</p>}
    </div>
    </div>
  </section>;
}
