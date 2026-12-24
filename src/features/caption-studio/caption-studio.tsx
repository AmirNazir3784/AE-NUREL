"use client";
import { pricingAvailable } from "@/lib/pricing-visibility";
import { useEffect, useEffectEvent, useMemo, useReducer, useRef, useState, type CSSProperties } from "react";
import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import { plainCaption } from "@/lib/subtitle-conversion";
import { FileUpload } from "@/components/tools/file-upload";
import { DownloadButton } from "@/components/tools/download-button";
import { UnsavedNavigation } from "@/features/srt-editor/unsaved-navigation";
import { editorSessionReducer, initialEditorSession, editorIsDirty } from "@/features/srt-editor/editor-session";
import { emptyEditor, openSubtitle, validateSubtitleFile, formatEditorTime, editorExportErrors, exportEditor, addEditorCue, deleteEditorCue, shiftEditorCues, type EditorDocument } from "@/lib/subtitle-editor";
import { STUDIO_PRESETS, STUDIO_LIMITS, studioIssues, studioFilename, studioFont, loadStudioFonts, studioPlacement, activeStudioCues, splitStudioCue, mergeStudioCue, validateStudioFile, type StudioMedia, type StudioStyle } from "./studio-core";
import { inspectStudioVideo, exportStudioVideo, exportEditedStudioVideo } from "./studio-media";
import styles from "./studio.module.css";
import ui from "./workbench.module.css";
import { FocusedToolContent, InspectorDetail, ToolBack, ToolHeading, ToolRow } from "./inspector-ui";
import { StyleControls } from "./style-controls";
import { captionDocument, type AsrProgress, type TimedText } from "../local-asr/asr-core";
import { requestHybridTranscript } from "../hybrid-processing/client";
import { extractStudioAudio, scanStudioEnvelope } from "./studio-audio";
import { GenerationControls, type StudioGenerationSettings } from "./generation-controls";
import type { AsrClient } from "../local-asr/asr-client";
import { MediaPlayerControls } from "./media-player-controls";
import { buildStudioAlignment, currentStudioAlignment, studioWordSpans, type StudioAlignment } from "./studio-alignment";
import { clearStudioTextRangeCache } from "./studio-text-ranges";
import { ReplaceWorkDialog } from "./replace-work-dialog";
import { freeCaptionAccess, captionAccess, type CaptionAccess } from "../membership/caption-policy";
import { memberRequest, type MemberStatus } from "../membership/member-client";
import { accessibleStyle, type CaptionProjectData } from "../membership/project-validation";
import { paintStudioWatermark } from "./studio-watermark";
import { ProductivityControls } from "./productivity-controls";
import { CaptionTimeline } from "./caption-timeline";
import { sourceAudioGain, type AudioGap } from "./timeline-audio";
import { CleanupControls, type SilenceOptions } from "./cleanup-controls";
import { detectPauses, detectFillers, mergeCuts, type Cut } from "./studio-cleanup";
import { DEFAULT_FRAMING, framingSize, type VideoFraming } from "./studio-framing";
import { FramingControls } from "./framing-controls";
import { LongVideoClipMaker } from "./long-video-clip-maker";
import { TranslationTools } from "./translation-tools";
import { ChapterTools } from "./chapter-tools";
import { SpeakerControls } from "./speaker-controls";
import { emptySpeakerState, prefixSpeakerNames } from "./studio-speakers";
import { OverlayControls } from "./overlay-controls";
import { isTimelineImage, studioTimelineOverlayFrameKey, type StudioOverlay } from "./studio-overlays";
import { ImageOverlayHandles, ImageOverlayTrack } from "./image-overlay-editor";
import { captionSourceId, retimeSequenceCaptions } from "./studio-sequence-captions";
import { emptySequence, projectSequence, projectToSource, sourceToProject, sourceOrderChanged, type SequenceEdit } from "./studio-sequence";
import type { TimeRange } from "./studio-cleanup";
import { DEFAULT_STUDIO_AUDIO, hasStudioAudioEdits } from "./studio-audio-mix";
import { StudioAudioTools } from "./studio-audio-tools";
import { paintStudioScene } from "./studio-visual";

const INSPECTOR_GROUPS = [
  { id: "style", label: "Style", title: "Caption style" },
  { id: "video", label: "Video", title: "Framing, cuts and visuals" },
  { id: "audio", label: "Audio", title: "Audio and speakers" },
  { id: "publish", label: "Share", title: "Translation and chapters" },
  { id: "export", label: "Export", title: "Export video and files" },
] as const;
type InspectorGroup = (typeof INSPECTOR_GROUPS)[number]["id"];
type InspectorTool = "" | "cleanup" | "visuals" | "clip" | "music" | "speakers" | "translate" | "chapters";

type Source = { file: File; url: string; media: StudioMedia };
function initialSession() { const document = emptyEditor(); return { ...initialEditorSession, document, saved: document }; }
async function sourceFingerprint(file:File){
  // A bounded fingerprint for reattachment; no video is read into one large
  // allocation or uploaded. It is a matching aid, not a whole-file checksum.
  const bytes=await new Blob([String(file.size),file.slice(0,65536),file.slice(Math.max(0,file.size-65536))]).arrayBuffer();
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(value=>value.toString(16).padStart(2,'0')).join('');
}

