"use client";
import { useState, type ComponentType } from "react";
import { FileUpload } from "@/components/tools/file-upload";
import { validateStudioFile } from "./studio-limits";
import { LongVideoClipMaker } from "./long-video-clip-maker";
import type { VideoFraming } from "./studio-framing";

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
  return <section className="cap-entry" aria-label="Caption Studio" data-empty="true">
    <FileUpload clean formats={["MP4", "MOV", "WEBM"]} accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm" title="Drop your video file here" description="or click to select file from your device" buttonLabel="Upload Video File" hint={accessEnabled&&!freeFeatures?"Free: 60 seconds · Package: 2 minutes · 200 MiB · 4K":"Up to 2 minutes · 200 MiB · 4K"} busy={loading} validateFile={validateStudioFile} onFile={video => void openVideo(video)} onError={setError} />
    {workflow==="captions"&&!projectId&&<div style={{marginTop:".65rem"}}><LongVideoClipMaker disabled={loading} onClip={openVideo}/></div>}
    {loading && <p role="status">Opening your video editor…</p>}{error && <p role="alert">{error}</p>}
  </section>;
}