export function CaptionStudio({ transcriptionAvailable = false, embedded = false, initialFile, accessEnabled = false, freeFeatures = false, initialProjectId, initialFraming, workflow = "captions" }: { transcriptionAvailable?: boolean; embedded?: boolean; initialFile?: File; accessEnabled?:boolean;freeFeatures?:boolean;initialProjectId?:string; initialFraming?:VideoFraming; workflow?: "captions" | "burn" }) {
  const membershipGated = accessEnabled && !freeFeatures;
  const [source, setSource] = useState<Source | null>(null), [chosenStyle, setStyle] = useState<StudioStyle>(STUDIO_PRESETS[0]);
  const [access,setAccess]=useState<CaptionAccess>(()=>(freeFeatures?freeCaptionAccess():{...captionAccess(!accessEnabled,!accessEnabled),enabled:accessEnabled}));
  const [accessLoading,setAccessLoading]=useState(accessEnabled),[accessError,setAccessError]=useState('');
  const style=useMemo(()=>accessEnabled?accessibleStyle(chosenStyle,access.premium):chosenStyle,[chosenStyle,accessEnabled,access.premium]);
  const videoIdentity=useRef(''),projectRestored=useRef(false);
  const [project,setProject]=useState<{id:string;revision:number;title:string}|null>(null),[projectBusy,setProjectBusy]=useState(false),[projectNotice,setProjectNotice]=useState('');
  const [cloudSaved,setCloudSaved]=useState<{document:EditorDocument;styleSignature:string}|null>(null);
  const [session, dispatch] = useReducer(editorSessionReducer, undefined, initialSession);
  const [shift, setShift] = useState("0"), [query, setQuery] = useState("");
  const textSelection = useRef<HTMLTextAreaElement>(null);
  const [editTarget, setEditTarget] = useState("");
  const selectedRow = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(""), [time, setTime] = useState(0), [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState<"loading" | "exporting" | "transcribing" | "scanning" | null>(null), [error, setError] = useState(""), [layoutHint, setLayoutHint] = useState("");
  const [transcriptionStage, setTranscriptionStage] = useState(""), [transcriptionProgress, setTranscriptionProgress] = useState<AsrProgress | null>(null);
  const asr = useRef<AsrClient | null>(null);
  const [alignment, setAlignment] = useState<StudioAlignment>([]);
  const [sourceWords, setSourceWords] = useState<readonly TimedText[]>([]);
  const [pauses,setPauses]=useState<Cut[]|null>(null), [fillers,setFillers]=useState<Cut[]|null>(null);
  const [manual,setManual]=useState<Cut[]>([]);
  const [framing,setFraming]=useState<VideoFraming>(DEFAULT_FRAMING);
  const [speakerState,setSpeakerState]=useState(emptySpeakerState);
  const [overlays,setOverlays]=useState<StudioOverlay[]>([]);
  const [audioSettings,setAudioSettings]=useState(DEFAULT_STUDIO_AUDIO);
  const [mediaSequence,setMediaSequence]=useState<SequenceEdit|null>(null);
  const [selectedImage,setSelectedImage]=useState("");
  const videoEditsRef=useRef<readonly TimeRange[]>([]);
  const previewRange=useRef(0);
  const audioEditsRef=useRef<readonly AudioGap[]>([]);
  const [previewLevel,setPreviewLevel]=useState({ volume:1, muted:false });
  const previewLevelRef=useRef(previewLevel);
  function monitorAudio(element: HTMLVideoElement) {
    const user=previewLevelRef.current;
    const gain=sourceAudioGain(audioEditsRef.current,element.currentTime*1000);
    const volume=user.volume*gain, muted=user.muted || volume===0;
    if(element.volume!==volume) element.volume=volume;
    if(element.muted!==muted) element.muted=muted;
    const hide=videoEditsRef.current.some(gap=>element.currentTime*1000>=gap.start && element.currentTime*1000<gap.end);
    const visibility=hide ? "hidden" : "";
    if(element.style.visibility!==visibility) {
      element.style.visibility=visibility;
      element.parentElement?.toggleAttribute("data-picture-gap",hide);
    }
  }
  function updateMonitorLevel(next:{volume:number;muted:boolean}) {
    previewLevelRef.current=next;setPreviewLevel(next);
    if(video.current) monitorAudio(video.current);
  }
  const locked=!!busy;
  const [inspector, setInspector] = useState<InspectorGroup>("style");
  const [tool, setTool] = useState<InspectorTool>("");
  const inspectorSections = useRef<Partial<Record<InspectorGroup, HTMLElement>>>({});
  const inspectorGroups = workflow === "burn" ? INSPECTOR_GROUPS.filter(group => group.id === "style" || group.id === "export") : INSPECTOR_GROUPS;
  const [selectedCuts,setSelectedCuts]=useState<ReadonlySet<string>>(()=>new Set());
  const [skipPreview,setSkipPreview]=useState(true), [scanProgress,setScanProgress]=useState<number|null>(null);
  const audioEnvelope=useRef<Float32Array|null>(null);
  const [waveform, setWaveform] = useState<Float32Array | null>(null);
  const [waveformProgress, setWaveformProgress] = useState<number | null>(null);
  const waveformJob = useRef<AbortController | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [guides,setGuides]=useState(false);
  const [replacement, setReplacement] = useState<{ message: string; action: () => void } | null>(null);
  const [format, setFormat] = useState<"mp4" | "webm">("mp4"), [progress, setProgress] = useState(0);
  const [output, setOutput] = useState<{ url: string; name: string } | null>(null);
  const [needsRender, setNeedsRender] = useState(false);
  const exportedVideo = useRef<HTMLVideoElement>(null);
  const video = useRef<HTMLVideoElement>(null), canvas = useRef<HTMLCanvasElement>(null), player = useRef<HTMLDivElement>(null), subtitleInput = useRef<HTMLInputElement>(null), videoInput = useRef<HTMLInputElement>(null);
  const job = useRef<AbortController | null>(null), generation = useRef(0), cueId = useRef(0), importId = useRef(0), revision = useRef(0);
  const document = session.document!, cue = document.cues.find(item => item.id === selected);
  const activeCueIds = new Set(activeStudioCues(document, time * 1000).map(item => item.id));
  useEffect(() => {
    if (editTarget && editTarget === selected && textSelection.current) {
      textSelection.current.focus({ preventScroll: true });
      setEditTarget("");
    }
  }, [selected, editTarget]);
  useEffect(() => {
    if (selected) selectedRow.current?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [selected]);
  const usableAlignment = useMemo(() => currentStudioAlignment(document, alignment), [document, alignment]);
  const issues = useMemo(() => studioIssues(document, source?.media.duration ?? 0), [document, source]);
  const durationMs=Math.round((source?.media.duration??0)*1000);
  const selectedPauses=useMemo(()=>(pauses??[]).filter(c=>selectedCuts.has(c.id)),[pauses,selectedCuts]);
  const selectedFillers=useMemo(()=>(fillers??[]).filter(c=>selectedCuts.has(c.id)),[fillers,selectedCuts]);
  const cuts=useMemo(()=>mergeCuts([...selectedPauses,...selectedFillers,...manual.filter(c=>selectedCuts.has(c.id))],durationMs),[selectedPauses,selectedFillers,manual,selectedCuts,durationMs]);
  const sequence=useMemo(()=>mediaSequence ?? emptySequence(durationMs),[mediaSequence,durationMs]);
  const sequenceView=useMemo(()=>projectSequence(sequence,cuts),[sequence,cuts]);
  const sourceView=useMemo(()=>projectSequence(sequence),[sequence]);
  const shownView=skipPreview ? sequenceView : sourceView;
  const kept=sequenceView.kept;
  const audioGaps=sequenceView.audioGaps, videoGaps=sequenceView.pictureGaps;
  const outputDuration=sequenceView.duration;
  const mappedOutput=sourceOrderChanged(sequenceView,durationMs);
  const mappedPreview=sourceOrderChanged(shownView,durationMs);
  const edited=useMemo(()=>mappedOutput ? retimeSequenceCaptions(document,usableAlignment,kept,selectedFillers)
    : {document,alignment:usableAlignment},[mappedOutput,document,usableAlignment,kept,selectedFillers]);
  const previewCaptions=useMemo(()=>shownView===sequenceView ? edited : mappedPreview
    ? retimeSequenceCaptions(document,usableAlignment,shownView.kept,[])
    : {document,alignment:usableAlignment},[shownView,sequenceView,edited,mappedPreview,document,usableAlignment]);
  const projectTime=sourceToProject(shownView,time*1000);
  const overlayTime=sourceToProject(sequenceView,time*1000);
  const hasEnhancements=mappedOutput||videoGaps.length>0||framing.ratio!=="source"||!!overlays.length||!!(speakerState.showLabels&&Object.keys(speakerState.assignments).length)||hasStudioAudioEdits(audioSettings)||audioGaps.length>0;
  useEffect(()=>{
    audioEditsRef.current=audioGaps; videoEditsRef.current=videoGaps;
    const el=video.current; if(el) monitorAudio(el);
  },[audioGaps,videoGaps,source]);
  const outputIssues=useMemo(()=>hasEnhancements?studioIssues(edited.document,outputDuration/1000,true):issues,[hasEnhancements,edited,outputDuration,issues]);
  function sequenceVisuals(doc:EditorDocument) {
    const byOriginal=new Map<string,string[]>();
    for(const item of doc.cues){
      const id=captionSourceId(item.id), list=byOriginal.get(id)??[];
      list.push(item.id);byOriginal.set(id,list);
    }
    return {
      overlays:overlays.flatMap<StudioOverlay>(item=>isTimelineImage(item) ? [item] : (byOriginal.get(item.cueId)??[]).map(cueId=>({ ...item, cueId }))),
      speakerState:{...speakerState,assignments:Object.fromEntries(doc.cues.flatMap(item=>{
        const assigned=speakerState.assignments[captionSourceId(item.id)];
        return assigned ? [[item.id,assigned]] : [];
      }))},
    };
  }
  const exportVisuals=useMemo(()=>sequenceVisuals(edited.document),[edited.document,overlays,speakerState]);
  const monitorVisuals=useMemo(()=>sequenceVisuals(previewCaptions.document),[previewCaptions.document,overlays,speakerState]);
  const labeledDocument=useMemo(()=>prefixSpeakerNames(edited.document,exportVisuals.speakerState),[edited,exportVisuals]);
  const frameSize=source?framingSize(source.media.width,source.media.height,framing):{width:16,height:9};
  const captionsDirty = cloudSaved ? cloudSaved.document!==document || cloudSaved.styleSignature!==JSON.stringify(style) : editorIsDirty(session);
  const dirty=hasEnhancements||captionsDirty;
  const canExport = Boolean(document.cues.length || hasEnhancements);
  async function refreshAccess(signal?:AbortSignal){
    try{const status=await memberRequest<MemberStatus>('access',{signal});setAccess(freeFeatures?freeCaptionAccess(status.access.signedIn):status.access);setAccessError('');}
    catch(failure){if(!signal?.aborted)setAccessError(failure instanceof Error?failure.message:'Your account could not be checked.');}
    finally{if(!signal?.aborted)setAccessLoading(false);}
  }
  const refreshMember = useEffectEvent((signal?:AbortSignal)=>{void refreshAccess(signal);});
  useEffect(()=>{if(!accessEnabled)return;const abort=new AbortController();queueMicrotask(()=>{if(!abort.signal.aborted)refreshMember(abort.signal);});const focus=()=>refreshMember(abort.signal);window.addEventListener('focus',focus);return()=>{abort.abort();window.removeEventListener('focus',focus);};},[accessEnabled]);
  const openInitial = useEffectEvent((file: File) => { void loadVideo(file,false,initialFraming); });
  useEffect(() => { if (!initialFile) return; const timer = setTimeout(() => openInitial(initialFile), 0); return () => clearTimeout(timer); }, [initialFile]);
  useEffect(() => () => { ++generation.current; job.current?.abort(); waveformJob.current?.abort(); asr.current?.cancel(); }, []);
  useEffect(() => { const update = () => setFullscreen(window.document.fullscreenElement === player.current); window.document.addEventListener("fullscreenchange", update); return () => window.document.removeEventListener("fullscreenchange", update); }, []);
  useEffect(() => () => { if (source) URL.revokeObjectURL(source.url); }, [source]);
  useEffect(() => () => clearStudioTextRangeCache(), [source?.url]);
  useEffect(() => { const element = exportedVideo.current; return () => { element?.pause(); if (output) URL.revokeObjectURL(output.url); }; }, [output]);

  useEffect(() => {
    const element = video.current, overlay = canvas.current;
    if (!element || !overlay || !source) return;
    let frame = 0, stopped = false, lastKey = "";
    const ctx = overlay.getContext("2d"); if (!ctx) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const slots=shownView.kept;
    const rangeAt=(raw:number)=>slots.findIndex(k=>raw>=k.start-.03&&raw<k.end-.03);
    const current=rangeAt(element.currentTime*1000);
    previewRange.current=current >= 0 ? current : 0;
    if (mappedPreview && current < 0 && slots.length && !element.seeking) {
      element.currentTime=slots[0].start/1000+.000002;
      setTime(element.currentTime);
    }
    function draw() {
      if (stopped) return;
      const raw=element!.currentTime*1000;
      const shownTime=sourceToProject(shownView,raw), imageTime=sourceToProject(sequenceView,raw);
      const active = activeStudioCues(previewCaptions.document,shownTime);
      const animated = !preference.matches && active.length>0 && (style.animation !== "none" || monitorVisuals.overlays.some(o=>!isTimelineImage(o) && o.motion!=="none" && active.some(c=>c.id===o.cueId)));
      const wordKey = style.wordHighlight ? JSON.stringify(studioWordSpans(active,previewCaptions.alignment,shownTime)) : "";
      const key = active.map(c=>c.id).join("|")+preference.matches+wordKey+studioTimelineOverlayFrameKey(overlays,imageTime,preference.matches)+(animated ? Math.floor(shownTime*.06) : "");
      if (key===lastKey) return; lastKey=key;
      ctx!.clearRect(0,0,overlay!.width,overlay!.height);
      try {
        paintStudioScene(ctx!,overlay!.width,overlay!.height,previewCaptions.document,shownTime,style,studioFont(style),preference.matches,previewCaptions.alignment,{framing,...monitorVisuals,timelineTime:imageTime});
        paintStudioWatermark(ctx!,overlay!.width,overlay!.height,accessEnabled&&access.watermark);
        setLayoutHint(previous=>previous ? "" : previous);
      } catch (failure) { setLayoutHint(failure instanceof Error ? failure.message : "Review this caption's layout."); }
    }
    function advance(ended=false) {
      if (!mappedPreview || !slots.length || element!.seeking || (!ended && element!.paused)) return;
      const index=previewRange.current, range=slots[index];
      if(!range || (!ended && element!.currentTime*1000 < range.end-.05)) return;
      const next=slots[index+1];
      if (!next) {element!.pause();return;}
      previewRange.current=index+1; element!.currentTime=next.start/1000+.000002;
      setTime(element!.currentTime);
      if (ended) void element!.play().catch(()=>setError("Playback could not continue after a cut."));
    }
    function tick() { advance();monitorAudio(element!);draw();if (!element!.paused && !element!.ended) frame=requestAnimationFrame(tick); }
    function start() {cancelAnimationFrame(frame);tick();}
    function stop() {cancelAnimationFrame(frame);monitorAudio(element!);draw();}
    const update=()=>{advance();monitorAudio(element!);draw();};
    const ended=()=>advance(true);
    const sync=()=>{const at=rangeAt(element!.currentTime*1000);if(at>=0)previewRange.current=at;monitorAudio(element!);draw();};
    element.addEventListener("loadeddata",sync);element.addEventListener("seeked",sync);element.addEventListener("seeking",sync);
    element.addEventListener("timeupdate",update);element.addEventListener("ended",ended);
    element.addEventListener("play",start);element.addEventListener("pause",stop);preference.addEventListener("change",draw);
    void loadStudioFonts(style,document.cues).then(()=>{if(!stopped){lastKey="";start();}}).catch(()=>{if(!stopped){lastKey="";draw();}});
    draw();
    return ()=>{
      stopped=true;cancelAnimationFrame(frame);
      element.removeEventListener("loadeddata",sync);element.removeEventListener("seeked",sync);element.removeEventListener("seeking",sync);
      element.removeEventListener("timeupdate",update);element.removeEventListener("ended",ended);
      element.removeEventListener("play",start);element.removeEventListener("pause",stop);preference.removeEventListener("change",draw);
    };
  }, [source, document, style, accessEnabled, access.watermark, sequenceView, shownView, previewCaptions, mappedPreview, framing, overlays, monitorVisuals]);

  function invalidate() { ++revision.current; if (output) setNeedsRender(true); exportedVideo.current?.pause(); setOutput(null); setError(""); }
  async function toggleFullscreen() {
    setError("");
    try { if (!player.current?.requestFullscreen || !window.document.exitFullscreen) throw new Error("Fullscreen is unavailable in this browser."); if (window.document.fullscreenElement === player.current) await window.document.exitFullscreen(); else await player.current.requestFullscreen(); }
    catch { setError("Fullscreen is unavailable in this browser."); }
  }
  function seek(value: number) {
    // Chromium may quantize a requested seek one microsecond early. Nudge the
    // preview two microseconds forward; subtitle/export timestamps never change.
    if (video.current && source) { video.current.currentTime = Math.min(source.media.duration, Math.max(0, value) + .000002); setTime(video.current.currentTime); monitorAudio(video.current); }
  }
  function seekProject(value:number) { seek(projectToSource(shownView,value*1000)/1000); }
  function updateSequence(edit:SequenceEdit) {
    if(projectSequence(edit,cuts).duration<100){setError("Keep at least 0.1 seconds. Undo a cleanup cut or select a smaller clip.");return false;}
    video.current?.pause();setMediaSequence(edit);invalidate();return true;
  }
  function changeOverlays(next:StudioOverlay[]) { setOverlays(next);invalidate(); }
  function playFromHere() {
    const element=video.current;
    if (!element || busy || !shownView.kept.length) return;
    if (element.ended || projectTime >= shownView.duration-1) seekProject(0);
    monitorAudio(element);
    void element.play().catch(() => setError("Playback could not start."));
  }
  async function loadVideo(file: File, confirmed = false, nextFraming=DEFAULT_FRAMING) {
    if (busy) return;
    if (dirty && !confirmed) { setReplacement({ message: "This replaces the video, captions and video edits. Download your edits first.", action: () => { void loadVideo(file, true,nextFraming); } }); return; }
    video.current?.pause();
    job.current?.abort(); const abort = new AbortController(), run = ++generation.current; job.current = abort;
    setBusy("loading"); setError("");
    try { const media = await inspectStudioVideo(file, abort.signal); abort.signal.throwIfAborted(); if (run !== generation.current) return;
      let restored:(CaptionProjectData&{id:string;revision:number})|null=null;
      if(initialProjectId&&!projectRestored.current){
        restored=await memberRequest<CaptionProjectData&{id:string;revision:number}>('projects/'+initialProjectId,{signal:abort.signal});
        if(restored.source.filename!==file.name||Math.abs(restored.source.durationSeconds-media.duration)>.05||restored.source.width!==media.width||restored.source.height!==media.height||restored.source.fingerprint&&restored.source.fingerprint!==await sourceFingerprint(file))throw new Error('Choose the original video used in this project. Its name, size fingerprint and video details must match.');
        projectRestored.current=true;
      }
      abort.signal.throwIfAborted();if(run!==generation.current)return;
      videoIdentity.current=crypto.randomUUID();setProject(restored?{id:restored.id,revision:restored.revision,title:restored.title}:null);setCloudSaved(restored?{document:restored.captions,styleSignature:JSON.stringify(restored.style)}:null);setProjectNotice('');
      waveformJob.current?.abort(); waveformJob.current=null; audioEnvelope.current=null; setWaveform(null); setWaveformProgress(null); setFraming(nextFraming); setOverlays([]); setSpeakerState(emptySpeakerState()); setAudioSettings(DEFAULT_STUDIO_AUDIO); audioEditsRef.current=[];videoEditsRef.current=[];setMediaSequence(null);setSelectedImage("");updateMonitorLevel({volume:1,muted:false}); setPauses(null); setFillers(null); setManual([]); setSelectedCuts(new Set()); setSourceWords([]); setSkipPreview(true); setSource({ file, media, url: URL.createObjectURL(file) }); dispatch({ type: "scratch", id: ++importId.current }); setSelected(""); setEditTarget(""); setTime(0); setPlaying(false); setAlignment([]); setLayoutHint(""); setTranscriptionStage(""); setTranscriptionProgress(null); setQuery(""); setShift("0"); if (source) setStyle(STUDIO_PRESETS[0]); invalidate(); setNeedsRender(false); setInspector("style"); setTool("");
      if(restored){dispatch({type:'apply',document:restored.captions,notice:'Your saved caption project is open.'});setStyle(restored.style);setAlignment(restored.alignment);setSelected(restored.captions.cues[0]?.id||'');}
    } catch (failure) { if (!abort.signal.aborted) setError(failure instanceof Error ? failure.message : "This video could not be opened."); }
    finally { if (job.current === abort) { job.current = null; setBusy(null); } }
  }
  async function importCaptions(file?: File, confirmed = false) {
    if (!file || busy || !source) return;
    if ((captionsDirty||overlays.length||speakerState.speakers.length) && document.cues.length && !confirmed) { setReplacement({ message: "This replaces your captions and clears any captions’ speaker labels and visual overlays. Download your edits first.", action: () => { void importCaptions(file, true); } }); return; }
    const run = ++generation.current; setBusy("loading"); setError("");
    try { validateSubtitleFile(file); const bytes = await file.arrayBuffer(); if (run !== generation.current) return;
      const loaded = openSubtitle(file, bytes); if (loaded.cues.length > STUDIO_LIMITS.cues) throw new Error("Import up to 500 captions.");
      dispatch({ type: "apply", document: loaded }); setAlignment([]); setSpeakerState(emptySpeakerState()); setOverlays(previous=>previous.filter(isTimelineImage)); setSelected(loaded.cues[0]?.id ?? ""); invalidate();
    } catch (failure) { if (run === generation.current) setError(failure instanceof Error ? failure.message : "These captions could not be read."); }
    finally { if (run === generation.current) setBusy(null); }
  }
  function applyEdit(operation: () => EditorDocument) { try { dispatch({ type: "apply", document: operation() }); invalidate(); } catch (failure) { setError(failure instanceof Error ? failure.message : "This edit could not be applied."); } }
  function addCaption() {
    if (!source || busy) return;
    if (document.cues.length >= STUDIO_LIMITS.cues) { setError("Use 500 captions or fewer."); return; }
    try {
      const id = `studio-${++cueId.current}`, added = addEditorCue(document, id).cues.find(item => item.id === id)!;
      const start = Math.min(Math.round(time * 1000), Math.max(0, Math.floor(source.media.duration * 1000) - 1));
      const next = { ...added, start, end: Math.min(start + 2000, Math.floor(source.media.duration * 1000)) };
      const index = document.cues.findIndex(item => item.start !== null && item.start > start), cues = [...document.cues]; cues.splice(index < 0 ? cues.length : index, 0, next);
      video.current?.pause(); setQuery(""); dispatch({ type: "apply", document: { ...document, cues } }); setSelected(id); setEditTarget(id); invalidate();
    } catch (failure) { setError(failure instanceof Error ? failure.message : "A caption could not be added."); }
  }
  function changeStyle(value: Partial<StudioStyle>) {
    setStyle(previous => {
      const next = { ...previous, preset: "Custom", ...value };
      if (value.position && value.position !== "custom") return studioPlacement(next, value.position);
      return value.y !== undefined ? { ...next, position: "custom" } : next;
    });
    invalidate();
  }
  function toggleCuts(candidates: Cut[], enabled: boolean) {
    if (busy) return;
    const next=new Set(selectedCuts);
    for (const cut of candidates) { if(enabled)next.add(cut.id);else next.delete(cut.id); }
    const nextKept=projectSequence(sequence,mergeCuts([...(pauses??[]),...(fillers??[]),...manual].filter(c=>next.has(c.id)),durationMs));
    if(enabled&&nextKept.duration<100){setError("Keep at least 0.1 seconds. Unselect another cut first.");return;}
    setSelectedCuts(next); invalidate();
  }
  function addManualCut(start:number,end:number) {
    if (busy)return;
    start=Math.round(start);end=Math.round(end);
    if (!Number.isFinite(start)||!Number.isFinite(end)||start<0||end>durationMs||end-start<30) { setError("Enter a cut within the source video, at least 0.03 seconds long.");return; }
    if(manual.length>=100){setError("Use up to 100 manual cuts per video.");return;}
    const cut:Cut={id:`manual-${start}-${end}`,start,end,kind:"manual",label:"Manual cut"};
    if(manual.some(c=>c.id===cut.id)){setError("That cut is already in your list.");return;}
    if(projectSequence(sequence,mergeCuts([...cuts,cut],durationMs)).duration<100){setError("Keep at least 0.1 seconds. Shorten or unselect a cut first.");return;}
    setManual([...manual,cut]);setSelectedCuts(new Set([...selectedCuts,cut.id]));invalidate();
  }
  function deleteManualCut(cut:Cut) {
    setManual(previous=>previous.filter(c=>c.id!==cut.id));
    setSelectedCuts(previous=>new Set([...previous].filter(id=>id!==cut.id)));invalidate();
  }
  async function scanPauses(options:SilenceOptions) {
    if(!source || busy || !source.media.audioTracks)return;
    const abort=new AbortController(); job.current=abort; setBusy("scanning"); setScanProgress(0); setError(""); video.current?.pause();
    try{
      const envelope=audioEnvelope.current??await scanStudioEnvelope(source.file,source.media.duration,abort.signal,setScanProgress);
      abort.signal.throwIfAborted(); audioEnvelope.current=envelope; setWaveform(envelope);
      const next=detectPauses(envelope,10,durationMs,options.threshold,options.minimum,options.pad);
      const valid=new Set([...(fillers??[]),...manual,...next].map(c=>c.id));
      setSelectedCuts(previous=>new Set([...previous].filter(id=>valid.has(id))));
      setPauses(next); invalidate();
    }catch(failure){if(!abort.signal.aborted)setError(failure instanceof Error?failure.message:"Could not analyze the audio.");}
    finally{if(job.current===abort){job.current=null;setScanProgress(null);setBusy(null);}}
  }
  function cancelWaveform() {
    waveformJob.current?.abort();
    waveformJob.current = null;
    setWaveformProgress(null);
  }
  async function showWaveform() {
    if (!source || busy || waveformJob.current || !source.media.audioTracks) return;
    if (audioEnvelope.current) { setWaveform(audioEnvelope.current); return; }
    const abort = new AbortController();
    waveformJob.current = abort;
    setWaveformProgress(0);
    try {
      const envelope = await scanStudioEnvelope(source.file, source.media.duration, abort.signal, value => {
        if (waveformJob.current === abort) setWaveformProgress(value);
      });
      abort.signal.throwIfAborted();
      audioEnvelope.current = envelope; setWaveform(envelope);
    } catch {
      // The waveform is optional. The timeline's Retry control remains available.
    } finally {
      if (waveformJob.current === abort) { waveformJob.current = null; setWaveformProgress(null); }
    }
  }
  function findFillers(query:string){
    if(busy || !sourceWords.length)return;
    try{
      const next=detectFillers(sourceWords,query,durationMs);
      const valid=new Set([...(pauses??[]),...manual,...next].map(c=>c.id));
      setSelectedCuts(previous=>new Set([...previous].filter(id=>valid.has(id))));
      setFillers(next); invalidate();
    }catch(failure){setError(failure instanceof Error?failure.message:"Could not find filler words.");}
  }
  async function render() {
    if (!source || locked) return;
    const abort = new AbortController(); job.current = abort; setBusy("exporting"); setProgress(0); invalidate(); const version = revision.current; video.current?.pause();
    try { const policy=membershipGated?(await memberRequest<{access:CaptionAccess}>('exports',{method:'POST',body:'{}',signal:abort.signal})).access:access;setAccess(policy);if(membershipGated&&source.media.duration>policy.maxSeconds)throw new Error(`Your plan supports videos up to ${policy.maxSeconds} seconds.`);const exportStyle=accessEnabled?accessibleStyle(style,policy.premium):style;const blob = hasEnhancements ? await exportEditedStudioVideo(source.file, source.media, edited.document, exportStyle, format, kept, abort.signal, setProgress, edited.alignment, accessEnabled&&policy.watermark,{framing,...exportVisuals,audio:audioSettings,audioGaps,videoGaps}) : await exportStudioVideo(source.file, source.media, document, exportStyle, format, abort.signal, setProgress, usableAlignment, accessEnabled&&policy.watermark); abort.signal.throwIfAborted(); if (version !== revision.current) throw new Error("The project changed during export. Export again to include your changes."); setNeedsRender(false); setOutput({ url: URL.createObjectURL(blob), name: edited.document.cues.length ? studioFilename(source.file.name,format) : source.file.name.replace(/\.[^.]+$/,"")+`-edited.${format}` }); }
    catch (failure) { if (!abort.signal.aborted) setError(failure instanceof Error ? failure.message : "Video export failed. Try another format."); }
    finally { if (job.current === abort) { job.current = null; setBusy(null); } }
  }
  async function generateCaptions(settings: StudioGenerationSettings, confirmed = false) {
    if (!source || busy || !source.media.audioTracks) return;
    if (settings.mode === "server" && (!transcriptionAvailable || !settings.consent || settings.token.length < 32)) return;
    if (document.cues.length && !confirmed) { setReplacement({ message: "Generating again replaces the captions and clears any speaker labels and caption-linked visuals. Download your edits first.", action: () => { void generateCaptions(settings, true); } }); return; }
    const abort = new AbortController(); job.current = abort; setBusy("transcribing"); setError(""); dispatch({ type: "apply", document }); setTranscriptionProgress(null); video.current?.pause();
    try {
      let jobId:string|undefined;
      if(membershipGated){const permission=await memberRequest<{jobId:string;access:CaptionAccess}>('jobs',{method:'POST',body:JSON.stringify({videoId:videoIdentity.current,duration:source.media.duration,quality:settings.quality}),signal:abort.signal});jobId=permission.jobId;setAccess(permission.access);}
      setTranscriptionStage("Preparing audio");
      let captions: EditorDocument, words: TimedText[];
      if (settings.mode === "gemini") {
        try {
          const { transcribeWithGemini } = await import("./gemini-captions");
          const result = await transcribeWithGemini(source.file, source.media.duration, settings.language, abort.signal, setTranscriptionStage);
          captions = captionDocument(result.words, source.media.duration, source.file.name, true);
          words = result.words;
        } catch (geminiFailure) {
          if (abort.signal.aborted) throw geminiFailure;
          setTranscriptionStage("Gemini unavailable — using Whisper on-device…");
          const [{ AsrClient }, { transcribeStudioOnDevice }] = await Promise.all([import("../local-asr/asr-client"), import("./studio-transcription")]);
          asr.current ??= new AsrClient();
          const result = await transcribeStudioOnDevice(source.file, source.media.duration, { ...settings, mode: "device" }, asr.current, abort.signal, value => setTranscriptionProgress(previous => ({ ...value, warning: value.warning ?? previous?.warning })), (navigator as Navigator & { deviceMemory?: number }).deviceMemory);
          captions = result.document; words = result.words;
        }
      } else if (settings.mode === "server") {
        const audio = await extractStudioAudio(source.file, source.media.duration, abort.signal);
        const result = await requestHybridTranscript(audio, source.media.duration, settings.token, abort.signal, setTranscriptionStage);
        captions = captionDocument(result.words, result.duration, source.file.name, true);
        words = result.words;
      } else {
        const [{ AsrClient }, { transcribeStudioOnDevice }] = await Promise.all([import("../local-asr/asr-client"), import("./studio-transcription")]);
        abort.signal.throwIfAborted(); asr.current ??= new AsrClient();
        const labels: Record<AsrProgress["stage"], string> = { preparing: "Preparing audio", loading: "Loading speech model", download: "Downloading speech model", detecting: "Checking for speech", transcribing: "Transcribing, please wait…", translating: "Translating", building: "Preparing captions" };
        const result = await transcribeStudioOnDevice(source.file, source.media.duration, settings, asr.current, abort.signal, value => { setTranscriptionStage(labels[value.stage]); setTranscriptionProgress(previous => ({ ...value, warning: value.warning ?? previous?.warning })); }, (navigator as Navigator & { deviceMemory?: number }).deviceMemory);
        captions = result.document; words = result.words;
      }
      abort.signal.throwIfAborted();
      dispatch({ type: "apply", document: captions, notice: "Your captions are ready to edit." });
      setAlignment(buildStudioAlignment(captions, words)); setSpeakerState(emptySpeakerState()); setOverlays(previous=>previous.filter(isTimelineImage));
      setSourceWords(words); setFillers(null);
      setSelectedCuts(previous=>new Set([...previous].filter(id=>!id.startsWith("filler-"))));
      if(jobId)void memberRequest('jobs/'+jobId+'/complete',{method:'POST',body:'{}'}).catch(()=>{});
      setSelected(captions.cues[0]?.id ?? ""); setTranscriptionStage(previous => previous.startsWith("Server cleanup") ? previous : "Captions ready"); invalidate();
    } catch (failure) { setTranscriptionStage(previous => previous.startsWith("Server cleanup") ? previous : abort.signal.aborted ? "Transcription stopped" : "Transcription failed"); if (!abort.signal.aborted) setError(failure instanceof Error ? failure.message : "Transcription failed. Try again."); }
    finally { if (job.current === abort) { job.current = null; setBusy(null); } }
  }
  function cancel() { ++generation.current; if (job.current) job.current.abort(); else setBusy(null); asr.current?.cancel(); setError(""); dispatch({ type: "apply", document, notice: busy === "exporting" ? "Video export cancelled." : busy === "transcribing" ? "Transcription cancellation requested." : busy === "scanning" ? "Audio scan cancelled." : "File check cancelled." }); }
  async function saveProject(){
    if(!source||busy||projectBusy)return;setProjectBusy(true);setProjectNotice('');
    try{const saved=await memberRequest<{id:string;revision:number;title:string}>(project?'projects/'+project.id:'projects',{method:project?'PUT':'POST',body:JSON.stringify({schemaVersion:1,...freeFeatures?{tool:'auto-caption-generator'}:{},title:project?.title||source.file.name.slice(0,100),revision:project?.revision,source:{filename:source.file.name,durationSeconds:source.media.duration,width:source.media.width,height:source.media.height,fingerprint:await sourceFingerprint(source.file)},captions:document,style,alignment:usableAlignment})});setProject(saved);setCloudSaved({document,styleSignature:JSON.stringify(style)});setProjectNotice('Project saved. Keep the original video to reopen it later.');}
    catch(failure){setProjectNotice(failure instanceof Error?failure.message:'Your project could not be saved.');}
    finally{setProjectBusy(false);}
  }
  const membershipStatus = membershipGated&&<div className={styles.membershipStatus} aria-live="polite">{accessLoading?<p>Checking your account…</p>:accessError?<p>{accessError} <button type="button" className="text-button" onClick={()=>void refreshAccess()}>Try again</button></p>:<><strong>{access.premium?'Source Window package · premium captions':'Free · 3 caption videos per day'}</strong><p>{access.guest?`${access.remaining} of 3 videos available today; up to 60 seconds; AENural watermark on video exports.`:access.signedIn?access.premium?(workflow === 'burn' ? 'All caption styles and watermark-free video export are unlocked.' : 'All caption styles, Accurate processing and watermark-free video export are unlocked.'):`${access.remaining} of 3 available today · up to 60 seconds · AENural watermark on video exports.`:'Sign in with a verified email to use your daily allowance and save projects.'}</p>{!access.premium&&<p>Resets at {new Date(access.resetsAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',timeZoneName:'short'})}. Retries for the same video in this session use the same daily slot.</p>}{(workflow !== 'burn' || !access.premium) && (!access.signedIn || pricingAvailable()) && <a href={access.signedIn?'/pricing#plans':'/sign-in'} className="text-button">{access.guest?'Owner sign in':access.signedIn?'Unlock with the $20 package':'Sign in or create a free account'}</a>}</>}</div>;
  const openInspector = (group: InspectorGroup) => {
    setInspector(group);
    setTool("");
    if (group !== "export") exportedVideo.current?.pause();
  };
  const openTool = (next: InspectorTool) => {
    setTool(next);
    requestAnimationFrame(() => {
      const element = inspectorSections.current[inspector];
      if (element) { element.scrollTop = 0; element.focus({ preventScroll: true }); }
    });
  };
  const selectCue = (id: string, edit = false) => {
    const item = document.cues.find(c => c.id === id);
    if (!item) return;
    video.current?.pause();
    setSelected(id);
    if (edit || !item.text.toLocaleLowerCase().includes(query.toLocaleLowerCase())) setQuery("");
    if (edit) setEditTarget(id);
    if (item.start !== null) seek(item.start / 1000);
  };
  const subtitleFormatError = editorExportErrors(labeledDocument, "srt")[0];
  const captionDownload = (extension: "srt" | "vtt") => source && <DownloadButton key={extension} label={`Download ${extension.toUpperCase()}`} filename={studioFilename(source.file.name, extension)} content={() => exportEditor(labeledDocument, extension)} mimeType={extension === "vtt" ? "text/vtt;charset=utf-8" : "application/x-subrip;charset=utf-8"} variant="secondary" disabled={!!busy || !edited.document.cues.length || !!editorExportErrors(labeledDocument, extension).length} onDownloaded={() => dispatch({ type: "exported", filename: studioFilename(source.file.name, extension) })} onError={setError} />;

  return <section className={`${styles.studio} ${ui.studioSkin}`} aria-label={workflow === "burn" ? "Subtitle burn-in editor" : "Caption Studio"} data-empty={!source || undefined} onKeyDown={event => { if (!busy && !(event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]")) && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); dispatch({ type: event.shiftKey ? "redo" : "undo" }); invalidate(); } }}>
    <UnsavedNavigation dirty={dirty} />
    {replacement && <ReplaceWorkDialog message={replacement.message} onCancel={() => setReplacement(null)} onConfirm={() => { const action = replacement.action; setReplacement(null); action(); }} />}
    {!embedded && <header className={styles.heading}><div><Link href="/tools" className={styles.back}>Free tools <span aria-hidden="true">/</span> Video captions</Link><h1>Auto Caption Generator</h1><p>Create and style captions.</p></div></header>}
      {source && <header className={styles.workbenchBar} data-workspace-header>
        <div className={ui.topIdentity} data-identity><span className={ui.brandMark}><Icon name="subtitle" size={19} /></span><strong className={ui.brandName}>AENural</strong><nav className={ui.crumbs} aria-label="Breadcrumb"><Link href="/tools">Tools</Link><span aria-hidden="true">/</span><Link href="/auto-caption-generator">Auto Caption Generator</Link><span aria-hidden="true">/</span><span aria-current="page">Workspace</span></nav></div>
        <div className={styles.workbenchActions} data-workspace-actions>
          {document.cues.length > 0 && captionDownload("srt")}
          <button type="button" className="button button-primary" aria-pressed={inspector === "export"} aria-controls="studio-export" onClick={() => {
            openInspector("export");
            window.requestAnimationFrame(() => {
              const target = inspectorSections.current.export;
              target?.focus({ preventScroll: true });
              target?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
            });
          }}>Export Video</button>
        </div>
        {(!!error || !!session.error) && <p className={styles.workbenchError} role="alert">{error || session.error}</p>}
        {session.notice && <p className={styles.workbenchNote} role="status">{session.notice}</p>}
        {document.cues.length > 0 && (!edited.document.cues.length || subtitleFormatError) && <p className={styles.workbenchNote}>{!edited.document.cues.length ? "No captions remain after cuts." : "Fix invalid caption text or timing before downloading SRT."}</p>}
      </header>}
      <div className={`${styles.workspace} ${ui.workspaceGrid}`}>
        <section data-monitor className={styles.previewPanel} aria-label={source ? "Video preview" : "Upload video"}>
          {source ? <>
          <div data-monitor-head className={`${styles.sourceBar} ${ui.fileBar}`}><span className={ui.fileName} title={source.file.name}><Icon name="file" size={16} /><span>{source.file.name}</span></span><button type="button" className={ui.changeBtn} disabled={!!busy} onClick={() => videoInput.current?.click()}><Icon name="upload" size={14} />Change video</button></div>
          <input ref={videoInput} type="file" className="sr-only" tabIndex={-1} aria-label="Change video file" accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm" disabled={!!busy} onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) { try { validateStudioFile(file); void loadVideo(file); } catch (failure) { setError(failure instanceof Error ? failure.message : "Choose a supported video."); } } }} />
          <div ref={player} className={`${styles.player} ${ui.playerCard}`} style={{ "--video-ratio": frameSize.width / frameSize.height } as CSSProperties}>
          <div className={styles.stage} style={{ aspectRatio: `${frameSize.width}/${frameSize.height}`, width: `min(100%, ${frameSize.width / frameSize.height * 52}vh)` }}>
            <video ref={video} src={source.url} style={framing.ratio!=="source"?{objectFit:framing.fit}:undefined} playsInline preload="metadata" onPlay={event => { monitorAudio(event.currentTarget); exportedVideo.current?.pause(); setPlaying(true); }} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onTimeUpdate={event => setTime(event.currentTarget.currentTime)} onError={() => setError("The browser could not play this video. Choose a different encoding.")} />
            <canvas ref={canvas} width={frameSize.width} height={frameSize.height} aria-hidden="true" />
            {guides && <div className={styles.safeFrameGuide} data-portrait={frameSize.height>frameSize.width || undefined} aria-hidden="true"><span>Safe area guide</span></div>}
            <ImageOverlayHandles key={source.url} overlays={overlays} selectedId={selectedImage} timeMs={overlayTime} width={frameSize.width} height={frameSize.height} disabled={locked||playing} onChange={changeOverlays} />
          </div>
          <MediaPlayerControls key={source.url} time={projectTime/1000} duration={shownView.duration/1000} playing={playing}
            disabled={!!busy} onSeek={seekProject} onTogglePlay={()=>{const el=video.current;if(el?.paused)playFromHere();else el?.pause();}}
            videoRef={video} audio={previewLevel} onAudioChange={updateMonitorLevel} hasAudio={!!source.media.audioTracks}
            fullscreen={fullscreen} onToggleFullscreen={()=>void toggleFullscreen()} guides={guides} onToggleGuides={()=>setGuides(value=>!value)}
            status={videoGaps.length || audioGaps.length || mappedOutput ? "Sequence edits active" : undefined} />
          </div>
          {workflow === "captions" && <GenerationControls key={source.url}
            available={transcriptionAvailable}
            busy={!!busy || membershipGated && (accessLoading || !!accessError || !access.signedIn && !access.guest)}
            transcribing={busy === "transcribing"} duration={source.media.duration}
            hasAudio={!!source.media.audioTracks} stage={transcriptionStage} progress={transcriptionProgress}
            access={accessEnabled ? access : undefined} freeFeatures={freeFeatures} hasCaptions={document.cues.length > 0}
            accountNotice={membershipStatus} onGenerate={settings => void generateCaptions(settings)} onCancel={cancel} />}
          {source && document.cues.length > 0 && <a className={styles.reviewJump} href="#studio-captions">Review captions ↓</a>}
          {layoutHint && <p className={styles.note} role="status">{layoutHint}</p>}
          </> : <div className={styles.emptyPreview}>
            <div className={styles.emptyPreviewHeader}><span>VIDEO</span><span>Ready for your footage</span></div>
            <div className={styles.upload}><FileUpload accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm" title="Start with your video" description="MP4, MOV or WebM with a codec your browser can decode." buttonLabel="Choose video" hint="Up to 2 minutes · 200 MiB · 4K" busy={!!busy} validateFile={validateStudioFile} onFile={file => void loadVideo(file)} onError={setError} /></div>
            <div className={styles.localSetupNote}><Icon name="volume" size={16} /><p>Generate, then edit.</p></div>
          </div>}
        </section>
        <aside data-transcript className={`${styles.controls} ${styles.captionSide}`} aria-label="Caption controls">
          <div className={styles.transcriptHeader}>
          <div className={styles.transcriptTitle}><span className={styles.transcriptIcon} aria-hidden="true"><Icon name="subtitle" size={17} /></span><h2>Transcript</h2><span className={styles.transcriptCount}>{document.cues.length} {document.cues.length===1 ? "cue" : "cues"}</span></div>
          {source && workflow === "burn" && <><p className={styles.note}>Up to 500 cues.</p>{membershipStatus}</>}
          {source && !document.cues.length && <div className={styles.captionIntake}><button type="button" className="button button-secondary" disabled={!!busy} onClick={() => subtitleInput.current?.click()}><Icon name="upload" size={16} />Import SRT / VTT</button><button type="button" className="button button-secondary" disabled={!!busy} onClick={addCaption}><Icon name="plus" size={15} />Add caption</button></div>}


          </div>
          {source && <input ref={subtitleInput} className="sr-only" tabIndex={-1} type="file" accept=".srt,.vtt" aria-label="Import captions" disabled={!!busy} onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; void importCaptions(file); }} />}
          <section id="studio-captions" tabIndex={-1} className={styles.transcriptBody} aria-label="Caption text and timing">
          {style.wordHighlight && alignment.length > 0 && usableAlignment.length < document.cues.length && <p className={styles.note} role="status">Highlighting paused for edited captions.</p>}
            {document.cues.length ? <>
            <div className={styles.captionWorkspace}>
              <div className={styles.captionToolbar}>
                <button type="button" className={styles.captionAdd} disabled={!!busy} onClick={() => { setQuery(""); addCaption(); }} aria-label="Add caption"><Icon name="plus" size={16} /> Add</button>
                <div className={styles.history}><button type="button" disabled={!!busy || !session.past.length && !session.pendingBase} onClick={() => { dispatch({ type: "undo" }); invalidate(); }}>Undo</button><button type="button" disabled={!!busy || !session.future.length} onClick={() => { dispatch({ type: "redo" }); invalidate(); }}>Redo</button></div>
              </div>
              <label className={styles.captionSearch}><span className="sr-only">Search caption text</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a caption…" /></label>
              <div className={styles.cueList} aria-label="Caption cues">
                {document.cues.map((item, index) => {
                  if (!item.text.toLocaleLowerCase().includes(query.toLocaleLowerCase())) return null;
                  const isSelected = cue?.id === item.id;
                  const isActive = activeCueIds.has(item.id);
                  return <div key={item.id} ref={isSelected ? selectedRow : undefined} className={styles.cueRow} data-selected={isSelected || undefined} data-active={isActive || undefined}>
                    <button type="button" className={styles.cueSelect} title={item.text} aria-current={isSelected ? "true" : undefined} aria-label={`Select caption ${index + 1}: ${item.text || "Empty caption"}${isActive ? ", at playhead" : ""}`} disabled={!!busy} onClick={() => selectCue(item.id, true)}>
                      <span className={styles.cueNumber}>{index + 1}</span>
                      <div><small>{item.start===null || item.end===null ? "Check timing" : `${formatEditorTime(item.start,"vtt")} – ${formatEditorTime(item.end,"vtt")}`}</small>{!isSelected && <p dir="auto">{item.text || "Empty caption"}</p>}</div>
                      {isActive && <span className={styles.playheadMarker} aria-hidden="true" title="At playhead" />}
                    </button>
                    {isSelected && cue && <fieldset className={styles.cueEditor} disabled={!!busy}><legend className="sr-only">Edit caption {index + 1}</legend><label><span className="sr-only">Caption {index + 1} text</span><textarea ref={textSelection} rows={2} dir="auto" value={cue.text} maxLength={2000} onChange={event => { dispatch({ type: "draft", id: cue.id, field: "text", value: event.target.value }); invalidate(); }} onBlur={() => dispatch({ type: "commit" })} /></label><details key={item.id + "-timing"} className={styles.details} open={isSelected ? true : undefined}><summary>Timing &amp; cue tools</summary><div className={styles.times}>{(["start", "end"] as const).map(field => <label key={field}>{field === "start" ? "Start" : "End"}<input value={cue[`${field}Draft`] ?? (cue[field] === null ? "" : formatEditorTime(cue[field], document.format))} onChange={event => { dispatch({ type: "draft", id: cue.id, field, value: event.target.value }); invalidate(); }} onBlur={() => dispatch({ type: "commit" })} aria-invalid={cue[field] === null || cue.start !== null && cue.end !== null && cue.end <= cue.start} /></label>)}</div><div className={styles.actions}><button type="button" className="button button-secondary" onClick={() => applyEdit(() => splitStudioCue(document, cue.id, Math.round(time * 1000), textSelection.current?.selectionStart ?? 0, `studio-${++cueId.current}`))}>Split at playhead</button><button type="button" className="button button-secondary" onClick={() => applyEdit(() => mergeStudioCue(document, cue.id))}>Merge with next</button></div><p className={styles.note}>Split at the playhead and text cursor.</p><button type="button" className="text-button destructive-action" onClick={() => { dispatch({ type: "apply", document: deleteEditorCue(document, cue.id) }); setSelected(""); setEditTarget(""); invalidate(); }}>Delete caption</button></details></fieldset>}
                  </div>;
                })}
              </div>
              {query && !document.cues.some(item => item.text.toLocaleLowerCase().includes(query.toLocaleLowerCase())) && <p className={styles.emptySearch}>No captions match. Try a shorter search.</p>}
              <details className={styles.toolDrawer}><summary>Transcript tools</summary>
                <div className={styles.drawerBody}>
                <button type="button" className="button button-secondary" disabled={!!busy} onClick={() => subtitleInput.current?.click()}>Replace with SRT / VTT</button>
                <button type="button" className="button button-secondary" disabled={!!busy} onClick={() => applyEdit(() => ({ ...document, cues: [...document.cues].sort((a,b) => (a.start ?? Infinity) - (b.start ?? Infinity)) }))}>Sort by time</button>
                <fieldset disabled={!!busy} className={styles.shiftTools}><label>Shift all (seconds)<input type="text" inputMode="decimal" value={shift} onChange={event => setShift(event.target.value)} /></label><button type="button" className="button button-secondary" onClick={() => applyEdit(() => shiftEditorCues(document, shift).document)}>Apply shift</button></fieldset>
                <ProductivityControls key={source?.url} document={document} alignment={alignment} busy={!!busy} makeId={()=>`studio-group-${++cueId.current}`} onApply={(next,addedAlignment)=>{applyEdit(()=>next);if(addedAlignment)setAlignment(previous=>[...previous,...addedAlignment]);}} onSelect={id=>{setQuery("");selectCue(id);}} />
                </div>
              </details>
            </div>
            </> : <div className={`${styles.emptyTranscript} ${ui.emptyState}`}><span className={ui.emptyIcon} aria-hidden="true"><Icon name="doc" size={26} /></span><h3>Your words start here</h3><p>{workflow === "burn" ? "Import an SRT or VTT here, then select a cue to check its text and timing." : "Generate captions under the preview, import an SRT or VTT here, or add one yourself."}</p><div className={ui.emptyChips}><span>Text</span><span>·</span><span>Timing</span><span>·</span><span>Search</span><span>·</span><span>Undo</span></div></div>}
          </section>
        </aside>
        <aside data-inspector className={`${styles.controls} ${styles.styleSide}`} aria-label="Editing tools">
          <div className={styles.inspectorHeader}>
            <div className={ui.panelHead}><span className={ui.panelKicker}>EDITOR</span><h2 className={ui.panelTitle}>Editing tools</h2></div>
            <div data-inspector-nav className={styles.inspectorNav} role="group" aria-label="Editing tool groups">
              {inspectorGroups.filter(group => group.id !== "export" || !source).map(group => <button key={group.id} type="button" aria-pressed={inspector === group.id} aria-controls={`studio-${group.id}`} onClick={() => openInspector(group.id)}>{group.label}</button>)}
            </div>
          </div>
          {inspectorGroups.map(group => (
            <section key={group.id} id={`studio-${group.id}`} aria-label={group.title} ref={element => { if (element) inspectorSections.current[group.id] = element; else delete inspectorSections.current[group.id]; }} tabIndex={-1} className={styles.inspectorGroup} hidden={inspector !== group.id}>
              <h3 className="sr-only">{group.title}</h3>
              {group.id === "video" && <>
                <div className={ui.toolList} hidden={!!tool}>
                  <ToolHeading title="Video" description="Cuts, framing, visuals" />
                  {source ? <>
                    <ToolRow title="Clean up video" description="Silence, filler words and manual cuts" icon="wand" onClick={() => openTool("cleanup")} />
                    <div className={ui.toolCard}><div className={ui.toolCardHead}><span className={ui.toolIcon}><Icon name="crop" size={16} /></span><strong>Framing</strong></div><FramingControls value={framing} onChange={value=>{setFraming(value);invalidate();}} disabled={locked}/></div>
                    <ToolRow title="Clip maker" description="Start from a longer video" icon="scissors" onClick={() => openTool("clip")} />
                    <ToolRow title="Image B-roll & emoji" description="Synced to captions" icon="image" onClick={() => openTool("visuals")} />
                  </> : <>
                    <p className={styles.toolPlaceholder}>Upload a video to edit framing, cuts or visuals.</p>
                    <ToolRow title="Clip maker" description="Start from a longer video" icon="scissors" onClick={() => openTool("clip")} />
                  </>}
                </div>
                {source && <>
                  <div hidden={tool !== "cleanup"}><InspectorDetail title="Clean up video" description="Find moments to cut, then choose what to remove." label="Video" onBack={() => openTool("")}><CleanupControls key={source.url} duration={durationMs} hasAudio={!!source.media.audioTracks} hasWords={!!sourceWords.length} busy={!!busy} scanProgress={scanProgress} pauses={pauses} fillers={fillers} manual={manual} sourceTime={time*1000} onManual={addManualCut} onDelete={deleteManualCut} selected={selectedCuts} preview={skipPreview} onScan={options=>void scanPauses(options)} onFind={findFillers} onToggle={toggleCuts} onReset={()=>{setSelectedCuts(new Set());invalidate();}} onPreview={setSkipPreview} onSeek={ms=>{video.current?.pause();seek(ms/1000);}} onCancel={cancel} captionWarning={!!selectedFillers.length&&document.cues.some(cue=>cue.start!==null&&cue.end!==null&&selectedFillers.some(cut=>cue.start!<cut.end&&cue.end!>cut.start)&&!usableAlignment.some(entry=>entry.id===cue.id))}/></InspectorDetail></div>
                  <div hidden={tool !== "visuals"}><InspectorDetail title="Image B-roll & emoji" description="Attach a visual to a timed caption." label="Video" onBack={() => openTool("")}><OverlayControls key={`overlays-${source.url}`} cues={document.cues} selectedCueId={selected} overlays={overlays} onChange={value=>{setOverlays(value);invalidate();}} disabled={locked}/></InspectorDetail></div>
                </>}
                <div hidden={tool !== "clip"}><InspectorDetail title="Clip maker" description="Select a short range from a longer video." label="Video" onBack={() => openTool("")}><LongVideoClipMaker disabled={locked} onClip={(file,value)=>loadVideo(file,false,value)}/></InspectorDetail></div>
              </>}
              {group.id === "style" && (source ? <StyleControls style={style} access={accessEnabled?access:undefined} disabled={!!busy||membershipGated&&accessLoading} wordTimingAvailable={usableAlignment.some(cue=>cue.words.length>0)} onChange={changeStyle} onPreset={value => { setStyle(accessEnabled?accessibleStyle(value,access.premium):value); invalidate(); }} onError={setError} /> : <p className={styles.toolPlaceholder}>Upload a video first.</p>)}
              {group.id === "audio" && (source ? <>
                <div hidden={tool === "speakers"}>
                  {tool === "music" && <ToolBack label="Audio" onClick={() => openTool("")} />}
                  <ToolHeading title={tool === "music" ? "Background music" : "Audio mix"} description={tool === "music" ? "Set the music level and compare it to your source." : "Listen before exporting."} />
                  <FocusedToolContent><StudioAudioTools settings={audioSettings} onChange={value=>{setAudioSettings(value);invalidate();}} disabled={locked} sourceFile={source.file} sourceDuration={source.media.duration} sourceHasAudio={!!source.media.audioTracks} onPreviewStart={()=>{video.current?.pause();exportedVideo.current?.pause();}} view={tool === "music" ? "music" : "mix"} visible={inspector === "audio" && tool !== "speakers"}/></FocusedToolContent>
                  {!tool && <div className={ui.toolList}>
                    <ToolRow title="Background music" description="Add a track and set its level" icon="music" onClick={() => openTool("music")} />
                    <ToolRow title="Speaker labels" description="Name and color each voice" icon="user" onClick={() => openTool("speakers")} />
                  </div>}
                </div>
                <div hidden={tool !== "speakers"}><InspectorDetail title="Speaker labels" description="Name and color caption speakers." label="Audio" onBack={() => openTool("")}><SpeakerControls key={`speakers-${source.url}`} file={source.file} duration={source.media.duration} document={document} selectedCueId={selected} state={speakerState} onChange={value=>{setSpeakerState(value);invalidate();}} disabled={locked}/></InspectorDetail></div>
              </> : <p className={styles.toolPlaceholder}>Upload a video first.</p>)}
              {group.id === "publish" && (source ? <>
                <div className={ui.toolList} hidden={!!tool}>
                  <ToolHeading title="More tools" description="Optional steps after reviewing captions." />
                  <ToolRow title="Translate captions" description="Keep the timing, choose another language" icon="subtitle" onClick={() => openTool("translate")} />
                  <ToolRow title="YouTube chapters" description="Create timestamps and titles" icon="clock" onClick={() => openTool("chapters")} />
                </div>
                <div hidden={tool !== "translate"}><InspectorDetail title="Translate captions" description="Download separate subtitles in another language." label="Share" onBack={() => openTool("")}><TranslationTools key={`translation-${source.url}`} document={edited.document} durationMs={outputDuration} busy={locked} onStart={()=>asr.current?.cancel()}/></InspectorDetail></div>
                <div hidden={tool !== "chapters"}><InspectorDetail title="YouTube chapters" description="Make a list of timestamps to copy to YouTube." label="Share" onBack={() => openTool("")}><ChapterTools key={`chapters-${source.url}`} document={edited.document} durationMs={outputDuration} busy={locked}/></InspectorDetail></div>
              </> : <p className={styles.toolPlaceholder}>Upload a video first.</p>)}
              {group.id === "export" && <>
                <ToolHeading title="Export" description="Choose a finished video or editable subtitles." />
                <div className={ui.exportCard}>
                <div className={ui.exportLabel}><span className={ui.toolIcon}><Icon name="video" size={16} /></span><div><strong>Finished video</strong><small>Captions are visible in the video itself.</small></div><span className={ui.sourceBadge}>{format.toUpperCase()}</span></div>
                {!canExport && <p className={styles.toolPlaceholder}>Generate, import or add captions to export. An edited video can also be exported without captions.</p>}
                {canExport && <div className={styles.exportBar}><div className={ui.fieldPair}><label>Video format<select value={format} disabled={!!busy} onChange={event => { setFormat(event.target.value as "mp4" | "webm"); invalidate(); }}><option value="mp4">MP4</option><option value="webm">WebM</option></select></label><div className={ui.resolution}><span>Resolution</span><strong>{frameSize.width} × {frameSize.height}</strong></div></div><button type="button" className="button button-primary" disabled={locked || !!outputIssues.length} onClick={() => void render()}><Icon name="download" size={17} />{output ? "Render again" : "Create finished video"}</button>{needsRender && !output && busy !== "exporting" && <p className={styles.note} role="status">Your edits changed after the last export. Create a new video to include them.</p>}{!!outputIssues.length && <p className={styles.note} role="status">{outputIssues[0]}</p>}</div>}
                {busy === "exporting" && <div className={styles.progress} role="status"><progress max={100} value={progress} /><span>Exporting · {progress}%</span><button type="button" className="text-button" onClick={cancel}>Cancel export</button></div>}
                {output && <div className={styles.result}><video ref={exportedVideo} src={output.url} controls playsInline preload="metadata" aria-label="Exported captioned video" onPlay={() => video.current?.pause()} /><a className="button button-primary" href={output.url} download={output.name}>{edited.document.cues.length?"Download captioned video":"Download edited video"}</a></div>}
                </div>
                {source && !!document.cues.length && <>
                  <div className={ui.exportCard}><div className={ui.exportLabel}><span className={ui.toolIcon}><Icon name="subtitle" size={16} /></span><div><strong>Editable subtitles</strong><small>For Premiere Pro or another editor.</small></div><span className={ui.sourceBadge}>SRT</span></div>{captionDownload("srt")}</div>
                  <details className={styles.secondaryActions}><summary>More formats</summary><div className={styles.subtitleDownloads}>{captionDownload("vtt")}<DownloadButton label="Download transcript" filename={source.file.name.replace(/\.[^.]+$/,"")+"-transcript.txt"} content={()=>labeledDocument.cues.map(cue=>plainCaption(cue.text).trim()).filter(Boolean).join("\n")+"\n"} variant="secondary" disabled={!!busy||!edited.document.cues.length} onDownloaded={()=>{}} onError={setError}/></div></details>
          {accessEnabled&&<details className={styles.secondaryActions}><summary>Save or reopen a project</summary><div className={styles.membershipStatus}><button type="button" className="button button-secondary" onClick={()=>void saveProject()} disabled={!!busy||projectBusy||!access.signedIn}>{projectBusy?'Saving project…':project?'Save project changes':'Save caption project'}</button><a href="/account/projects" className="text-button">Your saved projects</a>{freeFeatures&&!access.signedIn&&<p><a href="/sign-in">Sign in</a> only if you want to save projects to your account. Captioning and downloads are free without signing in.</p>}<p>Saved projects keep your captions and style. Video cuts, framing, overlays and audio changes stay in this session.</p>{projectNotice&&<p role="status">{projectNotice}</p>}</div></details>}
          </>}
                
                {source && !!document.cues.length && <details className={styles.details}><summary>Video and export details</summary><p>{source.media.width} × {source.media.height} · {audioSettings.music ? "Music is mixed into the video export" : source.media.audioTracks ? "Source audio included in video export" : "This source has no audio track"}. Encoding support is checked on export. Video exports include your framing, overlays and audio settings; SRT/VTT contain only text and timing.</p><p>Download before leaving.</p></details>}
              </>}
            </section>
          ))}
        </aside>
      </div>
      {source && <section className={ui.timelineSection} aria-label="Caption timeline section">
        <CaptionTimeline key={source.url} document={previewCaptions.document} duration={shownView.duration/1000} time={projectTime/1000}
          selected={previewCaptions.document.cues.find(item=>captionSourceId(item.id)===selected)?.id ?? ""} busy={!!busy}
          onSeek={seekProject} onSelect={id=>{
            selectCue(captionSourceId(id));
            const item=previewCaptions.document.cues.find(cue=>cue.id===id);
            if(mappedPreview && item?.start!=null)seekProject(item.start/1000);
          }}
          onApply={next=>applyEdit(()=>next)} envelope={waveform} hasAudio={!!source.media.audioTracks} waveformProgress={waveformProgress}
          onWaveform={()=>void showWaveform()} onCancelWaveform={cancelWaveform} seekOnSelect={false} onPlayEditedAudio={playFromHere}
          sequence={sequence} sequenceView={shownView} sourceDurationMs={durationMs} captionReadOnly={mappedPreview} onSequenceEdit={updateSequence} />
        <ImageOverlayTrack key={source.url} overlays={overlays} selectedId={selectedImage} durationMs={outputDuration} timeMs={overlayTime}
          disabled={locked} onSelect={id=>{video.current?.pause();setSelectedImage(id);}} onChange={changeOverlays}
          onSeek={seconds=>seek(projectToSource(sequenceView,seconds*1000)/1000)} />
      </section>}
    {busy === "loading" && <div role="status" className={styles.note}>Checking your file… <button type="button" className="text-button" onClick={cancel}>Cancel</button></div>}
    {!source && (error || session.error) && <p role="alert" className={styles.error}>{error || session.error}</p>}
    {!source && session.notice && <p role="status" className={styles.note}>{session.notice}</p>}
  </section>;
}
