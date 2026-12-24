"use client";
import {
  StudioProvider,
  useStudioStore,
  useDomain,
  Clock,
  Interval,
  type InspectorGroup,
  type InspectorTool,
} from "./studio-store";
import { Rail, DrawerTabs, ExportButton } from "./studio-navigation";
import { TrackHead } from "./timeline-controls";
import { SelectionHeader } from "./inspector-ui";
import { useUploadAnalysis } from "./use-upload-analysis";
import { signature } from "./object-track";
import { useAppearance } from "./appearance";
import skin from "./appearance.module.css";
import {
  Heart,
  MessageCircle,
  Share2,
  AudioLines as AudioIcon,
  ScanFace,
  RectangleVertical,
  ChevronsUpDown,
  ArrowRight,
  X,
  Play as Listen,
  Pause,
  Check,
  SkipBack,
  SkipForward,
  Replace,
  Blend,
  Search,
  Palette,
  SlidersHorizontal,
  Plus,
} from "lucide-react";
import { frameIndex, projectFrames } from "./frame-index";
import { Grade, SourceTools } from "./scene-tools";
import {
  rampSource,
  replacement as openRamp,
  clipLook,
  clean,
  drawSource,
  finishFrame,
  maskPoint,
  drawInsert,
  type Finish,
} from "./social-effects";
import { Finishing } from "./finishing";
import {
  Subtitles,
  AudioLines,
  Layers,
  Scissors,
  Languages,
  ListChecks,
  PanelLeft,
} from "lucide-react";
import g from "./guide.module.css";
import { pricingAvailable } from "@/lib/pricing-visibility";
import {
  useEffect,
  useEffectEvent,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import { plainCaption } from "@/lib/subtitle-conversion";
import { FileUpload } from "@/components/tools/file-upload";
import { DownloadButton } from "@/components/tools/download-button";
import { UnsavedNavigation } from "@/features/srt-editor/unsaved-navigation";
import {
  editorSessionReducer,
  initialEditorSession,
  editorIsDirty,
} from "@/features/srt-editor/editor-session";
import {
  emptyEditor,
  openSubtitle,
  validateSubtitleFile,
  formatEditorTime,
  editorExportErrors,
  exportEditor,
  addEditorCue,
  deleteEditorCue,
  type EditorDocument,
} from "@/lib/subtitle-editor";
import {
  STUDIO_PRESETS,
  STUDIO_LIMITS,
  studioIssues,
  studioFilename,
  studioFont,
  loadStudioFonts,
  studioPlacement,
  activeStudioCues,
  autoCaptionSize,
  chooseAutoCaptionStyle,
  validateStudioFile,
  type StudioMedia,
  type StudioStyle,
} from "./studio-core";
import {
  prepareStudioFile,
  exportStudioVideo,
  exportEditedStudioVideo,
  exportSize,
  exportBitrate,
  type ExportResolution,
  type ExportFps,
} from "./studio-media";
import { STUDIO_ACCEPT, STUDIO_FORMAT_LABEL } from "./studio-limits";
import styles from "./studio.module.css";
import ui from "./workbench.module.css";
import {
  FocusedToolContent,
  InspectorDetail,
  ToolBack,
  ToolHeading,
  ToolRow,
} from "./inspector-ui";
import { StyleControls } from "./style-controls";
import { TranscriptCueRow } from "./transcript-cue-row";
import {
  captionDocument,
  type AsrProgress,
  type TimedText,
} from "../local-asr/asr-core";
import { requestHybridTranscript } from "../hybrid-processing/client";
import { extractStudioAudio, scanStudioEnvelope } from "./studio-audio";
import {
  GenerationControls,
  type StudioGenerationSettings,
} from "./generation-controls";
import type { AsrClient } from "../local-asr/asr-client";
import { MediaPlayerControls } from "./media-player-controls";
import {
  buildStudioAlignment,
  currentStudioAlignment,
  studioWordSpans,
  type StudioAlignment,
} from "./studio-alignment";
import { clearStudioTextRangeCache } from "./studio-text-ranges";
import { ReplaceWorkDialog } from "./replace-work-dialog";
import {
  freeCaptionAccess,
  captionAccess,
  type CaptionAccess,
} from "../membership/caption-policy";
import { memberRequest, type MemberStatus } from "../membership/member-client";
import {
  accessibleStyle,
  type CaptionProjectData,
} from "../membership/project-validation";
import { paintStudioWatermark } from "./studio-watermark";
import { CaptionTimeline } from "./caption-timeline";
import { sourceAudioGain, type AudioGap } from "./timeline-audio";
import { CleanupControls, type SilenceOptions } from "./cleanup-controls";
import {
  FILLERS,
  detectPauses,
  detectFillers,
  mergeCuts,
  type Cut,
} from "./studio-cleanup";
import {
  DEFAULT_FRAMING,
  framingSize,
  type VideoFraming,
} from "./studio-framing";
import { FramingControls } from "./framing-controls";
import { LongVideoClipMaker } from "./long-video-clip-maker";
import { TranslationTools } from "./translation-tools";
import { translateCaptionDocument, CaptionTranslationError, CaptionTranslationPausedError, spokenScriptMismatch, detectCaptionSource, type PartialCaptionTranslation } from "./caption-translate";
import { needsTranslation } from "../local-asr/translation-core";
import { ChapterTools } from "./chapter-tools";
import { SpeakerControls } from "./speaker-controls";
import { emptySpeakerState, prefixSpeakerNames } from "./studio-speakers";
import { OverlayControls } from "./overlay-controls";
import {
  isTimelineImage,
  studioTimelineOverlayFrameKey,
  type StudioOverlay,
} from "./studio-overlays";
import { ImageOverlayHandles, ImageOverlayTrack } from "./image-overlay-editor";
import {
  captionSourceId,
  retimeSequenceCaptions,
} from "./studio-sequence-captions";
import {
  splitSequence,
  emptySequence,
  projectSequence,
  projectToSource,
  sourceToProject,
  sourceOrderChanged,
  type SequenceEdit,
} from "./studio-sequence";
import type { TimeRange } from "./studio-cleanup";
import { DEFAULT_STUDIO_AUDIO, hasStudioAudioEdits } from "./studio-audio-mix";
import { StudioAudioTools } from "./studio-audio-tools";
import { paintStudioScene } from "./studio-visual";

const INSPECTOR_GROUPS = [
  { id: "style", label: "Captions", title: "Caption style" },
  { id: "video", label: "Video", title: "Framing, cuts and visuals" },
  { id: "audio", label: "Audio", title: "Audio and speakers" },
  { id: "layers", label: "Overlays", title: "Overlays and privacy" },
  { id: "cuts", label: "Transitions", title: "Transitions and replacement" },
  { id: "publish", label: "Translate", title: "Translation and chapters" },
  { id: "export", label: "Export", title: "Export video and files" },
] as const;
type Source = { file: File; url: string; media: StudioMedia; poster?: string };
function fileExtensionLabel(name: string) {
  const dot = name.lastIndexOf(".");
  return dot > 0 && dot < name.length - 1 ? name.slice(dot + 1).toUpperCase() : "Video";
}
function durationLabel(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}
function cueTimeLabel(ms: number | null) {
  if (ms === null) return "Check timing";
  return durationLabel(ms / 1000);
}
function initialSession() {
  const document = emptyEditor();
  return { ...initialEditorSession, document, saved: document };
}
async function sourceFingerprint(file: File) {
  // A bounded fingerprint for reattachment; no video is read into one large
  // allocation or uploaded. It is a matching aid, not a whole-file checksum.
  const bytes = await new Blob([
    String(file.size),
    file.slice(0, 65536),
    file.slice(Math.max(0, file.size - 65536)),
  ]).arrayBuffer();
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))]
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
}

export function CaptionStudio(props: Parameters<typeof EditorWorkspace>[0]) {
  return (
    <StudioProvider>
      <EditorWorkspace {...props} />
    </StudioProvider>
  );
}
function EditorWorkspace({
  autoSpeech = false,
  transcriptionAvailable = false,
  embedded = false,
  initialFile,
  accessEnabled = false,
  freeFeatures = false,
  initialProjectId,
  initialFraming,
  workflow = "captions",
}: {
  autoSpeech?: boolean;
  transcriptionAvailable?: boolean;
  embedded?: boolean;
  initialFile?: File;
  accessEnabled?: boolean;
  freeFeatures?: boolean;
  initialProjectId?: string;
  initialFraming?: VideoFraming;
  workflow?: "captions" | "burn";
}) {
  const { timelineState, selectionState, smartInsightsState, activeToolTab } =
    useStudioStore();
  const setTime = timelineState.seconds.set;
  const { theme, toggle } = useAppearance();
  const membershipGated = accessEnabled && !freeFeatures;
  const [source, setSource] = useState<Source | null>(null),
    [chosenStyle, setStyle] = useState<StudioStyle>(STUDIO_PRESETS[0]);
  const [access, setAccess] = useState<CaptionAccess>(() =>
    freeFeatures
      ? freeCaptionAccess()
      : {
          ...captionAccess(!accessEnabled, !accessEnabled),
          enabled: accessEnabled,
        },
  );
  const [accessLoading, setAccessLoading] = useState(accessEnabled),
    [accessError, setAccessError] = useState("");
  const style = useMemo(
    () =>
      accessEnabled
        ? accessibleStyle(chosenStyle, access.premium)
        : chosenStyle,
    [chosenStyle, accessEnabled, access.premium],
  );
  const styleTouched = useRef(false);
  // Preview paint reads the latest style through a ref so a colour tick
  // does not tear down/rebuild the whole draw effect (listeners, rAF loop
  // and a full font load) on every picker event.
  const styleRef = useRef(style);
  const styleVersion = useRef(0);
  const drawPreview = useRef<(() => void) | null>(null);
  const fontSignature = useRef("");
  const videoIdentity = useRef(""),
    projectRestored = useRef(false);
  const [project, setProject] = useState<{
      id: string;
      revision: number;
      title: string;
    } | null>(null),
    [projectBusy, setProjectBusy] = useState(false),
    [projectNotice, setProjectNotice] = useState("");
  const [cloudSaved, setCloudSaved] = useState<{
    document: EditorDocument;
    styleSignature: string;
  } | null>(null);
  const [session, dispatch] = useReducer(
    editorSessionReducer,
    undefined,
    initialSession,
  );
  const [, setShift] = useState("0"),
    [query, setQuery] = useState("");
  const textSelection = useRef<HTMLTextAreaElement>(null);
  const [editTarget, setEditTarget] = useState("");
  const selectedRow = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useDomain(selectionState.caption),
    [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState<
      "loading" | "exporting" | "transcribing" | "scanning" | null
    >(null),
    [error, setError] = useState(""),
    [loadStage, setLoadStage] = useState(""),
    [pendingFile, setPendingFile] = useState<File | null>(null),
    [previewReadyUrl, setPreviewReadyUrl] = useState(""),
    [layoutHint, setLayoutHint] = useState("");
  const [transcriptionStage, setTranscriptionStage] = useState(""),
    [transcriptionProgress, setTranscriptionProgress] =
      useState<AsrProgress | null>(null);
  const [genElapsed, setGenElapsed] = useState(0),
    [tourStep, setTourStep] = useState(0);
  const [transcriptMenu, setTranscriptMenu] = useState(false),
    [scriptOpen, setScriptOpen] = useState(false),
    [scriptText, setScriptText] = useState("");
  const originalTimings = useRef(new Map<string, { start: number | null; end: number | null }>());
  const rememberTimings = (doc: EditorDocument) => {
    originalTimings.current = new Map(doc.cues.map(cue => [cue.id, { start: cue.start, end: cue.end }]));
  };
  const tourSeen = useRef("");
  const asr = useRef<AsrClient | null>(null);
  const namesRef = useRef<string[]>([]);
  const [alignment, setAlignment] = useState<StudioAlignment>([]);
  const [pauses, setPauses] = useDomain(smartInsightsState.pauses),
    [fillers, setFillers] = useDomain(smartInsightsState.fillers);
  const [manual, setManual] = useState<Cut[]>([]);
  const [framing, setFraming] = useState<VideoFraming>(DEFAULT_FRAMING);
  const [speakerState, setSpeakerState] = useState(emptySpeakerState);
  const [overlays, setOverlays] = useState<StudioOverlay[]>([]);
  const [audioSettings, setAudioSettings] = useState(DEFAULT_STUDIO_AUDIO);
  const [mediaSequence, setMediaSequence] = useDomain(timelineState.sequence);
  const [selectedImage, setSelectedImage] = useDomain(selectionState.image);
  const videoEditsRef = useRef<readonly TimeRange[]>([]);
  const previewRange = useRef(0);
  const audioEditsRef = useRef<readonly AudioGap[]>([]);
  const [previewLevel, setPreviewLevel] = useState({ volume: 1, muted: false });
  const previewLevelRef = useRef(previewLevel);
  function monitorAudio(element: HTMLVideoElement) {
    const user = previewLevelRef.current;
    const gain = sourceAudioGain(
      audioEditsRef.current,
      element.currentTime * 1000,
    );
    const pos = sourceToProject(shownView, element.currentTime * 1000) / 1000;
    const fade = Math.max(
      0,
      Math.min(
        1,
        audioSettings.fadeIn ? pos / audioSettings.fadeIn : 1,
        audioSettings.fadeOut
          ? (shownView.duration / 1000 - pos) / audioSettings.fadeOut
          : 1,
      ),
    );
    const volume = Math.min(1, user.volume * gain * fade),
      muted =
        user.muted ||
        audioSettings.silent ||
        // Replace mode exports music only; the player must not keep
        // monitoring the original track underneath it.
        (audioSettings.replace && !!audioSettings.music) ||
        volume === 0;
    if (element.volume !== volume) element.volume = volume;
    if (element.muted !== muted) element.muted = muted;
    const hide =
      tracks.V1 ||
      videoEditsRef.current.some(
        (gap) =>
          element.currentTime * 1000 >= gap.start &&
          element.currentTime * 1000 < gap.end,
      );
    const visibility = hide ? "hidden" : "";
    if (element.style.visibility !== visibility) {
      element.style.visibility = visibility;
      element.parentElement?.toggleAttribute("data-picture-gap", hide);
    }
  }
  function updateMonitorLevel(next: { volume: number; muted: boolean }) {
    previewLevelRef.current = next;
    setPreviewLevel(next);
    if (video.current) monitorAudio(video.current);
  }
  const [translationBusy, setTranslationBusy] = useState(false);
  const locked = !!busy || translationBusy;
  const [inspector, setInspector] = useDomain(activeToolTab.section);
  const [cxTab, setCxTab] = useState<"templates" | "style">("templates");
  const [timingCueId, setTimingCueId] = useState<string | null>(null);
  // Keep the chosen template expanded when normal style edits mark it Custom.
  // Do not change the renderer's existing preset/custom-style semantics.
  const [cxBasePreset, setCxBasePreset] = useState(STUDIO_PRESETS[0].preset);
  const cxSelectedPreset = STUDIO_PRESETS.some(item => item.preset === chosenStyle.preset)
    ? chosenStyle.preset
    : chosenStyle.basePreset && STUDIO_PRESETS.some(item => item.preset === chosenStyle.basePreset)
      ? chosenStyle.basePreset : cxBasePreset;
  useEffect(() => {
    if (STUDIO_PRESETS.some(item => item.preset === chosenStyle.preset))
      setCxBasePreset(chosenStyle.preset);
  }, [chosenStyle.preset]);

  const [tool, setTool] = useDomain(activeToolTab.tool);
  const inspectorSections = useRef<
    Partial<Record<InspectorGroup, HTMLElement>>
  >({});
  const inspectorGroups =
    workflow === "burn"
      ? INSPECTOR_GROUPS.filter(
          (group) => group.id === "style" || group.id === "export",
        )
      : INSPECTOR_GROUPS;
  const [selectedCuts, setSelectedCuts] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [skipPreview, setSkipPreview] = useState(true),
    [scanProgress, setScanProgress] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [guides, setGuides] = useState(false);
  const [replacement, setReplacement] = useState<{
    message: string;
    action: () => void;
  } | null>(null);
  const [format, setFormat] = useState<"mp4" | "webm">("mp4"),
    [progress, setProgress] = useState(0);
  const [exportResolution, setExportResolution] =
      useState<ExportResolution>("original"),
    [exportFps, setExportFps] = useState<ExportFps>(30);
  const [output, setOutput] = useState<{ url: string; name: string } | null>(
    null,
  );
  const [needsRender, setNeedsRender] = useState(false);
  const exportedVideo = useRef<HTMLVideoElement>(null);
  const video = useRef<HTMLVideoElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    player = useRef<HTMLDivElement>(null),
    subtitleInput = useRef<HTMLInputElement>(null),
    videoInput = useRef<HTMLInputElement>(null);
  const job = useRef<AbortController | null>(null),
    generation = useRef(0),
    cueId = useRef(0),
    importId = useRef(0),
    revision = useRef(0);
  const document = session.document!,
    cue = document.cues.find((item) => item.id === selected);
  useEffect(() => {
    if (editTarget && editTarget === selected && textSelection.current) {
      textSelection.current.focus({ preventScroll: true });
      setEditTarget("");
    }
  }, [selected, editTarget]);
  useEffect(() => {
    if (selected && selectedRow.current) {
      const panel =
        selectedRow.current.closest<HTMLElement>("[data-cx-cue-list]") ??
        selectedRow.current.closest<HTMLElement>("[data-transcript]");
      if (panel) {
        const rect = selectedRow.current.getBoundingClientRect(),
          box = panel.getBoundingClientRect();
        if (rect.top < box.top || rect.bottom > box.bottom)
          panel.scrollTop += rect.top - box.top - 10;
      }
    }
  }, [selected]);
  const usableAlignment = useMemo(
    () => currentStudioAlignment(document, alignment),
    [document, alignment],
  );
  const issues = useMemo(
    () => studioIssues(document, source?.media.duration ?? 0),
    [document, source],
  );
  const durationMs = Math.round((source?.media.duration ?? 0) * 1000);
  const selectedPauses = useMemo(
    () => (pauses ?? []).filter((c) => selectedCuts.has(c.id)),
    [pauses, selectedCuts],
  );
  const selectedFillers = useMemo(
    () => (fillers ?? []).filter((c) => selectedCuts.has(c.id)),
    [fillers, selectedCuts],
  );
  const cuts = useMemo(
    () =>
      mergeCuts(
        [
          ...selectedPauses,
          ...selectedFillers,
          ...manual.filter((c) => selectedCuts.has(c.id)),
        ],
        durationMs,
      ),
    [selectedPauses, selectedFillers, manual, selectedCuts, durationMs],
  );
  const sequence = useMemo(
    () => mediaSequence ?? emptySequence(durationMs),
    [mediaSequence, durationMs],
  );
  const sequenceView = useMemo(
    () => projectSequence(sequence, cuts),
    [sequence, cuts],
  );
  const sourceView = useMemo(() => projectSequence(sequence), [sequence]);
  const shownView = skipPreview ? sequenceView : sourceView;
  const kept = sequenceView.kept;
  const audioGaps = sequenceView.audioGaps,
    videoGaps = sequenceView.pictureGaps;
  const outputDuration = sequenceView.duration;
  const mappedOutput = sourceOrderChanged(sequenceView, durationMs);
  const mappedPreview = sourceOrderChanged(shownView, durationMs);
  const edited = useMemo(
    () =>
      mappedOutput
        ? retimeSequenceCaptions(
            document,
            usableAlignment,
            kept,
            selectedFillers,
          )
        : { document, alignment: usableAlignment },
    [mappedOutput, document, usableAlignment, kept, selectedFillers],
  );
  const previewCaptions = useMemo(
    () =>
      shownView === sequenceView
        ? edited
        : mappedPreview
          ? retimeSequenceCaptions(
              document,
              usableAlignment,
              shownView.kept,
              [],
            )
          : { document, alignment: usableAlignment },
    [shownView, sequenceView, edited, mappedPreview, document, usableAlignment],
  );

  const grab = useRef({ x: 0, y: 0 });

  const [fx, setFx] = useState<Finish>(clean);
  const [collapsed, collapse] = useDomain(activeToolTab.collapsed),
    [search, setSearch] = useState(""),
    [searchOpen, setSearchOpen] = useState(false);
  const [zone, setZone] = useState("Shorts");
  const [review, setReview] = useState<"silence" | "filler" | "manual">(
    "silence",
  );
  const [reviewNonce, setReviewNonce] = useState(0);
  const [draft, setDraft] = useDomain(smartInsightsState.draft),
    [speech, status] = useDomain(smartInsightsState.speech);
  const {
    sourceWords,
    setSourceWords,
    scanNote,
    setScanNote,
    waveform,
    setWaveform,
    waveformProgress,
    setWaveformProgress,
    waveformJob,
    audioEnvelope,
    showWaveform,
    cancelWaveform,
    speechJob,
    stopSpeech,
    results,
  } = useUploadAnalysis(
    source,
    autoSpeech && !membershipGated && !initialProjectId,
    workflow,
    busy !== null,
  );
  const searchBox = useRef<HTMLInputElement>(null);
  const [notice, tell] = useState("");
  const [generatedTranslation, setGeneratedTranslation] = useState<{
    original: EditorDocument;
    translated: EditorDocument;
    target: string;
  } | null>(null);
  // Caption-language translation that failed after generation (e.g. Gemini
  // quota): keep the original captions and offer a visible one-tap retry
  // instead of silently leaving original-language captions on the video.
  const [pendingCaptionTranslation, setPendingCaptionTranslation] = useState<{
    original: EditorDocument;
    source: string;
    target: string;
    // Completed Gemini batches + progress kept while paused, so the
    // engine the user chooses only finishes the remaining captions.
    partial?: PartialCaptionTranslation;
    percent: number;
    message: string;
    engine: "gemini" | "device";
  } | null>(null);
  const musicLevel = useRef(0.18);
  const [title, setTitle] = useState(""),
    [ , markTitle] = useState(false);
  const [tracks, setTracks] = useDomain(timelineState.tracks),
    [context, inspect] = useDomain(selectionState.selectedElement),
    [styleTab, stylesOpen] = useDomain(activeToolTab.styles),
    [social, setSocial] = useState(false);
  const picked = sequence.pieces.find((p) => p.id === context?.id);
  // Caption-popup PiP only: timeline images also use fit:"popup" but have
  // their own size/position controls and must not be resized from Style.
  const pipOverlays = overlays.filter(
    (item) => item.kind === "image" && item.fit === "popup" && !isTimelineImage(item),
  );
  const videoId = context?.type === "video" ? picked?.v : undefined;
  const audioId = context?.type === "audio" ? picked?.a : undefined;
  const titleKey = source
    ? "aenural.title." +
      source.file.name +
      "-" +
      source.file.size +
      "-" +
      source.file.lastModified
    : "";
  const outputTitle =
    (title.trim() || "Untitled")
      .replace(/[^\p{L}\p{N} _.-]/gu, "_")
      .replace(/^[. ]+|[. ]+$/g, "") || "Untitled";
  function rename(value: string) {
    setTitle(value);
    markTitle(false);
    try {
      localStorage.setItem(titleKey, value);
      markTitle(true);
    } catch {}
  }
  const [dock, dockOpen] = useDomain(timelineState.dock);
  const resources = useRef(new Set<NonNullable<Finish["insert"]>>());
  useEffect(() => {
    if (fx.insert) resources.current.add(fx.insert);
  }, [fx.insert]);
  useEffect(
    () => () => {
      for (const item of resources.current) item.dispose();
      resources.current.clear();
    },
    [source],
  );
  function changeFx(next: Finish) {
    setFx(next);
    invalidate();
  }
  const staleMask =
    !tracks.V2 &&
    !!fx.mask?.signature &&
    fx.mask.signature !== signature(sequenceView, framing, fx);
  const hasEnhancements =
    social ||
    !!fx.clips ||
    !!fx.look ||
    !!fx.mask ||
    !!fx.insert ||
    !!fx.fade ||
    !!fx.transition ||
    sequence.pieces.some((piece) => piece.gainDb) ||
    JSON.stringify(framing) !== JSON.stringify(DEFAULT_FRAMING) ||
    tracks.V1 || tracks.V2 || tracks.CC ||
    mappedOutput ||
    videoGaps.length > 0 ||
    framing.ratio !== "source" ||
    !!overlays.length ||
    !!(
      speakerState.showLabels && Object.keys(speakerState.assignments).length
    ) ||
    hasStudioAudioEdits(audioSettings) ||
    audioGaps.length > 0;
  useEffect(() => {
    audioEditsRef.current = audioGaps;
    videoEditsRef.current = videoGaps;
    const el = video.current;
    if (el) monitorAudio(el);
  }, [audioGaps, videoGaps, source, tracks, audioSettings]);
  const outputIssues = useMemo(
    () =>
      hasEnhancements
        ? studioIssues(edited.document, outputDuration / 1000, true)
        : issues,
    [hasEnhancements, edited, outputDuration, issues],
  );
  function sequenceVisuals(doc: EditorDocument) {
    const byOriginal = new Map<string, string[]>();
    for (const item of doc.cues) {
      const id = captionSourceId(item.id),
        list = byOriginal.get(id) ?? [];
      list.push(item.id);
      byOriginal.set(id, list);
    }
    return {
      overlays: overlays.flatMap<StudioOverlay>((item) =>
        isTimelineImage(item)
          ? [item]
          : (byOriginal.get(item.cueId) ?? []).map((cueId) => ({
              ...item,
              cueId,
            })),
      ),
      speakerState: {
        ...speakerState,
        assignments: Object.fromEntries(
          doc.cues.flatMap((item) => {
            const assigned = speakerState.assignments[captionSourceId(item.id)];
            return assigned ? [[item.id, assigned]] : [];
          }),
        ),
      },
    };
  }
  const exportVisuals = useMemo(
    () => sequenceVisuals(edited.document),
    [edited.document, overlays, speakerState],
  );
  const monitorVisuals = useMemo(
    () => sequenceVisuals(previewCaptions.document),
    [previewCaptions.document, overlays, speakerState],
  );
  const labeledDocument = useMemo(
    () => prefixSpeakerNames(edited.document, exportVisuals.speakerState),
    [edited, exportVisuals],
  );
  const frameSize = source
    ? framingSize(source.media.width, source.media.height, framing)
    : { width: 16, height: 9 };
  // Complete dialogue is only for long-form full-width landscape.
  // Reels/shorts keep short cues/groups; punctuation still applies.
  const completeDialogue = !!source &&
    source.media.width >= source.media.height * 1.2 &&
    source.media.duration >= 60;
  const captionsDirty = cloudSaved
    ? cloudSaved.document !== document ||
      cloudSaved.styleSignature !== JSON.stringify(style)
    : editorIsDirty(session);
  const dirty = hasEnhancements || captionsDirty;
  const canExport = Boolean(document.cues.length || hasEnhancements);
  async function refreshAccess(signal?: AbortSignal) {
    try {
      const status = await memberRequest<MemberStatus>("access", { signal });
      setAccess(
        freeFeatures
          ? freeCaptionAccess(status.access.signedIn)
          : status.access,
      );
      setAccessError("");
    } catch (failure) {
      if (!signal?.aborted)
        setAccessError(
          failure instanceof Error
            ? failure.message
            : "Your account could not be checked.",
        );
    } finally {
      if (!signal?.aborted) setAccessLoading(false);
    }
  }
  const refreshMember = useEffectEvent((signal?: AbortSignal) => {
    void refreshAccess(signal);
  });
  useEffect(() => {
    if (!accessEnabled) return;
    const abort = new AbortController();
    queueMicrotask(() => {
      if (!abort.signal.aborted) refreshMember(abort.signal);
    });
    const focus = () => refreshMember(abort.signal);
    window.addEventListener("focus", focus);
    return () => {
      abort.abort();
      window.removeEventListener("focus", focus);
    };
  }, [accessEnabled]);
  const openInitial = useEffectEvent((file: File) => {
    void loadVideo(file, false, initialFraming);
  });
  useEffect(() => {
    if (!initialFile) return;
    const timer = setTimeout(() => openInitial(initialFile), 0);
    return () => clearTimeout(timer);
  }, [initialFile]);
  useEffect(
    () => () => {
      ++generation.current;
      job.current?.abort();
      waveformJob.current?.abort();
      asr.current?.cancel();
    },
    [],
  );
  useEffect(() => {
    const update = () =>
      setFullscreen(window.document.fullscreenElement === player.current);
    window.document.addEventListener("fullscreenchange", update);
    return () =>
      window.document.removeEventListener("fullscreenchange", update);
  }, []);
  useEffect(
    () => () => {
      if (source) URL.revokeObjectURL(source.url);
    },
    [source],
  );
  useEffect(() => () => clearStudioTextRangeCache(), [source?.url]);
  useEffect(() => {
    const element = exportedVideo.current;
    return () => {
      element?.pause();
      if (output) URL.revokeObjectURL(output.url);
    };
  }, [output]);

  useEffect(() => {
    const element = video.current,
      overlay = canvas.current;
    if (!element || !overlay || !source) return;
    let frame = 0,
      stopped = false,
      lastKey = "";
    const ctx = overlay.getContext("2d");
    if (!ctx) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const slots = shownView.kept;
    const rangeAt = (raw: number) =>
      slots.findIndex((k) => raw >= k.start - 0.03 && raw < k.end - 0.03);
    const current = rangeAt(element.currentTime * 1000);
    previewRange.current = current >= 0 ? current : 0;
    if (mappedPreview && current < 0 && slots.length && !element.seeking) {
      element.currentTime = slots[0].start / 1000 + 0.000002;
      setTime(element.currentTime);
    }
    let pending = false,
      latest: HTMLCanvasElement | OffscreenCanvas | undefined,
      lastInsert = -1;
    let decoder: Finish["insert"],
      pendingRamp = false,
      lastRamp = -1,
      warped: HTMLCanvasElement | OffscreenCanvas | undefined;
    if (Object.values(fx.clips ?? {}).some((c) => c.ramp))
      void openRamp(source.file, 0, durationMs)
        .then((d) => {
          if (stopped) d.dispose();
          else {
            decoder = d;
            draw();
          }
        })
        .catch(() => {
          if (!stopped)
            setError(
              "Unable to preview the speed ramp. Reset the ramp and try again.",
            );
        });
    function draw() {
      if (stopped) return;
      const raw = element!.currentTime * 1000;
      const shownTime = sourceToProject(shownView, raw),
        imageTime = sourceToProject(sequenceView, raw);
      const active = activeStudioCues(previewCaptions.document, shownTime);
      const animated =
        !preference.matches &&
        active.length > 0 &&
        (styleRef.current.animation !== "none" ||
          monitorVisuals.overlays.some(
            (o) =>
              !isTimelineImage(o) &&
              o.motion !== "none" &&
              active.some((c) => c.id === o.cueId),
          ));
      const wordKey = styleRef.current.wordHighlight
        ? JSON.stringify(
            studioWordSpans(active, previewCaptions.alignment, shownTime),
          )
        : "";
      const key =
        styleVersion.current +
        "|" +
        String(element!.paused) +
        active.map((c) => c.id).join("|") +
        preference.matches +
        wordKey +
        studioTimelineOverlayFrameKey(overlays, imageTime, preference.matches) +
        JSON.stringify(framing) +
        JSON.stringify(tracks) +
        overlays.length +
        // Time-dependent grouping/highlight/drift must repaint even when
        // animation is None or reduced-motion is on.
        (active.length ? Math.floor(shownTime / 50) : "");
      if (
        !fx.clips &&
        !fx.look &&
        !fx.mask &&
        !fx.fade &&
        !fx.insert &&
        key === lastKey
      )
        return;
      lastKey = key;
      ctx!.clearRect(0, 0, overlay!.width, overlay!.height);
      try {
        const local = clipLook(
          fx,
          sequenceView.slots,
          imageTime,
          sequenceView.duration,
        );
        const ramp = rampSource(fx, sequenceView.slots, imageTime);
        if (ramp != null && decoder && !pendingRamp && lastRamp !== ramp) {
          pendingRamp = true;
          lastRamp = ramp;
          decoder
            .frame(ramp)
            .then((f) => {
              if (!stopped) {
                pendingRamp = false;
                warped = f;
                draw();
              }
            })
            .catch(() => {
              if (!stopped) setError("Unable to read a speed ramp frame.");
            });
        }
        if (
          (fx.clips || fx.look) &&
          element!.readyState >= 2 &&
          element!.style.visibility !== "hidden"
        )
          drawSource(
            ctx!,
            overlay!.width,
            overlay!.height,
            element!.videoWidth,
            element!.videoHeight,
            framing,
            local.fx,
            local.t,
            local.duration,
            (x, y, w, h) =>
              ctx!.drawImage(
                ramp != null && warped ? warped : element!,
                x,
                y,
                w,
                h,
              ),
          );
        const insert = tracks.V2 ? undefined : fx.insert,
          inside =
            insert && imageTime >= insert.start && imageTime < insert.end;
        if (inside && insert) {
          if (!pending && lastInsert !== imageTime) {
            pending = true;
            lastInsert = imageTime;
            insert
              .frame(imageTime)
              .then((frame) => {
                if (!stopped) {
                  latest = frame;
                  pending = false;
                  draw();
                }
              })
              .catch(() => {
                pending = false;
                if (!stopped) setError("Choose a different replacement clip.");
              });
          }
          if (latest) drawInsert(ctx!, latest);
        }
        finishFrame(
          ctx!,
          imageTime,
          tracks.V2 ? { ...fx, mask: undefined } : fx,
          sequenceView.slots,
          framing,
          inside || element!.style.visibility === "hidden"
            ? undefined
            : element!,
        );
        paintStudioScene(
          ctx!,
          overlay!.width,
          overlay!.height,
          previewCaptions.document,
          shownTime,
          styleRef.current,
          studioFont(styleRef.current),
          preference.matches || element!.paused,
          previewCaptions.alignment,
          {
            framing,
            ...monitorVisuals,
            hideText: tracks.CC,
            overlays: tracks.V2 ? [] : monitorVisuals.overlays,
            timelineTime: imageTime,
            durationSeconds: source?.media.duration ?? 0,
          },
        );
        paintStudioWatermark(
          ctx!,
          overlay!.width,
          overlay!.height,
          accessEnabled && access.watermark,
        );
        setLayoutHint((previous) => (previous ? "" : previous));
      } catch (failure) {
        setLayoutHint(
          failure instanceof Error
            ? failure.message
            : "Review this caption's layout.",
        );
      }
    }
    function advance(ended = false) {
      if (
        !mappedPreview ||
        !slots.length ||
        element!.seeking ||
        (!ended && element!.paused)
      )
        return;
      const index = previewRange.current,
        range = slots[index];
      if (!range || (!ended && element!.currentTime * 1000 < range.end - 0.05))
        return;
      const next = slots[index + 1];
      if (!next) {
        element!.pause();
        return;
      }
      previewRange.current = index + 1;
      element!.currentTime = next.start / 1000 + 0.000002;
      setTime(element!.currentTime);
      if (ended)
        void element!
          .play()
          .catch(() => setError("Playback could not continue after a cut."));
    }
    function tick() {
      advance();
      monitorAudio(element!);
      draw();
      if (!element!.paused && !element!.ended)
        frame = requestAnimationFrame(tick);
    }
    function start() {
      cancelAnimationFrame(frame);
      tick();
    }
    function stop() {
      cancelAnimationFrame(frame);
      monitorAudio(element!);
      draw();
    }
    const update = () => {
      advance();
      monitorAudio(element!);
      draw();
    };
    const ended = () => advance(true);
    const sync = () => {
      const at = rangeAt(element!.currentTime * 1000);
      if (at >= 0) previewRange.current = at;
      monitorAudio(element!);
      draw();
    };
    element.addEventListener("loadeddata", sync);
    element.addEventListener("seeked", sync);
    element.addEventListener("seeking", sync);
    element.addEventListener("timeupdate", update);
    element.addEventListener("ended", ended);
    element.addEventListener("play", start);
    element.addEventListener("pause", stop);
    preference.addEventListener("change", draw);
    drawPreview.current = draw;
    draw();
    return () => {
      stopped = true;
      if (drawPreview.current === draw) drawPreview.current = null;
      decoder?.dispose();
      cancelAnimationFrame(frame);
      element.removeEventListener("loadeddata", sync);
      element.removeEventListener("seeked", sync);
      element.removeEventListener("seeking", sync);
      element.removeEventListener("timeupdate", update);
      element.removeEventListener("ended", ended);
      element.removeEventListener("play", start);
      element.removeEventListener("pause", stop);
      preference.removeEventListener("change", draw);
    };
  }, [
    source,
    document,
    accessEnabled,
    access.watermark,
    sequenceView,
    shownView,
    previewCaptions,
    mappedPreview,
    framing,
    overlays,
    monitorVisuals,
    fx,
    tracks,
    audioSettings,
  ]);

  // Style-only changes repaint the preview in place: no listener/rAF
  // teardown, and fonts reload only when the font itself changes.
  useEffect(() => {
    styleRef.current = style;
    styleVersion.current += 1;
    drawPreview.current?.();
  }, [style]);
  useEffect(() => {
    const signature =
      `${style.italic}|${style.weight}|${style.font}` +
      (document.cues.some((cue) => /\p{Script=Arabic}/u.test(cue.text))
        ? "|ar"
        : "");
    if (fontSignature.current === signature) return;
    fontSignature.current = signature;
    let live = true;
    void loadStudioFonts(style, document.cues).finally(() => {
      if (live) {
        styleVersion.current += 1;
        drawPreview.current?.();
      }
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [style.font, style.weight, style.italic, document]);

  function invalidate() {
    ++revision.current;
    if (output) setNeedsRender(true);
    exportedVideo.current?.pause();
    setOutput(null);
    setError("");
  }
  async function toggleFullscreen() {
    setError("");
    try {
      if (!player.current?.requestFullscreen || !window.document.exitFullscreen)
        throw new Error("Fullscreen is unavailable in this browser.");
      if (window.document.fullscreenElement === player.current)
        await window.document.exitFullscreen();
      else await player.current.requestFullscreen();
    } catch {
      setError("Fullscreen is unavailable in this browser.");
    }
  }
  function seek(value: number) {
    // Chromium may quantize a requested seek one microsecond early. Nudge the
    // preview two microseconds forward; subtitle/export timestamps never change.
    if (video.current && source) {
      video.current.currentTime = Math.min(
        source.media.duration,
        Math.max(0, value) + 0.000002,
      );
      setTime(video.current.currentTime);
      monitorAudio(video.current);
    }
  }
  function seekProject(value: number) {
    seek(projectToSource(shownView, value * 1000) / 1000);
  }
  function updateSequence(edit: SequenceEdit) {
    if (tracks.V1Lock && tracks.A1Lock) return false;
    if (projectSequence(edit, cuts).duration < 100) {
      setError(
        "Keep at least 0.1 seconds. Undo a cleanup cut or select a smaller clip.",
      );
      return false;
    }
    video.current?.pause();
    setMediaSequence(edit);
    invalidate();
    return true;
  }
  function changeOverlays(next: StudioOverlay[]) {
    if (tracks.V2Lock) return;
    setOverlays(next);
    invalidate();
  }
  function playFromHere() {
    const element = video.current;
    if (!element || busy || !shownView.kept.length) return;
    if (
      element.ended ||
      sourceToProject(shownView, element.currentTime * 1000) >=
        shownView.duration - 1
    )
      seekProject(0);
    monitorAudio(element);
    void element.play().catch(() => setError("Playback could not start."));
  }
  async function loadVideo(
    file: File,
    confirmed = false,
    nextFraming = DEFAULT_FRAMING,
  ) {
    if (busy || translationBusy) return;
    if (dirty && !confirmed) {
      setReplacement({
        message:
          "This replaces the video, captions and video edits. Download your edits first.",
        action: () => {
          void loadVideo(file, true, nextFraming);
        },
      });
      return;
    }
    video.current?.pause();
    job.current?.abort();
    const abort = new AbortController(),
      run = ++generation.current;
    job.current = abort;
    setBusy("loading");
    setPendingFile(file);
    setError("");
    setLoadStage("");
    try {
      const prepared = await prepareStudioFile(file, abort.signal, (stage, value) =>
        setLoadStage(`${stage}… ${value}%`),
      );
      const media = prepared.media;
      abort.signal.throwIfAborted();
      if (run !== generation.current) return;
      let restored:
        (CaptionProjectData & { id: string; revision: number }) | null = null;
      if (initialProjectId && !projectRestored.current) {
        restored = await memberRequest<
          CaptionProjectData & { id: string; revision: number }
        >("projects/" + initialProjectId, { signal: abort.signal });
        if (
          restored.source.filename !== file.name ||
          Math.abs(restored.source.durationSeconds - media.duration) > 0.05 ||
          restored.source.width !== media.width ||
          restored.source.height !== media.height ||
          (restored.source.fingerprint &&
            restored.source.fingerprint !== (await sourceFingerprint(file)))
        )
          throw new Error(
            "Choose the original video used in this project. Its name, size fingerprint and video details must match.",
          );
        projectRestored.current = true;
      }
      abort.signal.throwIfAborted();
      if (run !== generation.current) return;
      videoIdentity.current = crypto.randomUUID();
      setProject(
        restored
          ? {
              id: restored.id,
              revision: restored.revision,
              title: restored.title,
            }
          : null,
      );
      setCloudSaved(
        restored
          ? {
              document: restored.captions,
              styleSignature: JSON.stringify(restored.style),
            }
          : null,
      );
      setProjectNotice("");
      let name =
        restored?.title ||
        file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
      markTitle(false);
      try {
        const prior = localStorage.getItem(
          "aenural.title." +
            file.name +
            "-" +
            file.size +
            "-" +
            file.lastModified,
        );
        if (prior) {
          name = prior;
          markTitle(true);
        }
      } catch {}
      setTitle(name.slice(0, 100));
      inspect(null);
      setInspector("style");
      setTool("");
      setCxTab("templates");
      setCxBasePreset(STUDIO_PRESETS[0].preset);
      setTimingCueId(null);
      originalTimings.current = new Map();
      setTranscriptMenu(false);
      setScriptOpen(false);
      setScriptText("");
      stylesOpen(true);
      setTracks({});
      setSocial(false);
      timelineState.zoom.set(1);
      rewind(false);
      setIndex([]);
      stopSpeech();
      setScanNote("");
      setDraft(null);
      setFx(clean);
      setSearchOpen(false);
      collapse(false);

      tell("");
      back([]);
      forward([]);
      setSearch("");
      setGuides(false);
      dockOpen(false);
      waveformJob.current?.abort();
      waveformJob.current = null;
      audioEnvelope.current = null;
      setWaveform(null);
      setWaveformProgress(null);
      setFraming(nextFraming);
      setOverlays([]);
      setSpeakerState(emptySpeakerState());
      setAudioSettings(DEFAULT_STUDIO_AUDIO);
      audioEditsRef.current = [];
      videoEditsRef.current = [];
      setMediaSequence(null);
      setSelectedImage("");
      updateMonitorLevel({ volume: 1, muted: false });
      setPauses(null);
      setFillers(null);
      setManual([]);
      setSelectedCuts(new Set());
      setGeneratedTranslation(null);
      setPendingCaptionTranslation(null);
      setTranslationBusy(false);
      musicLevel.current = 0.18;
      setSourceWords([]);
      setSkipPreview(true);
      setSource({ file: prepared.file, media, url: prepared.previewUrl, poster: prepared.posterUrl });
      setPendingFile(null);
      dispatch({ type: "scratch", id: ++importId.current });
      setSelected("");
      setEditTarget("");
      setTime(0);
      setPlaying(false);
      setAlignment([]);
      setLayoutHint(prepared.note);
      setTranscriptionStage("");
      setTranscriptionProgress(null);
      setQuery("");
      setShift("0");
      styleTouched.current = false;
      if (source) setStyle(STUDIO_PRESETS[0]);
      invalidate();
      setNeedsRender(false);
      setInspector("style");
      setTool("");
      if (restored) {
        dispatch({
          type: "apply",
          document: restored.captions,
          notice: "Your saved caption project is open.",
        });
        rememberTimings(restored.captions);
        styleTouched.current = true;
        setStyle(restored.style);
        setAlignment(restored.alignment);
        setSelected(restored.captions.cues[0]?.id || "");
      }
    } catch (failure) {
      setPendingFile(null);
      if (!abort.signal.aborted)
        setError(
          failure instanceof Error
            ? failure.message
            : "This video could not be opened.",
        );
    } finally {
      if (job.current === abort) {
        job.current = null;
        setBusy(null);
      }
    }
  }
  async function importCaptions(file?: File, confirmed = false) {
    if (!file || busy || !source) return;
    if (
      (captionsDirty || overlays.length || speakerState.speakers.length) &&
      document.cues.length &&
      !confirmed
    ) {
      setReplacement({
        message:
          "This replaces your captions and clears any captions’ speaker labels and visual overlays. Download your edits first.",
        action: () => {
          void importCaptions(file, true);
        },
      });
      return;
    }
    const run = ++generation.current;
    setBusy("loading");
    setError("");
    try {
      validateSubtitleFile(file);
      const bytes = await file.arrayBuffer();
      if (run !== generation.current) return;
      const loaded = openSubtitle(file, bytes);
      if (loaded.cues.length > STUDIO_LIMITS.cues)
        throw new Error("Import up to 5000 captions.");
      dispatch({ type: "apply", document: loaded });
      rememberTimings(loaded);
      setQuery("");
      setTranscriptMenu(false);
      setScriptOpen(false);
      setScriptText("");
      setGeneratedTranslation(null);
      setPendingCaptionTranslation(null);
      setAlignment([]);
      setSpeakerState(emptySpeakerState());
      setOverlays((previous) => previous.filter(isTimelineImage));
      setSelected(loaded.cues[0]?.id ?? "");
      if (loaded.cues[0]?.start != null) seek(loaded.cues[0].start / 1000);
      go("style");
      invalidate();
    } catch (failure) {
      if (run === generation.current)
        setError(
          failure instanceof Error
            ? failure.message
            : "These captions could not be read.",
        );
    } finally {
      if (run === generation.current) setBusy(null);
    }
  }
  function applyEdit(operation: () => EditorDocument) {
    try {
      dispatch({ type: "apply", document: operation() });
      invalidate();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "This edit could not be applied.",
      );
    }
  }
  function addCaption() {
    if (!source || busy) return;
    if (document.cues.length >= STUDIO_LIMITS.cues) {
      setError(`Use ${STUDIO_LIMITS.cues} captions or fewer.`);
      return;
    }
    try {
      let id = `studio-${++cueId.current}`;
      while (document.cues.some((item) => item.id === id)) id = `studio-${++cueId.current}`;
        added = addEditorCue(document, id).cues.find((item) => item.id === id)!;
      const durationMsTotal = Math.floor(source.media.duration * 1000);
      const start = Math.min(
        Math.round(timelineState.seconds.get() * 1000),
        Math.max(0, durationMsTotal - Math.min(2000, durationMsTotal)),
      );
      const nextStart = document.cues
        .map((item) => item.start)
        .filter((value): value is number => value !== null && value > start)
        .sort((a, b) => a - b)[0];
      const next = {
        ...added,
        start,
        end: Math.min(
          start + 2000,
          Math.floor(source.media.duration * 1000),
          nextStart ?? Number.POSITIVE_INFINITY,
        ),
      };
      if (next.end <= next.start) next.end = next.start + 500;
      const index = document.cues.findIndex(
          (item) => item.start !== null && item.start > start,
        ),
        cues = [...document.cues];
      cues.splice(index < 0 ? cues.length : index, 0, next);
      video.current?.pause();
      setQuery("");
      dispatch({ type: "apply", document: { ...document, cues } });
      originalTimings.current.set(id, { start: next.start, end: next.end });
      setSelected(id);
      setEditTarget(id);
      invalidate();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "A caption could not be added.",
      );
    }
  }
  function resetTimings() {
    setTranscriptMenu(false);
    if (!document.cues.length || busy) return;
    if (!originalTimings.current.size) {
      setError("Original timings are not available for these captions yet. Generate or import captions first.");
      return;
    }
    let resetCount = 0;
    const cues = document.cues.map(cue => {
      const original = originalTimings.current.get(cue.id);
      if (original) resetCount++;
      return original ? { ...cue, start: original.start, end: original.end, startDraft: undefined, endDraft: undefined } : cue;
    });
    if (!resetCount) {
      setError("Original timings are not available for these captions yet. Generate or import captions first.");
      return;
    }
    dispatch({ type: "apply", document: { ...document, cues }, notice: `Timings reset for ${resetCount} caption${resetCount === 1 ? "" : "s"}. Your text edits were kept.` });
    invalidate();
  }
  function applyOwnScript() {
    const script = scriptText.trim();
    if (!script || !document.cues.length || busy) return;
    const lines = script.split(/\n+/).map(line => line.trim()).filter(Boolean);
    let texts: string[];
    if (lines.length === document.cues.length) {
      texts = lines;
    } else {
      const sentences = script.replace(/\s+/g, " ").match(/[^.!?…؟۔।]+[.!?…؟۔।]*/g)?.map(part => part.trim()).filter(Boolean) ?? [];
      if (sentences.length === document.cues.length) {
        texts = sentences;
      } else {
        const words = script.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
        const weights = document.cues.map(cue => Math.max(1, (cue.end ?? 0) - (cue.start ?? 0)));
        const totalWeight = weights.reduce((sum, weight) => sum + weight, 0) || 1;
        let cursor = 0;
        texts = document.cues.map((cue, index) => {
          const remainingCues = document.cues.length - index;
          const share = index === document.cues.length - 1
            ? words.length - cursor
            : Math.max(words.length - cursor > remainingCues - 1 ? 1 : 0, Math.round(words.length * weights[index] / totalWeight));
          const take = Math.min(words.length - cursor, share);
          const text = words.slice(cursor, cursor + take).join(" ");
          cursor += take;
          return text;
        });
        if (cursor < words.length && texts.length) texts[texts.length - 1] = `${texts[texts.length - 1]} ${words.slice(cursor).join(" ")}`.trim();
      }
    }
    if (texts.some((text) => !text.trim())) {
      setError("Your script is too short for these captions — some captions would become empty. Add more text or use one line per caption.");
      return;
    }
    const cues = document.cues.map((cue, index) => ({ ...cue, text: texts[index] ?? cue.text }));
    dispatch({ type: "apply", document: { ...document, cues }, notice: "Your script is now on the captions. Timings were kept exactly the same." });
    setScriptOpen(false);
    setScriptText("");
    invalidate();
  }
  function changeStyle(value: Partial<StudioStyle>) {
    if (tracks.CCLock) return;
    styleTouched.current = true;
    setStyle((previous) => {
      const next = { ...previous, preset: "Custom", basePreset: previous.basePreset ?? previous.preset, ...value };
      if (value.position && value.position !== "custom" && value.y === undefined)
        return studioPlacement(next, value.position);
      return value.y !== undefined ? { ...next, position: "custom" } : next;
    });
    invalidate();
  }
  function toggleCuts(candidates: Cut[], enabled: boolean) {
    if (tracks.V1Lock || tracks.A1Lock || tracks.CCLock) {
      setError("Unlock the linked tracks before cutting.");
      return false;
    }
    if (busy) return;
    const next = new Set(selectedCuts);
    for (const cut of candidates) {
      if (enabled) next.add(cut.id);
      else next.delete(cut.id);
    }
    const nextKept = projectSequence(
      sequence,
      mergeCuts(
        [...(pauses ?? []), ...(fillers ?? []), ...manual].filter((c) =>
          next.has(c.id),
        ),
        durationMs,
      ),
    );
    if (enabled && nextKept.duration < 100) {
      setError("Keep at least 0.1 seconds. Unselect another cut first.");
      return;
    }
    setSelectedCuts(next);
    invalidate();
    return true;
  }
  function addManualCut(start: number, end: number) {
    if (tracks.A1Lock || tracks.V1Lock || tracks.CCLock) {
      setError("Unlock the linked tracks to remove a section.");
      return;
    }
    if (busy) return;
    start = Math.round(start);
    end = Math.round(end);
    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end > durationMs ||
      end - start < 30
    ) {
      setError(
        "Enter a cut within the source video, at least 0.03 seconds long.",
      );
      return;
    }
    if (manual.length >= 100) {
      setError("Use up to 100 manual cuts per video.");
      return;
    }
    const cut: Cut = {
      id: `manual-${start}-${end}`,
      start,
      end,
      kind: "manual",
      label: "Manual cut",
    };
    if (manual.some((c) => c.id === cut.id)) {
      setError("That cut is already in your list.");
      return;
    }
    if (
      projectSequence(sequence, mergeCuts([...cuts, cut], durationMs))
        .duration < 100
    ) {
      setError("Keep at least 0.1 seconds. Shorten or unselect a cut first.");
      return;
    }
    setManual([...manual, cut]);
    setSelectedCuts(new Set([...selectedCuts, cut.id]));
    invalidate();
  }
  function deleteManualCut(cut: Cut) {
    if (busy || tracks.A1Lock || tracks.V1Lock || tracks.CCLock) return;
    setManual((previous) => previous.filter((c) => c.id !== cut.id));
    setSelectedCuts(
      (previous) => new Set([...previous].filter((id) => id !== cut.id)),
    );
    invalidate();
  }
  async function scanPauses(options: SilenceOptions) {
    if (!source || busy || !source.media.audioTracks) return;
    cancelWaveform();
    const abort = new AbortController();
    job.current = abort;
    setBusy("scanning");
    setScanProgress(0);
    setError("");
    video.current?.pause();
    try {
      const envelope =
        audioEnvelope.current ??
        (await scanStudioEnvelope(
          source.file,
          source.media.duration,
          abort.signal,
          setScanProgress,
          source.media.selectedAudioTrack,
        ));
      abort.signal.throwIfAborted();
      audioEnvelope.current = envelope;
      setWaveform(envelope);
      const next = detectPauses(
        envelope,
        10,
        durationMs,
        options.threshold,
        options.minimum,
        options.pad,
      );
      const valid = new Set(
        [...(fillers ?? []), ...manual, ...next].map((c) => c.id),
      );
      setSelectedCuts(
        (previous) => new Set([...previous].filter((id) => valid.has(id))),
      );
      setScanNote("");
      setPauses(next);
      invalidate();
    } catch (failure) {
      if (!abort.signal.aborted)
        setError(
          failure instanceof Error
            ? failure.message
            : "Could not analyze the audio.",
        );
    } finally {
      if (job.current === abort) {
        job.current = null;
        setScanProgress(null);
        setBusy(null);
      }
    }
  }
  function findFillers(query: string) {
    if (busy || !sourceWords.length) return;
    try {
      const next = detectFillers(sourceWords, query, durationMs);
      const valid = new Set(
        [...(pauses ?? []), ...manual, ...next].map((c) => c.id),
      );
      setSelectedCuts(
        (previous) => new Set([...previous].filter((id) => valid.has(id))),
      );
      setFillers(next);
      invalidate();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not find filler words.",
      );
    }
  }
  async function render() {
    if (!source || locked) return;
    if (staleMask) {
      setError(
        "Framing or cuts changed. Track the mask again before exporting.",
      );
      return;
    }
    if (speechJob.current) stopSpeech();
    const abort = new AbortController();
    job.current = abort;
    setBusy("exporting");
    setProgress(0);
    invalidate();
    const version = revision.current;
    video.current?.pause();
    try {
      const policy = membershipGated
        ? (
            await memberRequest<{ access: CaptionAccess }>("exports", {
              method: "POST",
              body: "{}",
              signal: abort.signal,
            })
          ).access
        : access;
      setAccess(policy);
      if (membershipGated && source.media.duration > policy.maxSeconds)
        throw new Error(
          `Your plan supports videos up to ${policy.maxSeconds} seconds.`,
        );
      const exportStyle = accessEnabled
        ? accessibleStyle(style, policy.premium)
        : style;
      const blob = hasEnhancements || exportResolution !== "original" || exportFps !== 30
        ? await exportEditedStudioVideo(
            source.file,
            source.media,
            tracks.CC ? { ...edited.document, cues: [] } : edited.document,
            exportStyle,
            format,
            kept,
            abort.signal,
            (value) => setProgress(Math.max(0, Math.min(100, Math.round(value)))),
            edited.alignment,
            accessEnabled && policy.watermark,
            {
              finish: tracks.V2 ? { ...fx, mask: undefined, insert: undefined } : fx,
              slots: sequenceView.slots,
              framing,
              ...exportVisuals,
              ...(tracks.V2 ? { overlays: [] } : {}),
              social60: social && framing.ratio === "9:16",
              resolution: exportResolution,
              fps: exportFps,
              audio: { ...audioSettings, seconds: outputDuration / 1000 },
              audioGaps,
              videoGaps,
            },
          )
        : await exportStudioVideo(
            source.file,
            source.media,
            document,
            exportStyle,
            format,
            abort.signal,
            (value) => setProgress(Math.max(0, Math.min(100, Math.round(value)))),
            usableAlignment,
            accessEnabled && policy.watermark,
            { resolution: exportResolution, fps: exportFps },
          );
      abort.signal.throwIfAborted();
      if (version !== revision.current)
        throw new Error(
          "The project changed during export. Export again to include your changes.",
        );
      setNeedsRender(false);
      setOutput({
        url: URL.createObjectURL(blob),
        name: edited.document.cues.length
          ? studioFilename(outputTitle + ".mp4", format)
          : outputTitle + `-edited.${format}`,
      });
    } catch (failure) {
      if (!abort.signal.aborted)
        setError(
          failure instanceof Error
            ? failure.message
            : "Video export failed. Try another format.",
        );
    } finally {
      if (job.current === abort) {
        job.current = null;
        setBusy(null);
      }
    }
  }
  async function generateCaptions(
    settings: StudioGenerationSettings,
    confirmed = false,
  ) {
    if (!source || busy || !source.media.audioTracks) return;
    if (
      settings.mode === "server" &&
      (!transcriptionAvailable ||
        !settings.consent ||
        settings.token.length < 32)
    )
      return;
    if (document.cues.length && !confirmed) {
      setReplacement({
        message:
          "Generating again replaces the captions and clears any speaker labels and caption-linked visuals. Download your edits first.",
        action: () => {
          void generateCaptions(settings, true);
        },
      });
      return;
    }
    stopSpeech();
    const names = (settings.names ?? "").split(/[,\n]/).map((n) => n.trim()).filter(Boolean).slice(0, 1000);
    namesRef.current = names;
    const abort = new AbortController();
    job.current = abort;
    setBusy("transcribing");
    setError("");
    dispatch({ type: "apply", document });
    setTranscriptionProgress(null);
    video.current?.pause();
    try {
      let jobId: string | undefined;
      if (membershipGated) {
        const permission = await memberRequest<{
          jobId: string;
          access: CaptionAccess;
        }>("jobs", {
          method: "POST",
          body: JSON.stringify({
            videoId: videoIdentity.current,
            duration: source.media.duration,
            quality: settings.quality,
          }),
          signal: abort.signal,
        });
        jobId = permission.jobId;
        setAccess(permission.access);
      }
      setTranscriptionStage("Preparing audio");
      let captions: EditorDocument, words: TimedText[];
      let detectedLanguage = settings.language;
      const transcriptionLanguage = settings.language === "hi-Latn" ? "hi" : settings.language;
      if (settings.mode === "gemini") {
        try {
          const { transcribeWithGemini } = await import("./gemini-captions");
          const result = await transcribeWithGemini(
            source.file,
            source.media.duration,
            transcriptionLanguage,
            abort.signal,
            setTranscriptionStage,
            source.media.selectedAudioTrack,
            names,
          );
          captions = captionDocument(
            result.words,
            source.media.duration,
            source.file.name,
            true,
            names,
            { completeDialogue },
          );
          words = result.words;
          if (result.language) detectedLanguage = result.language;
        } catch (geminiFailure) {
          if (abort.signal.aborted) throw geminiFailure;
          setTranscriptionStage("Gemini unavailable — using Whisper on-device…");
          const [{ AsrClient }, { transcribeStudioOnDevice }] =
            await Promise.all([
              import("../local-asr/asr-client"),
              import("./studio-transcription"),
            ]);
          asr.current ??= new AsrClient();
          const result = await transcribeStudioOnDevice(
            source.file,
            source.media.duration,
            { ...settings, mode: "device", language: transcriptionLanguage, completeDialogue },
            asr.current,
            abort.signal,
            (value) =>
              setTranscriptionProgress((previous) => ({
                ...value,
                warning: value.warning ?? previous?.warning,
              })),
            (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
            source.media.selectedAudioTrack,
          );
          smartInsightsState.language.set(result.detectedLanguage);
          if (result.detectedLanguage) detectedLanguage = result.detectedLanguage;
          smartInsightsState.speechSeconds.set(result.speechSeconds);
          captions = result.document;
          words = result.words;
        }
      } else if (settings.mode === "server") {
        const audio = await extractStudioAudio(
          source.file,
          source.media.duration,
          abort.signal,
          source.media.selectedAudioTrack,
        );
        const result = await requestHybridTranscript(
          audio,
          source.media.duration,
          settings.token,
          abort.signal,
          setTranscriptionStage,
        );
        captions = captionDocument(
          result.words,
          result.duration,
          source.file.name,
          true,
          names,
          { completeDialogue },
        );
        words = result.words;
        detectedLanguage = "en";
      } else {
        const [{ AsrClient }, { transcribeStudioOnDevice }] = await Promise.all(
          [import("../local-asr/asr-client"), import("./studio-transcription")],
        );
        abort.signal.throwIfAborted();
        asr.current ??= new AsrClient();
        const labels: Record<AsrProgress["stage"], string> = {
          preparing: "Preparing audio",
          loading: "Loading speech model",
          download: "Downloading speech model",
          detecting: "Checking for speech",
          transcribing: "Transcribing, please wait…",
          translating: "Translating",
          building: "Preparing captions",
        };
        const result = await transcribeStudioOnDevice(
          source.file,
          source.media.duration,
          { ...settings, language: transcriptionLanguage, completeDialogue },
          asr.current,
          abort.signal,
          (value) => {
            setTranscriptionStage(labels[value.stage]);
            setTranscriptionProgress((previous) => ({
              ...value,
              warning: value.warning ?? previous?.warning,
            }));
          },
          (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
          source.media.selectedAudioTrack,
        );
        smartInsightsState.language.set(result.detectedLanguage);
          if (result.detectedLanguage) detectedLanguage = result.detectedLanguage;
        smartInsightsState.speechSeconds.set(result.speechSeconds);
        captions = result.document;
        words = result.words;
      }
      abort.signal.throwIfAborted();
      let finalCaptions = captions;
      let translationNote = "";
      // Spoken-language script enforcement (all languages): an explicit
      // spoken language means captions in that language/native script.
      // Gemini may return another script (Hindi/Devanagari for spoken
      // Urdu) or another language entirely; convert the cues to the
      // selected spoken language. This is not the Same-as-original bug:
      // with Detect language nothing here runs. To translate finished
      // captions into another language, use Captions \u2192 Translate.
      const explicitSpokenLanguage =
        settings.language && settings.language !== "auto" ? settings.language : null;
      const scriptCheck = explicitSpokenLanguage
        ? spokenScriptMismatch(captions.cues.map((cue) => cue.text).join(" "), explicitSpokenLanguage)
        : { mismatch: false, detectedSource: detectedLanguage };
      const spokenMismatch = Boolean(
        explicitSpokenLanguage &&
        (scriptCheck.mismatch ||
          // Hinglish already in Roman letters needs no conversion.
          (explicitSpokenLanguage !== "hi-Latn" &&
            detectedLanguage && detectedLanguage !== "auto" && needsTranslation(detectedLanguage, explicitSpokenLanguage))),
      );
      const effectiveTarget = spokenMismatch ? explicitSpokenLanguage : null;
      const effectiveSource = scriptCheck.mismatch ? scriptCheck.detectedSource : detectedLanguage;
      if (effectiveTarget && needsTranslation(effectiveSource, effectiveTarget) && captions.cues.length) {
        setTranscriptionStage("Translating captions… 0%");
        try {
          finalCaptions = await translateCaptionDocument(
            captions,
            effectiveSource,
            effectiveTarget,
            abort.signal,
            (percent, label) => setTranscriptionStage(label ?? `Translating captions… ${percent}%`),
            "gemini",
            undefined,
            names,
            completeDialogue,
          );
          setGeneratedTranslation({
            original: captions,
            translated: finalCaptions,
            target: effectiveTarget,
          });
          setPendingCaptionTranslation(null);
          translationNote = " Translated captions are on the video — original kept in the Translate panel.";
        } catch (translationFailure) {
          if (abort.signal.aborted) throw translationFailure;
          // Ask the user first: never switch engines automatically.
          // Pause with completed batches/progress preserved and offer
          // Switch to on-device / Retry Gemini / Keep original captions.
          const paused = translationFailure instanceof CaptionTranslationPausedError ? translationFailure : null;
          setGeneratedTranslation(null);
          // A language-configuration error cannot be fixed by switching
          // engines, so it must not create an ask-first pending prompt.
          if (translationFailure instanceof CaptionTranslationError && translationFailure.code === "language" && !paused) {
            setPendingCaptionTranslation(null);
            translationNote = ` ${translationFailure.message} Captions are still in the original language.`;
          } else {
            setPendingCaptionTranslation({
              original: captions,
              source: effectiveSource,
              target: effectiveTarget,
              partial: paused?.partial,
              percent: paused?.partial.percent ?? 0,
              message: translationFailure instanceof Error ? translationFailure.message : "Gemini translation stopped.",
              engine: "gemini",
            });
            translationNote = paused
              ? effectiveTarget === "hi-Latn" || effectiveSource === "hi-Latn"
                ? ` Gemini stopped at ${paused.partial.percent}% — captions are still in the original language. On-device translation cannot do Hinglish, so retry Gemini below or keep the original captions.`
                : ` Gemini stopped at ${paused.partial.percent}% — captions are still in the original language. Choose below whether to switch to on-device translation to finish.`
              : " Caption translation did not finish — captions are still in the original language. Choose below how to continue.";
          }
        }
      } else {
        setGeneratedTranslation(null);
        setPendingCaptionTranslation(null);
      }
      abort.signal.throwIfAborted();
      let autoStyleNote = "";
      if (!styleTouched.current) {
        // Instant auto preset: facts already known, one tiny frame sample
        // for brightness/contrast (capped, never delays captions).
        let brightness: number | null = null, contrast: number | null = null;
        try {
          const el = video.current;
          if (el && el.videoWidth > 0) {
            const c = document.createElement("canvas");
            c.width = 48; c.height = 27;
            const cx = c.getContext("2d", { willReadFrequently: true });
            if (cx) {
              cx.drawImage(el, 0, 0, 48, 27);
              const data = cx.getImageData(0, 0, 48, 27).data;
              let sum = 0; const lums: number[] = [];
              for (let i = 0; i < data.length; i += 16) {
                const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
                lums.push(lum); sum += lum;
              }
              brightness = sum / Math.max(1, lums.length);
              contrast = Math.sqrt(lums.reduce((a, v) => a + (v - brightness!) ** 2, 0) / Math.max(1, lums.length)) * 2;
            }
          }
        } catch { /* brightness is optional */ }
        const speechSeconds = finalCaptions.cues.reduce(
          (a, cue) => a + Math.max(0, ((cue.end ?? 0) - (cue.start ?? 0)) / 1000), 0);
        const auto = chooseAutoCaptionStyle({
          width: frameSize.width,
          height: frameSize.height,
          durationSeconds: source.media.duration,
          language: effectiveTarget ?? detectedLanguage,
          text: finalCaptions.cues.slice(0, 12).map((cue) => cue.text).join(" "),
          wordsPerMinute: speechSeconds > 5 ? words.length / (speechSeconds / 60) : 0,
          brightness,
          contrast,
        });
        setStyle(accessEnabled ? accessibleStyle(auto.style, access.premium) : auto.style);
        autoStyleNote = ` Auto style: ${auto.style.preset} (${auto.reason}). Change it anytime in Styles.`;
      }
      dispatch({
        type: "apply",
        document: finalCaptions,
        notice: "Your captions are ready to edit." + translationNote + autoStyleNote,
      });
      rememberTimings(finalCaptions);
      setAlignment(buildStudioAlignment(captions, words));
      setSpeakerState(emptySpeakerState());
      setOverlays((previous) => previous.filter(isTimelineImage));
      results(words, durationMs);
      setDraft(null);
      if (captions.cues[0]?.start != null) seek(captions.cues[0].start / 1000);
      setSelectedCuts(
        (previous) =>
          new Set([...previous].filter((id) => !id.startsWith("filler-"))),
      );
      if (jobId)
        void memberRequest("jobs/" + jobId + "/complete", {
          method: "POST",
          body: "{}",
        }).catch(() => {});
      setSelected(finalCaptions.cues[0]?.id ?? "");
      setTranscriptionStage((previous) =>
        previous.startsWith("Server cleanup") ? previous : "Captions ready",
      );
      invalidate();
    } catch (failure) {
      setTranscriptionStage((previous) =>
        previous.startsWith("Server cleanup")
          ? previous
          : abort.signal.aborted
            ? "Transcription stopped"
            : "Transcription failed",
      );
      if (!abort.signal.aborted)
        setError(
          failure instanceof Error
            ? failure.message
            : "Transcription failed. Try again.",
        );
    } finally {
      if (job.current === abort) {
        job.current = null;
        setBusy(null);
      }
    }
  }
  async function retryPendingCaptionTranslation(
    engine: "gemini" | "device",
    confirmed = false,
  ) {
    const pending = pendingCaptionTranslation;
    if (!pending || busy) return;
    const signature = (doc: EditorDocument) =>
      JSON.stringify(doc.cues.map((c) => [c.start, c.end, c.text]));
    if (!confirmed && signature(document) !== signature(pending.original)) {
      setReplacement({
        message:
          "Your captions changed after translation paused. Finishing the translation replaces them with the translated original captions. Download your edits first.",
        action: () => void retryPendingCaptionTranslation(engine, true),
      });
      return;
    }
    const abort = new AbortController();
    job.current = abort;
    setBusy("transcribing");
    setError("");
    setTranscriptionStage(`Translating captions… ${pending.percent}%`);
    try {
      const translated = await translateCaptionDocument(
        pending.original,
        pending.source,
        pending.target,
        abort.signal,
        (percent, label) => setTranscriptionStage(label ?? `Translating captions… ${percent}%`),
        engine,
        pending.partial,
        namesRef.current,
        completeDialogue,
      );
      setGeneratedTranslation({
        original: pending.original,
        translated,
        target: pending.target,
      });
      setPendingCaptionTranslation(null);
      dispatch({
        type: "apply",
        document: translated,
        notice: "Translated captions are on the video — original kept in the Translate panel.",
      });
      setTranscriptionStage("Captions ready");
      invalidate();
    } catch (failure) {
      if (abort.signal.aborted) return;
      // Pause and ask again — no automatic switch to the other engine.
      const paused = failure instanceof CaptionTranslationPausedError ? failure : null;
      if (failure instanceof CaptionTranslationError && failure.code === "language" && !paused) {
        // Not an engine-choice problem: clear the pending prompt instead
        // of offering a switch that would fail the same way.
        setPendingCaptionTranslation(null);
        setTranscriptionStage("Captions ready");
        setError(`${failure.message} Captions are still in the original language.`);
        return;
      }
      setPendingCaptionTranslation({
        ...pending,
        partial: paused?.partial ?? pending.partial,
        percent: paused?.partial.percent ?? pending.percent,
        message: failure instanceof Error ? failure.message : "Translation stopped.",
        engine,
      });
      setTranscriptionStage(
        paused
          ? engine === "gemini"
            ? pending.target === "hi-Latn" || pending.source === "hi-Latn"
              ? `Gemini stopped at ${paused.partial.percent}%. On-device translation cannot do Hinglish — retry Gemini or keep the original captions.`
              : `Gemini stopped at ${paused.partial.percent}%. Switch to on-device translation to finish?`
            : `On-device translation stopped at ${paused.partial.percent}%. Try Gemini to finish?`
          : "Caption translation did not finish — captions are still in the original language.",
      );
      // The pending prompt below carries the message; do not also raise
      // a duplicate error banner for the same pause.
    } finally {
      if (job.current === abort) {
        job.current = null;
        setBusy(null);
      }
    }
  }
  function keepOriginalCaptions() {
    setPendingCaptionTranslation(null);
    setError("");
    tell("Original captions kept — nothing was switched.");
  }
  function cancel() {
    ++generation.current;
    if (job.current) job.current.abort();
    else setBusy(null);
    asr.current?.cancel();
    setError("");
    dispatch({
      type: "apply",
      document,
      notice:
        busy === "exporting"
          ? "Video export cancelled."
          : busy === "transcribing"
            ? "Transcription cancellation requested."
            : busy === "scanning"
              ? "Audio scan cancelled."
              : "File check cancelled.",
    });
  }
  async function saveProject() {
    if (!source || busy || projectBusy) return;
    setProjectBusy(true);
    setProjectNotice("");
    try {
      const saved = await memberRequest<{
        id: string;
        revision: number;
        title: string;
      }>(project ? "projects/" + project.id : "projects", {
        method: project ? "PUT" : "POST",
        body: JSON.stringify({
          schemaVersion: 1,
          ...(freeFeatures ? { tool: "auto-caption-generator" } : {}),
          title: title.trim() || "Untitled",
          revision: project?.revision,
          source: {
            filename: source.file.name,
            durationSeconds: source.media.duration,
            width: source.media.width,
            height: source.media.height,
            fingerprint: await sourceFingerprint(source.file),
          },
          captions: document,
          style,
          alignment: usableAlignment,
        }),
      });
      setProject(saved);
      setCloudSaved({ document, styleSignature: JSON.stringify(style) });
      setProjectNotice(
        "Project saved. Keep the original video to reopen it later.",
      );
    } catch (failure) {
      setProjectNotice(
        failure instanceof Error
          ? failure.message
          : "Your project could not be saved.",
      );
    } finally {
      setProjectBusy(false);
    }
  }
  const membershipStatus = membershipGated && (
    <div className={styles.membershipStatus} aria-live="polite">
      {accessLoading ? (
        <p>Checking your account…</p>
      ) : accessError ? (
        <p>
          {accessError}{" "}
          <button
            type="button"
            className="text-button"
            onClick={() => void refreshAccess()}
          >
            Try again
          </button>
        </p>
      ) : (
        <>
          <strong>
            {access.premium
              ? "Source Window package · premium captions"
              : "Free · 3 caption videos per day"}
          </strong>
          <p>
            {access.guest
              ? `${access.remaining} of 3 videos available today; up to 60 seconds; AENural watermark on video exports.`
              : access.signedIn
                ? access.premium
                  ? workflow === "burn"
                    ? "All caption styles and watermark-free video export are unlocked."
                    : "All caption styles, Accurate processing and watermark-free video export are unlocked."
                  : `${access.remaining} of 3 available today · up to 60 seconds · AENural watermark on video exports.`
                : "Sign in with a verified email to use your daily allowance and save projects."}
          </p>
          {!access.premium && (
            <p>
              Resets at{" "}
              {new Date(access.resetsAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                timeZoneName: "short",
              })}
              . Retries for the same video in this session use the same daily
              slot.
            </p>
          )}
          {(workflow !== "burn" || !access.premium) &&
            (!access.signedIn || pricingAvailable()) && (
              <a
                href={access.signedIn ? "/pricing#plans" : "/sign-in"}
                className="text-button"
              >
                {access.guest
                  ? "Owner sign in"
                  : access.signedIn
                    ? "Unlock with the $20 package"
                    : "Sign in or create a free account"}
              </a>
            )}
        </>
      )}
    </div>
  );
  const openInspector = (group: InspectorGroup) => {
    setInspector(group);
    setTool("");
    if (group !== "export") exportedVideo.current?.pause();
  };
  const openTool = (next: InspectorTool) => {
    setTool(next);
    requestAnimationFrame(() => {
      const element = inspectorSections.current[inspector];
      if (element) {
        element.scrollTop = 0;
        element.focus({ preventScroll: true });
      }
    });
  };
  const selectCue = (id: string, edit = false) => {
    const item = document.cues.find((c) => c.id === id);
    if (!item) return;
    video.current?.pause();
    setSelected(id);
    if (edit) setEditTarget(id);
    if (item.start !== null) seek(item.start / 1000);
  };
  function go(
    group: InspectorGroup,
    next: InspectorTool = "",
    mode: "silence" | "filler" | "manual" = "silence",
  ) {
    inspect(null);
    stylesOpen(group === "style");
    collapse(false);
    setSearch("");
    setSearchOpen(false);
    setReview(mode);
    setReviewNonce((value) => value + 1);
    openInspector(group);
    setTool(next);
    requestAnimationFrame(() => {
      const panel = inspectorSections.current[group];
      if (panel) {
        panel.scrollTop = 0;
        panel.focus({ preventScroll: true });
        (panel.closest<HTMLElement>("aside[data-caption-style-panel] [data-inspector-scroll]") ?? panel.closest("aside"))?.scrollTo(0, 0);
      }
    });
  }
  function manualMode() {
    inspect(null);
    collapse(true);
    setSearch("");
    setSearchOpen(false);
  }
  function openSearch() {
    inspect(null);
    collapse(false);
    setSearch("");
    setSearchOpen(true);
    requestAnimationFrame(() => searchBox.current?.focus());
  }
  function jump(group: InspectorGroup, target: string) {
    go(group);
    requestAnimationFrame(() => {
      const item = inspectorSections.current[group]?.querySelector<HTMLElement>(
        '[data-setting="' + target + '"]',
      );
      if (!item) return;
      if (
        (target === "Motion" || target === "Color" || target === "replace") &&
        !item.closest("details")?.open
      )
        item.click();
      item.focus();
      item.scrollIntoView({ block: "center" });
    });
  }
  const actions: [string, () => void, string?][] = [
    ["Generate captions", () => go("style"), "auto subtitles transcript text"],
    [
      "Caption styles",
      () => {
        go("style");
        stylesOpen(true);
      },
      "font size type animation text karaoke",
    ],
    [
      "Translate subtitles",
      () => go("publish", "translate"),
      "captions language",
    ],
    [
      "Remove silences",
      () => go("audio", "cleanup"),
      "pauses removal silence gaps dead air trim",
    ],
    [
      "Remove filler words",
      () => go("audio", "cleanup", "filler"),
      "um uh like",
    ],
    ["Manual cuts", () => go("audio", "cleanup", "manual"), "trim delete"],
    [
      "Crop and resize",
      () => go("video"),
      "9:16 aspect ratio vertical canvas framing",
    ],
    [
      "Replace audio or add music",
      () => go("audio", "music"),
      "change sound song",
    ],
    ["Noise reduction and volume", () => go("audio"), "enhance voice levels"],
    ["Extract WAV audio", () => jump("audio", "extract"), "download sound"],
    ["Find scene changes", () => jump("video", "scenes"), "auto split cut"],
    [
      "Motion and zoom",
      () => jump("video", "Motion"),
      "flip opacity position scale focus",
    ],
    [
      "Video color",
      () => jump("video", "Color"),
      "brightness contrast saturation filter",
    ],
    ["Speaker labels", () => go("audio", "speakers")],
    ["Blur a face or object", () => go("layers"), "mask privacy track hide"],
    [
      "Add an image",
      () => go("video", "visuals"),
      "emoji picture overlay b-roll logo",
    ],
    ["Transitions", () => go("cuts"), "fade"],
    ["Replace clip", () => jump("cuts", "replace"), "swap picture"],
    [
      "Export video or subtitles",
      () => {
        setSearch("");
        go("export");
      },
      "download MP4 WebM SRT VTT TXT",
    ],
  ];
  const matches = actions.filter(([name, , aliases = ""]) =>
    search
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((term) => (name + " " + aliases).toLowerCase().includes(term)),
  );
  const snapshot = {
    source,
    document,
    selected,
    chosenStyle,
    alignment,
    overlays,
    speakerState,
    mediaSequence,
    audioSettings,
    fx,
    selectedCuts,
    framing,
    manual,
    pauses,
    fillers,
    guides,
    skipPreview,
    social,
  };
  const [before, back] = useState<(typeof snapshot)[]>([]),
    [after, forward] = useState<(typeof snapshot)[]>([]);
  const gesture = useRef(0);
  useEffect(() => {
    const end = () => {
      gesture.current = 0;
    };
    window.addEventListener("pointerup", end, true);
    window.addEventListener("pointercancel", end, true);
    return () => {
      window.removeEventListener("pointerup", end, true);
      window.removeEventListener("pointercancel", end, true);
    };
  }, []);
  const previous = useRef(snapshot),
    restoring = useRef(false),
    lastEdit = useRef({ key: "", at: 0 });
  useEffect(() => {
    const prior = previous.current;
    previous.current = snapshot;
    if (restoring.current || !source || prior.source !== source) {
      restoring.current = false;
      lastEdit.current = { key: "", at: 0 };
      return;
    }
    const key = (
      [
        "document",
        "chosenStyle",
        "overlays",
        "speakerState",
        "mediaSequence",
        "audioSettings",
        "fx",
        "selectedCuts",
        "framing",
        "manual",
        "social",
      ] as const
    )
      .filter((k) => prior[k] !== snapshot[k])
      .join();
    if (!key) return;
    const now = Date.now(),
      input = window.document.activeElement;
    const tag = gesture.current
      ? "gesture" + gesture.current + key
      : input instanceof HTMLTextAreaElement ||
          (input instanceof HTMLInputElement && input.type === "range")
        ? key + input.outerHTML.slice(0, 52) + selected
        : "";
    if (
      !tag ||
      lastEdit.current.key !== tag ||
      (!gesture.current && now - lastEdit.current.at > 650)
    )
      back((hist) => [...hist.slice(-39), prior]);
    lastEdit.current = { key: tag, at: now };
    forward([]);
  });
  function restore(redo = false) {
    const list = redo ? after : before,
      old = list.at(-1);
    if (!old || locked) return;
    restoring.current = true;
    video.current?.pause();
    inspect(null);
    (redo ? forward : back)(list.slice(0, -1));
    (redo ? back : forward)((v) => [...v, snapshot]);
    setSelectedCuts(old.selectedCuts);
    setFraming(old.framing);
    setGuides(old.guides);
    setSkipPreview(old.skipPreview);
    setManual(old.manual);
    setPauses(old.pauses ?? pauses);
    setFillers(old.fillers ?? fillers);
    setStyle(old.chosenStyle);
    setSelected(old.selected);
    setAlignment(old.alignment);
    setOverlays(old.overlays);
    setSpeakerState(old.speakerState);
    setMediaSequence(old.mediaSequence);
    setAudioSettings(old.audioSettings);
    setFx(old.fx);
    setSocial(old.social);
    if (document !== old.document)
      dispatch({ type: "apply", document: old.document });
    invalidate();
    tell("");
  }
  function addDraft() {
    if (!draft || document.cues.length || busy) return;
    dispatch({ type: "apply", document: draft });
    rememberTimings(draft);
    setAlignment(buildStudioAlignment(draft, sourceWords));
    setSelected(draft.cues[0]?.id || "");
    if (draft.cues[0]?.start != null) seek(draft.cues[0].start / 1000);
    invalidate();
    go("style");
  }
  const [remainingPauses, remainingFillers] = useMemo(
    () =>
      [pauses, fillers].map((list) =>
        (list ?? []).filter(
          (c) =>
            !selectedCuts.has(c.id) &&
            sequenceView.kept.some((r) => r.end > c.start && r.start < c.end),
        ),
      ),
    [pauses, fillers, selectedCuts, sequenceView],
  );
  const genPercent = (() => {
    const fromStage = transcriptionStage.match(/(\d+)%/);
    if (fromStage) return Math.min(100, Number(fromStage[1]));
    const p = transcriptionProgress;
    if (p?.completed != null) return Math.min(100, Math.round(p.completed));
    if (p?.loaded != null && p?.total)
      return Math.min(100, Math.round((100 * p.loaded) / p.total));
    return 0;
  })();
  useEffect(() => {
    if (busy !== "transcribing") return;
    setGenElapsed(0);
    const started = Date.now();
    const timer = window.setInterval(
      () => setGenElapsed(Math.floor((Date.now() - started) / 1000)),
      500,
    );
    return () => window.clearInterval(timer);
  }, [busy]);
  useEffect(() => {
    if (!source || !document.cues.length || busy === "transcribing") return;
    if (tourSeen.current === source.url) return;
    tourSeen.current = source.url;
    try {
      if (window.localStorage.getItem("aenural-caption-tour-done")) return;
    } catch {}
    setTourStep(1);
  }, [source, document.cues.length, busy]);
  const genStageText =
    transcriptionStage.replace(/\s*\d+%\s*$/, "").trim() ||
    "Preparing your captions…";
  const genStepIndex = (() => {
    const stage = transcriptionStage.toLocaleLowerCase();
    if (
      genPercent >= 100 ||
      stage.includes("preparing captions") ||
      stage.includes("building") ||
      stage.includes("captions ready") ||
      stage.includes("translating")
    )
      return 2;
    if (
      stage.includes("generating") ||
      stage.includes("transcribing") ||
      stage.includes("listening") ||
      genPercent > 10
    )
      return 1;
    return 0;
  })();
  const genElapsedLabel =
    String(Math.floor(genElapsed / 60)).padStart(2, "0") +
    ":" +
    String(genElapsed % 60).padStart(2, "0");
  function closeTour() {
    setTourStep(0);
    try {
      window.localStorage.setItem("aenural-caption-tour-done", "1");
    } catch {}
  }
  function nextTour() {
    if (tourStep >= 5) {
      closeTour();
      return;
    }
    const next = tourStep + 1;
    setTourStep(next);
    if (next === 3 || next === 4) { go("style"); setCxTab(next === 3 ? "templates" : "style"); }
    if (next === 5) go("export");
  }
  function playCue(item: { start: number | null; id?: string }) {
    if (item.id) { setSelected(item.id); setEditTarget(item.id); }
    if (item.start !== null) seek(item.start / 1000);
    requestAnimationFrame(() => video.current?.play().catch(() => {}));
  }
  function splitCueAtCursor(
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (!cue || cue.start === null || cue.end === null) return;
    if ((event.nativeEvent as KeyboardEvent).isComposing) return;
    const el = event.currentTarget,
      at = el.selectionStart ?? cue.text.length;
    if (event.key === "Enter" && !event.shiftKey) {
      const before = cue.text.slice(0, at).trim(),
        after = cue.text.slice(at).trim();
      if (!before || !after) { event.preventDefault(); return; }
      event.preventDefault();
      const ratio = Math.min(
          0.9,
          Math.max(0.1, before.length / Math.max(1, cue.text.trim().length)),
        ),
        splitAt = Math.min(cue.end - 1, Math.max(cue.start + 1, Math.round(cue.start + (cue.end - cue.start) * ratio))),
        id = (() => { let next = `studio-${++cueId.current}`; while (document.cues.some((item) => item.id === next)) next = `studio-${++cueId.current}`; return next; })(),
        cues = document.cues.flatMap((item) =>
          item.id === cue.id
            ? [
                { ...item, text: before, end: splitAt, startDraft: undefined, endDraft: undefined },
                { ...item, id, text: after, start: splitAt, startDraft: undefined, endDraft: undefined },
              ]
            : [item],
        );
      dispatch({ type: "apply", document: { ...document, cues } });
      originalTimings.current.set(cue.id, { start: cue.start, end: splitAt });
      originalTimings.current.set(id, { start: splitAt, end: cue.end });
      setSelected(id);
      setEditTarget(id);
      invalidate();
      return;
    }
    if (event.key === "Backspace" && at === 0 && el.selectionEnd === 0) {
      const index = document.cues.findIndex((item) => item.id === cue.id);
      if (index <= 0) return;
      event.preventDefault();
      const previous = document.cues[index - 1],
        joined = [previous.text.trim(), cue.text.trim()]
          .filter(Boolean)
          .join(" "),
        cues = document.cues.flatMap((item, itemIndex) =>
          itemIndex === index - 1
            ? [{ ...item, text: joined, end: Math.max(item.end ?? 0, cue.end ?? item.end ?? 0) || item.end, startDraft: undefined, endDraft: undefined }]
            : itemIndex === index
              ? []
              : [item],
        );
      dispatch({ type: "apply", document: { ...document, cues } });
      setSelected(previous.id);
      setEditTarget(previous.id);
      invalidate();
    }
  }
  const [index, setIndex] = useState<number[]>([]);
  const [reverse, rewind] = useState(false);
  useEffect(() => {
    if (!source) return;
    const c = new AbortController();
    frameIndex(source.file, c.signal)
      .then((values) => {
        if (!c.signal.aborted) setIndex(values);
      })
      .catch(() => {});
    return () => c.abort();
  }, [source]);
  const frameTimes = useMemo(
    () => projectFrames(index, shownView),
    [index, shownView],
  );
  function step(direction: number) {
    if (!index.length || !video.current) return;
    video.current.pause();
    rewind(false);
    const current = sourceToProject(
      shownView,
      video.current.currentTime * 1000,
    );
    const at =
      direction > 0
        ? frameTimes.find((t) => t > current + 0.02)
        : frameTimes.findLast((t) => t < current - 0.02);
    if (at !== undefined) seekProject(at / 1000);
  }
  useEffect(() => {
    const el = video.current;
    if (!el || !reverse || locked) return;
    let previous = performance.now(),
      position = sourceToProject(shownView, el.currentTime * 1000);
    const timer = setInterval(() => {
      if (!el.paused || window.document.hidden) {
        rewind(false);
        return;
      }
      const now = performance.now();
      position = Math.max(0, position - (now - previous));
      previous = now;
      if (!el.seeking || position === 0) seekProject(position / 1000);
      if (position === 0) rewind(false);
    }, 50);
    const stop = () => rewind(false);
    window.addEventListener("pointerdown", stop, true);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pointerdown", stop, true);
    };
  }, [reverse, shownView, locked]);
  const handleKey = useEffectEvent((e: KeyboardEvent) => {
    if (
      !source ||
      e.defaultPrevented ||
      e.altKey ||
      (e.target instanceof HTMLElement &&
        e.target.closest("input,textarea,select,[contenteditable=true]"))
    )
      return;
    const k = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) {
      if (k === "k" && workflow === "captions") {
        e.preventDefault();
        openSearch();
      }
      if (k === "z" || k === "y") {
        e.preventDefault();
        restore(k === "y" || e.shiftKey);
      }
      return;
    }
    if (locked || !video.current) return;
    const el = video.current;
    if (
      k === " " &&
      !(e.target instanceof HTMLElement && e.target.closest("button,a,summary"))
    ) {
      e.preventDefault();
      if (el.paused) playFromHere();
      else el.pause();
    }
    if (k === "k") {
      rewind(false);
      el.pause();
      el.playbackRate = 1;
    }
    if (k === "l") {
      rewind(false);
      el.playbackRate = el.paused ? 1 : Math.min(4, el.playbackRate * 2);
      playFromHere();
    }
    if (k === "j") {
      el.pause();
      rewind(true);
    }
    if (k === "ArrowLeft" || k === "ArrowRight") {
      if (index.length) {
        e.preventDefault();
        step(k === "ArrowLeft" ? -1 : 1);
      }
    }
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => handleKey(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
  const subtitleFormatError = editorExportErrors(labeledDocument, "srt")[0];
  const captionDownload = (extension: "srt" | "vtt") =>
    source && (
      <DownloadButton
        key={extension}
        label={extension.toUpperCase()}
        filename={studioFilename(outputTitle + ".mp4", extension)}
        content={() => exportEditor(labeledDocument, extension)}
        mimeType={
          extension === "vtt"
            ? "text/vtt;charset=utf-8"
            : "application/x-subrip;charset=utf-8"
        }
        variant="secondary"
        disabled={
          !!busy ||
          !edited.document.cues.length ||
          !!editorExportErrors(labeledDocument, extension).length
        }
        onDownloaded={() =>
          dispatch({
            type: "exported",
            filename: studioFilename(outputTitle + ".mp4", extension),
          })
        }
        onError={setError}
      />
    );

  const downloads = source && (!document.cues.length ? (
    <p className={styles.note}>Add captions to download SRT, VTT or TXT.</p>
  ) : (
    <div className={skin.downloads}>
      <strong>Caption files</strong>
      {captionDownload("srt")}
      {captionDownload("vtt")}
      <DownloadButton
        label="TXT"
        filename={outputTitle + "-transcript.txt"}
        content={() =>
          labeledDocument.cues
            .map((cue) => plainCaption(cue.text).trim())
            .filter(Boolean)
            .join("\n") + "\n"
        }
        variant="secondary"
        disabled={!!busy || !edited.document.cues.length}
        onDownloaded={() => {}}
        onError={setError}
      />
    </div>
  ));
  const dragging = useRef({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    size: 0,
    resize: false,
  });

  const maskPanel = () => {
    go("layers");
    inspect({ type: "mask", id: 0 });
  };
  const dockTools = (
    <div className={skin.tools}>
      {" "}
      <button
        type="button"
        aria-expanded={dock}
        aria-label={dock ? "Hide timeline" : "Show timeline"}
        title={dock ? "Hide timeline" : "Show timeline"}
        onClick={() => dockOpen(!dock)}
      >
        <ChevronsUpDown />
        {dock ? "Hide timeline" : "Show timeline"}
      </button>{" "}
      {workflow === "captions" && (
        <>
          {" "}
          {!!index.length && (
            <>
              <button type="button"
                aria-label="Previous frame"
                title="Previous frame"
                disabled={locked}
                onClick={() => step(-1)}
              >
                <SkipBack />
              </button>
              <button type="button"
                aria-label="Next frame"
                title="Next frame"
                disabled={locked}
                onClick={() => step(1)}
              >
                <SkipForward />
              </button>
            </>
          )}{" "}
        </>
      )}
    </div>
  );
  return (
    <section
      onPointerDownCapture={(e) => {
        if ((e.target as HTMLElement).closest("[data-stage],input[type=range]"))
          gesture.current = performance.now();
      }}
      data-mode={theme}
      data-studio-ready={!!source || !!pendingFile || undefined}
      className={`${skin.root} ${g.shell} ${styles.studio} ${ui.studioSkin}`}
      aria-label={
        workflow === "burn" ? "Subtitle burn-in editor" : "Caption Studio"
      }
      data-empty={(!source && !pendingFile) || undefined}
      data-generating={
        (busy === "transcribing" && !!source) || undefined
      }
    >
      <UnsavedNavigation dirty={dirty} />
      {replacement && (
        <ReplaceWorkDialog
          message={replacement.message}
          onCancel={() => setReplacement(null)}
          onConfirm={() => {
            const action = replacement.action;
            setReplacement(null);
            action();
          }}
        />
      )}
      {!embedded && (
        <header className={styles.heading}>
          <div>
            <Link href="/tools" className={styles.back}>
              Free tools <span aria-hidden="true">/</span> Video captions
            </Link>
            <h1>Auto Caption Generator</h1>
            <p>Create and style captions.</p>
          </div>
        </header>
      )}
      {(source || pendingFile) && (
        <header className={styles.workbenchBar} data-workspace-header>
          <div className={ui.topIdentity} data-identity>
            <span className={ui.brandMark} aria-hidden="true">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false"><rect x="2.5" y="5" width="19" height="14" rx="3.5" /><path d="M10.5 9.2a3.2 3.2 0 1 0 0 5.6M19.5 9.2a3.2 3.2 0 1 0 0 5.6" /></svg>
            </span>
            <strong className={ui.brandName}>
              AI Caption Generator Studio
            </strong>
          </div>

          {workflow === "captions" && (
            <div className={ui.captionBar} data-header-captions aria-label="Caption controls">
                    {source && workflow === "captions" && (
                      <GenerationControls
                        compact
                        onImportSrt={() => subtitleInput.current?.click()}
                        key={source.url}
                        available={transcriptionAvailable}
                        busy={
                          locked ||
                          (membershipGated &&
                            (accessLoading ||
                              !!accessError ||
                              (!access.signedIn && !access.guest)))
                        }
                        transcribing={busy === "transcribing"}
                        duration={source.media.duration}
                        hasAudio={!!source.media.audioTracks}
                        stage={transcriptionStage}
                        progress={transcriptionProgress}
                        access={accessEnabled ? access : undefined}
                        freeFeatures={freeFeatures}
                        hasCaptions={document.cues.length > 0}
                        audioTrackList={source.media.audioTrackList}
                        selectedAudioTrack={source.media.selectedAudioTrack}
                        onSelectAudioTrack={(index) => {
                          if (index === source.media.selectedAudioTrack || busy) return;
                          audioEnvelope.current = null; setWaveform(null); setPauses(null); setFillers(null); setSourceWords([]); setDraft(null); stopSpeech();
                          setSelectedCuts((previous) => new Set([...previous].filter((id) => id.startsWith("manual-"))));
                          invalidate();
                          setSource({ ...source, media: { ...source.media, selectedAudioTrack: index, audioCodec: source.media.audioTrackList[index]?.codec ?? source.media.audioCodec } });
                          setLayoutHint(`Audio track: ${source.media.audioTrackList[index]?.label ?? index + 1}. New captions and export will use this track.${document.cues.length ? " Existing captions stay as they are." : ""}`);
                        }}
                        accountNotice={membershipStatus}
                        onGenerate={(settings) =>
                          void generateCaptions(settings)
                        }
                        onCancel={cancel}
                      />
                    )}
            </div>
          )}
          <div className={styles.workbenchActions} data-workspace-actions>
            {source && workflow === "captions" && (
              <>
                <select
                  aria-label="Canvas ratio"
                  disabled={locked}
                  value={framing.ratio}
                  onChange={(e) => {
                    setSocial(false);
                    setFraming({
                      ...framing,
                      ratio: e.target.value as VideoFraming["ratio"],
                    });
                    setGuides(e.target.value === "9:16");
                    invalidate();
                  }}
                >
                  {["source", "9:16", "16:9", "4:5", "1:1"].map((k) => (
                    <option key={k} value={k}>
                      {k === "source" ? "Original" : k}
                    </option>
                  ))}
                </select>
                <button type="button"
                  disabled={locked || !before.length}
                  title="Undo"
                  aria-label="Undo"
                  onClick={() => restore()}
                >
                  Undo
                </button>
                <button type="button"
                  disabled={locked || !after.length}
                  title="Redo"
                  aria-label="Redo"
                  onClick={() => restore(true)}
                >
                  Redo
                </button>
              </>
            )}
            {source && !!document.cues.length && captionDownload("srt")}
            {source && <ExportButton open={() => go("export")} />}
            {toggle}
          </div>
          {(!!error || !!session.error) && (
            <p className={styles.workbenchError} role="alert">
              {error || session.error}
            </p>
          )}
          {pendingCaptionTranslation && !busy && (() => {
            const hinglish =
              pendingCaptionTranslation.target === "hi-Latn" ||
              pendingCaptionTranslation.source === "hi-Latn";
            const geminiPaused = pendingCaptionTranslation.engine === "gemini";
            return (
            <div className={styles.workbenchNote} role="status">
              <p>
                {geminiPaused ? "Gemini" : "On-device translation"} stopped at {pendingCaptionTranslation.percent}%.{" "}
                {hinglish
                  ? "On-device translation cannot do Hinglish, so only Retry Gemini is available here."
                  : geminiPaused
                    ? "Switch to on-device translation to finish?"
                    : "Try Gemini to finish?"}{" "}
                {pendingCaptionTranslation.message} Completed captions are kept — only the remaining captions will be translated.
              </p>
              <p>
                {geminiPaused ? (
                  <>
                    {!hinglish && (
                      <button
                        type="button"
                        className="button button-primary"
                        onClick={() => void retryPendingCaptionTranslation("device")}
                      >
                        Switch to on-device
                      </button>
                    )}{" "}
                    <button
                      type="button"
                      className={hinglish ? "button button-primary" : "button"}
                      onClick={() => void retryPendingCaptionTranslation("gemini")}
                    >
                      Retry Gemini
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="button button-primary"
                      onClick={() => void retryPendingCaptionTranslation("gemini")}
                    >
                      Try Gemini
                    </button>{" "}
                    {!hinglish && (
                      <button
                        type="button"
                        className="button"
                        onClick={() => void retryPendingCaptionTranslation("device")}
                      >
                        Retry on-device
                      </button>
                    )}
                  </>
                )}{" "}
                <button type="button" className="button" onClick={keepOriginalCaptions}>
                  Keep original captions
                </button>
              </p>
            </div>
            );
          })()}
          {session.notice &&
            !session.notice.startsWith("Your captions are ready to edit.") && (
              <p className={styles.workbenchNote} role="status">
                {session.notice}
              </p>
            )}
          {document.cues.length > 0 &&
            (!edited.document.cues.length || subtitleFormatError) && (
              <p className={styles.workbenchNote}>
                {!edited.document.cues.length
                  ? "No captions remain after cuts."
                  : "Fix invalid caption text or timing before downloading SRT."}
              </p>
            )}
        </header>
      )}
      {staleMask && (
        <div role="alert" className={g.banner}>
          Your edits changed the tracking path. Track again before export.{" "}
          <button type="button" onClick={() => go("layers")}>Review mask</button>
        </div>
      )}
      {speech && !speech.startsWith("Preparing speech") &&
        !speech.startsWith("Checking speech") && (
        <div className={g.banner} role="status">
          {speech}{" "}
          {speechJob.current ? (
            <button type="button" onClick={stopSpeech}>Stop speech scan</button>
          ) : (
            <button type="button" onClick={() => status("")}>Dismiss</button>
          )}
        </div>
      )}
      {source && scanNote && (
        <div className={g.banner} role="status">
          {scanNote}{" "}
          <button type="button" onClick={() => setScanNote("")}>Dismiss</button>
        </div>
      )}
      {source && draft && !document.cues.length && !busy && (
        <div className={g.banner} role="status">
          Detected captions are ready ({draft.cues.length} lines).{" "}
          <button type="button" onClick={addDraft}>Use detected captions</button>
        </div>
      )}
      {notice && (
        <div className={g.banner} role="status">
          {notice}{" "}
          {notice === "Applied to preview" && (
            <button type="button" disabled={locked} onClick={() => restore()}>
              Undo changes
            </button>
          )}{" "}
          <button type="button" onClick={() => tell("")}>Dismiss</button>
        </div>
      )}
      {busy === "transcribing" &&
        (collapsed || inspector !== "style") && (
          <div className={g.banner} role="status">
            {transcriptionStage}
            <button type="button" onClick={cancel}>Cancel</button>
          </div>
        )}
      {busy === "exporting" &&
        (collapsed || inspector !== "export") && (
          <div className={g.banner} role="status">
            Exporting {progress}% <button type="button" onClick={cancel}>Cancel</button>
          </div>
        )}
      <div
        data-layout
        data-responsive-layout
        data-caption-inspector={inspector === "style" && !searchOpen && !collapsed || undefined}
        data-right={
          !!context ||
          (tool === "visuals" && !!selectedImage) ||
          inspector === "export" ||
          undefined
        }
        data-selected-clip={videoId !== undefined || undefined}
        data-closed={collapsed || undefined}
        data-cues={!!source || undefined}
        className={`${g.grid} ${styles.workspace} ${ui.workspaceGrid}`}
      >
        {(source || pendingFile) && (
          <Rail
            go={go}
            manual={manualMode}
            burn={workflow === "burn"}
            onShortcuts={openSearch}
          />
        )}
        <section
          data-monitor
          className={styles.previewPanel}
          aria-label={source || pendingFile ? "Video preview" : "Upload video"}
        >
          {source ? (
            <>
              {videoId !== undefined && !playing && (
                <div className={skin.floatTools}>
                  <button type="button"
                    disabled={locked || tracks.V1Lock || tracks.V2Lock}
                    onClick={() => {
                      go("cuts");
                      const input =
                        inspectorSections.current.cuts?.querySelector<HTMLInputElement>(
                          'input[aria-label="Replace clip"]',
                        );
                      const details = input?.closest("details");
                      if (details) details.open = true;
                      input?.click();
                    }}
                  >
                    <Replace size={15} />
                    Replace
                  </button>
                  <button type="button" onClick={maskPanel}>
                    <ScanFace size={15} />
                    Blur
                  </button>
                  <button type="button" onClick={() => go("cuts")}>
                    <Blend size={15} />
                    Transitions
                  </button>
                </div>
              )}
              {busy === "transcribing" && (
                <div className={g.genShell} role="status" aria-live="polite">
                  <aside className={g.genSkeleton} aria-hidden="true">
                    <div className={g.genSkelHead}>
                      <span className={g.genSkelDot} />
                      <span className={g.genSkelBar} style={{ width: "38%" }} />
                      <span className={g.genSkelBar} style={{ width: "24%", marginLeft: "auto" }} />
                    </div>
                    {[72, 54, 66, 46, 78, 58, 70, 50, 64, 56].map((w, i) => (
                      <div className={g.genSkelRow} key={i}>
                        <span className={g.genSkelDot} />
                        <span className={g.genSkelBar} style={{ width: w + "%" }} />
                      </div>
                    ))}
                  </aside>
                  <div className={g.genCenter}>
                    <div className={g.genPanel}>
                      <h2>Generating your captions</h2>
                      <p className={g.genPanelStage}>{genStageText}</p>
                      <div className={g.genProgressRow}>
                        <span>In progress</span>
                        <strong>{genPercent}%</strong>
                      </div>
                      <div
                        className={g.genProgress}
                        role="progressbar"
                        aria-label="Generating captions"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={genPercent}
                      >
                        <span style={{ width: genPercent + "%" }} />
                      </div>
                      <ol className={g.genSteps}>
                        {["Extracting audio", "Transcribing", "Building captions"].map(
                          (label, i) => (
                            <li
                              key={label}
                              data-state={
                                i < genStepIndex
                                  ? "done"
                                  : i === genStepIndex
                                    ? "active"
                                    : "pending"
                              }
                            >
                              <span className={g.genStepIcon} aria-hidden="true">
                                {i < genStepIndex ? (
                                  <Check size={13} />
                                ) : i === genStepIndex ? (
                                  <span className={g.genSpinner} />
                                ) : null}
                              </span>
                              {label}
                            </li>
                          ),
                        )}
                      </ol>
                      <p className={g.genTimer}>{genElapsedLabel}</p>
                      <p className={g.genNote}>
                        Your video stays on your device — only its audio is
                        sent for transcription.
                      </p>
                      <button type="button" className={g.genPanelCancel} onClick={cancel}>
                        Cancel
                      </button>
                    </div>
                  </div>
                  <aside className={g.genSkeleton} aria-hidden="true">
                    <span className={g.genSkelBar} style={{ width: "52%" }} />
                    <span className={g.genSkelBlock} style={{ height: 54 }} />
                    <span className={g.genSkelBar} style={{ width: "68%" }} />
                    <div className={g.genSkelPair}>
                      <span className={g.genSkelBlock} style={{ height: 42 }} />
                      <span className={g.genSkelBlock} style={{ height: 42 }} />
                    </div>
                    <span className={g.genSkelBar} style={{ width: "44%" }} />
                    <span className={g.genSkelBlock} style={{ height: 150 }} />
                    <span className={g.genSkelBlock} style={{ height: 120 }} />
                    <span className={g.genSkelBar} style={{ width: "60%" }} />
                  </aside>
                </div>
              )}
              <Clock>
                {(time) => {
                  const overlayTime = sourceToProject(
                      sequenceView,
                      time * 1000,
                    ),
                    projectTime = sourceToProject(shownView, time * 1000),
                    liveCue = activeStudioCues(
                      previewCaptions.document,
                      projectTime,
                    )[0];
                  return (
                    <div
                      ref={player}
                      data-fit-player
                      className={`${styles.player} ${ui.playerCard}`}
                      style={
                        {
                          "--video-ratio": frameSize.width / frameSize.height,
                        } as CSSProperties
                      }
                    >
                      <div
                        data-stage
                        className={styles.stage}
                        style={{
                          aspectRatio: `${frameSize.width}/${frameSize.height}`,
                          width:
                            frameSize.width >= frameSize.height
                              ? "100%"
                              : `min(100%, ${(frameSize.width / frameSize.height) * 72}vh)`,
                        }}
                      >
                        <video
                          ref={video}
                          src={source.url}
                          poster={source.poster}
                          style={
                            framing.ratio !== "source"
                              ? { objectFit: framing.fit }
                              : undefined
                          }
                          playsInline
                          preload="metadata"
                          onPlay={(event) => {
                            monitorAudio(event.currentTarget);
                            exportedVideo.current?.pause();
                            setPlaying(true);
                          }}
                          onCanPlay={() => setPreviewReadyUrl(source.url)}
                          onLoadedData={() => setPreviewReadyUrl(source.url)}
                          onPause={() => setPlaying(false)}
                          onEnded={() => setPlaying(false)}
                          onTimeUpdate={(event) =>
                            setTime(event.currentTarget.currentTime)
                          }
                          onError={() =>
                            setError(
                              "The browser could not play this video. Choose a different encoding.",
                            )
                          }
                        />
                        <canvas
                          ref={canvas}
                          width={frameSize.width}
                          height={frameSize.height}
                          aria-hidden="true"
                        />
                        {previewReadyUrl !== source.url && (
                          <div className={styles.previewPlaceholder} role="status">
                            {source.poster ? <img src={source.poster} alt="" /> : <span className={styles.previewPlaceholderIcon}><Icon name="upload" size={30} /></span>}
                            <strong>{source.file.name}</strong>
                            <span>{fileExtensionLabel(source.file.name)} · {durationLabel(source.media.duration)}</span>
                          </div>
                        )}
                <div
                  data-monitor-head
                  className={`${styles.sourceBar} ${ui.fileBar}`}
                >
                  <span className={ui.fileName} title={source.file.name}>
                    <strong>{source.file.name}</strong>
                    <small>
                      {frameSize.width}×{frameSize.height} / {(outputDuration / 1000).toFixed(1)} s
                    </small>
                  </span>
                  <button
                    type="button"
                    className={ui.changeBtn}
                    disabled={locked}
                    onClick={() => videoInput.current?.click()}
                  >
                    <Icon name="upload" size={14} />
                    Change video
                  </button>
                </div>
                <input
                  ref={videoInput}
                  type="file"
                  className="sr-only"
                  tabIndex={-1}
                  aria-label="Change video file"
                  accept={STUDIO_ACCEPT}
                  disabled={locked}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) {
                      try {
                        validateStudioFile(file);
                        void loadVideo(file);
                      } catch (failure) {
                        setError(
                          failure instanceof Error
                            ? failure.message
                            : "Choose a supported video.",
                        );
                      }
                    }
                  }}
                />
                        {guides && frameSize.height > frameSize.width && (
                          <div aria-hidden="true" className={skin.platform}>
                            <Heart />
                            <MessageCircle />
                            <Share2 />
                          </div>
                        )}
                        {guides && frameSize.height > frameSize.width && (
                          <div aria-hidden="true" className={skin.safeZones}>
                            {([["TikTok","TikTok Safe Zone","10% 21% 23% 7%"],["Reels","Instagram Reels Overlay","12% 16% 24% 7%"],["Shorts","YouTube Shorts UI","10% 17% 20% 8%"]] as const).map(([id,label,inset]) => (
                              <div key={id} className={skin.safeZone} data-active={zone===id||undefined} style={{inset}}>
                                <span className={skin.safeZoneLabel}>{label}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {guides && frameSize.height <= frameSize.width && (
                          <div className={styles.safeFrameGuide} aria-hidden="true"><span>{zone} guide</span></div>
                        )}
                        {fx.mask &&
                          !tracks.V2 &&
                          !tracks.V2Lock &&
                          !playing &&
                          !fx.mask.path &&
                          inspector === "layers" &&
                          !collapsed &&
                          !locked &&
                          overlayTime >= fx.mask.start &&
                          overlayTime <= fx.mask.end && (
                            <button type="button"
                              className={g.handle}
                              aria-label="Drag privacy mask"
                              onClick={() => inspect({ type: "mask", id: 0 })}
                              style={{
                                borderRadius:
                                  fx.mask.shape === "Oval" ? "50%" : 0,
                                left: maskPoint(fx.mask, overlayTime)[0] + "%",
                                top: maskPoint(fx.mask, overlayTime)[1] + "%",
                                width: fx.mask.w + "%",
                                height: fx.mask.h + "%",
                              }}
                              onPointerDown={(e) => {
                                const box =
                                  e.currentTarget.getBoundingClientRect();
                                grab.current = {
                                  x: e.clientX - box.left,
                                  y: e.clientY - box.top,
                                };
                                video.current?.pause();
                                e.currentTarget.setPointerCapture(e.pointerId);
                              }}
                              onPointerMove={(e) => {
                                const m = fx.mask;
                                if (
                                  !m ||
                                  !e.currentTarget.hasPointerCapture(
                                    e.pointerId,
                                  )
                                )
                                  return;
                                const r =
                                    e.currentTarget.parentElement!.getBoundingClientRect(),
                                  [pointX, pointY] = maskPoint(m, overlayTime),
                                  wantedX =
                                    ((e.clientX - r.left - grab.current.x) *
                                      100) /
                                    r.width,
                                  wantedY =
                                    ((e.clientY - r.top - grab.current.y) *
                                      100) /
                                    r.height,
                                  // Shift start and end points together so
                                  // dragging never collapses manual motion
                                  // (x/y -> toX/toY) into a static box.
                                  dx = Math.round(
                                    Math.max(
                                      -Math.min(m.x, m.toX),
                                      Math.min(
                                        100 - m.w - Math.max(m.x, m.toX),
                                        wantedX - pointX,
                                      ),
                                    ),
                                  ),
                                  dy = Math.round(
                                    Math.max(
                                      -Math.min(m.y, m.toY),
                                      Math.min(
                                        100 - m.h - Math.max(m.y, m.toY),
                                        wantedY - pointY,
                                      ),
                                    ),
                                  );
                                changeFx({
                                  ...fx,
                                  mask: {
                                    ...m,
                                    x: m.x + dx,
                                    y: m.y + dy,
                                    toX: m.toX + dx,
                                    toY: m.toY + dy,
                                    path: undefined,
                                    lost: undefined,
                                    signature: undefined,
                                  },
                                });
                              }}
                            />
                          )}
                        {fx.mask &&
                          !tracks.V2 &&
                          !tracks.V2Lock &&
                          !playing &&
                          !fx.mask.path &&
                          inspector === "layers" &&
                          !collapsed &&
                          !locked &&
                          overlayTime >= fx.mask.start &&
                          overlayTime <= fx.mask.end && (
                            <button type="button"
                              aria-label="Resize privacy mask"
                              className={skin.resize}
                              style={{
                                left:
                                  maskPoint(fx.mask, overlayTime)[0] +
                                  fx.mask.w +
                                  "%",
                                top:
                                  maskPoint(fx.mask, overlayTime)[1] +
                                  fx.mask.h +
                                  "%",
                              }}
                              onPointerDown={(e) => {
                                video.current?.pause();
                                e.currentTarget.setPointerCapture(e.pointerId);
                              }}
                              onPointerMove={(e) => {
                                const m = fx.mask;
                                if (
                                  !m ||
                                  !e.currentTarget.hasPointerCapture(
                                    e.pointerId,
                                  )
                                )
                                  return;
                                const r =
                                    e.currentTarget.parentElement!.getBoundingClientRect(),
                                  [pointX, pointY] = maskPoint(m, overlayTime),
                                  w = Math.round(
                                    Math.max(
                                      4,
                                      Math.min(
                                        100 - Math.max(m.x, m.toX),
                                        ((e.clientX - r.left) * 100) / r.width -
                                          pointX,
                                      ),
                                    ),
                                  ),
                                  h = Math.round(
                                    Math.max(
                                      4,
                                      Math.min(
                                        100 - Math.max(m.y, m.toY),
                                        ((e.clientY - r.top) * 100) / r.height -
                                          pointY,
                                      ),
                                    ),
                                  );
                                changeFx({
                                  ...fx,
                                  mask: {
                                    ...m,
                                    w,
                                    h,
                                    path: undefined,
                                    lost: undefined,
                                    signature: undefined,
                                  },
                                });
                              }}
                            />
                          )}
                        {liveCue &&
                          !playing &&
                          !tracks.CC &&
                          !tracks.CCLock &&
                          !locked &&
                          (inspector === "style" || collapsed) && (
                            <div
                              className={skin.captionHandle}
                              onClick={(e) => {
                                if (e.target === e.currentTarget) {
                                  go("style");
                                  setSelected(captionSourceId(liveCue.id));
                                  if (dragging.current.resize) stylesOpen(true);
                                }
                              }}
                              onPointerDown={(e) => {
                                dragging.current = {
                                  x: e.clientX,
                                  y: e.clientY,
                                  left: style.x,
                                  top: style.y,
                                  size: autoCaptionSize(style, frameSize.width, frameSize.height, source?.media.duration ?? 0),
                                  resize: (
                                    e.target as HTMLElement
                                  ).hasAttribute("data-scale"),
                                };
                                e.currentTarget.setPointerCapture(e.pointerId);
                              }}
                              onPointerMove={(e) => {
                                if (
                                  !e.currentTarget.hasPointerCapture(
                                    e.pointerId,
                                  )
                                )
                                  return;
                                const d = dragging.current,
                                  stage = e.currentTarget.parentElement!,
                                  rect = stage.getBoundingClientRect(),
                                  dx = e.clientX - d.x,
                                  dy = e.clientY - d.y;
                                if (d.resize)
                                  changeStyle({
                                    sizeAuto: false,
                                    size: Math.max(
                                      1.5,
                                      Math.min(
                                        12,
                                        Math.round((d.size + dx / 20) * 10) /
                                          10,
                                      ),
                                    ),
                                  });
                                else
                                  changeStyle({
                                    x: Math.max(
                                      0,
                                      Math.min(
                                        100,
                                        d.left +
                                          (dx * 100) /
                                            rect.width /
                                            (+stage.style.getPropertyValue(
                                              "--travel",
                                            ) || 1),
                                      ),
                                    ),
                                    y: Math.max(
                                      0,
                                      Math.min(
                                        100,
                                        d.top +
                                          (dy * 100) /
                                            rect.height /
                                            (+stage.style.getPropertyValue(
                                              "--area",
                                            ) || 1),
                                      ),
                                    ),
                                  });
                              }}
                            >
                              <button type="button"
                                aria-label="Edit visible caption"
                                onClick={() => {
                                  go("style");
                                  setSelected(captionSourceId(liveCue.id));
                                }}
                              />
                              <button type="button"
                                data-scale
                                aria-label="Resize caption"
                                onClick={() => {
                                  go("style");
                                  stylesOpen(true);
                                }}
                              />
                            </div>
                          )}
                        <ImageOverlayHandles
                          key={source.url}
                          overlays={overlays}
                          selectedId={selectedImage}
                          timeMs={overlayTime}
                          width={frameSize.width}
                          height={frameSize.height}
                          disabled={
                            locked || playing || tracks.V2Lock || tracks.V2
                          }
                          onChange={changeOverlays}
                        />
                      <MediaPlayerControls
                        key={source.url}
                        time={projectTime / 1000}
                        duration={shownView.duration / 1000}
                        playing={playing}
                        disabled={!!busy}
                        onSeek={seekProject}
                        onTogglePlay={() => {
                          const el = video.current;
                          if (el?.paused) playFromHere();
                          else el?.pause();
                        }}
                        videoRef={video}
                        audio={previewLevel}
                        onAudioChange={updateMonitorLevel}
                        hasAudio={!!source.media.audioTracks}
                        fullscreen={fullscreen}
                        onToggleFullscreen={() => void toggleFullscreen()}
                        guides={guides}
                        onToggleGuides={() => setGuides((value) => !value)}
                        status={
                          videoGaps.length || audioGaps.length || mappedOutput
                            ? "Sequence edits active"
                            : undefined
                        }
                      />
                      </div>
                      {guides && frameSize.height > frameSize.width && (
                        <div
                          className={skin.zones}
                          role="group"
                          aria-label="Approximate safe areas"
                        >
                          {["Shorts", "Reels", "TikTok"].map((n) => (
                            <button type="button"
                              key={n}
                              aria-pressed={zone === n}
                              onClick={() => setZone(n)}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }}
              </Clock>
              {layoutHint && (
                <p className={styles.note} role="status">
                  {layoutHint}
                </p>
              )}
            </>
          ) : pendingFile ? (
            <div className={`${styles.player} ${ui.playerCard}`}>
              <div
                data-stage
                className={styles.stage}
                style={{ aspectRatio: "16/9", width: "100%" }}
              >
                <div className={styles.previewPlaceholder} role="status">
                  <span className={styles.previewPlaceholderIcon}><Icon name="upload" size={30} /></span>
                  <strong>{pendingFile.name}</strong>
                  <span>{fileExtensionLabel(pendingFile.name)} · {(pendingFile.size / 1048576).toFixed(1)} MB</span>
                </div>
                <div data-monitor-head className={`${styles.sourceBar} ${ui.fileBar}`}>
                  <span className={ui.fileName} title={pendingFile.name}>
                    <strong>{pendingFile.name}</strong>
                    <small>{fileExtensionLabel(pendingFile.name)} · {(pendingFile.size / 1048576).toFixed(1)} MB</small>
                  </span>
                  <button type="button" className={ui.changeBtn} disabled>
                    <Icon name="upload" size={14} />
                    Change video
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.emptyPreview}>
              <div className={styles.emptyPreviewHeader}>
                <span>VIDEO</span>
                <span>Ready for your footage</span>
              </div>
              <div className={styles.upload}>
                <FileUpload
                  accept={STUDIO_ACCEPT}
                  title="Start with your video"
                  description={STUDIO_FORMAT_LABEL + ". Older formats convert in your browser."}
                  buttonLabel="Choose video"
                  hint="Video or audio, any size"
                  busy={!!busy}
                  validateFile={validateStudioFile}
                  onFile={(file) => void loadVideo(file)}
                  onError={setError}
                />
              </div>
              <div className={styles.localSetupNote}>
                <Icon name="volume" size={16} />
                <p>Generate, then edit.</p>
              </div>
            </div>
          )}
        </section>
        <aside
          hidden={!source}
          data-transcript
          data-cx-transcript
          inert={tracks.CCLock || translationBusy}
          className={`${styles.controls} ${styles.captionSide}`}
          aria-label="Caption controls"
        >
          <div data-transcript-head className={styles.transcriptHeader}>
            <div className={styles.panelTabsRow} data-cx-transcript-header>
              <button
                type="button"
                className={`${g.transcriptPlay} ${styles.cxTranscriptPlay}`} data-cx-transcript-play
                aria-label={playing ? "Pause" : "Play from first caption"}
                title={playing ? "Pause" : "Play from first caption"}
                disabled={!document.cues.length || !!busy}
                onClick={() => {
                  if (playing) video.current?.pause();
                  else { const first = document.cues.find((item) => item.start !== null) ?? document.cues[0]; if (first) playCue(first); }
                }}
              >
                {playing ? <Pause size={14} aria-hidden="true" /> : <Listen size={14} aria-hidden="true" />}
              </button>
              <strong className={styles.panelTitle}>Transcript</strong>
              <span className={styles.transcriptCount} data-cx-transcript-count>{query.trim() ? `${document.cues.filter((item) => item.text.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).length} of ${document.cues.length}` : document.cues.length}</span>
              <button
                type="button"
                className={`${g.transcriptTimeline} ${styles.cxTranscriptTimeline}`} data-cx-transcript-timeline
                onClick={() => {
                  dockOpen(true);
                  requestAnimationFrame(() => window.document
                    .getElementById("aenural-timeline")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" }));
                }}
              >
                Timeline
              </button>
              <span className={g.transcriptMenuWrap}>
                <button
                  type="button"
                  className={g.transcriptMenuBtn} data-cx-transcript-menu
                  aria-label="Transcript options"
                  aria-haspopup="menu"
                  aria-expanded={transcriptMenu}
                  disabled={!document.cues.length || !!busy}
                  onClick={() => setTranscriptMenu(open => !open)}
                >
                  …
                </button>
                {transcriptMenu && (
                  <span className={g.transcriptMenu} role="menu">
                    <button type="button" role="menuitem" onClick={resetTimings}>Reset timings</button>
                    <button type="button" role="menuitem" onClick={() => { setTranscriptMenu(false); setScriptOpen(true); }}>Use my own script</button>
                  </span>
                )}
              </span>
            </div>
            {source && workflow === "burn" && (
              <>
{membershipStatus}
              </>
            )}
            {source && !document.cues.length && (
              <div className={styles.captionIntake}>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={!!busy}
                  onClick={() => subtitleInput.current?.click()}
                >
                  <Icon name="upload" size={16} />
                  Import SRT / VTT
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={!!busy}
                  onClick={addCaption}
                >
                  <Icon name="plus" size={15} />
                  Add caption
                </button>
              </div>
            )}
          </div>
          {source && (
            <input
              ref={subtitleInput}
              className="sr-only"
              tabIndex={-1}
              type="file"
              accept=".srt,.vtt"
              aria-label="Import captions"
              disabled={!!busy}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void importCaptions(file);
              }}
            />
          )}
          <section
            id="studio-captions"
            tabIndex={-1}
            className={styles.transcriptBody} data-cx-transcript-body
            aria-label="Caption text and timing"
          >
            {style.wordHighlight &&
              alignment.length > 0 &&
              usableAlignment.length < document.cues.length && (
                <p data-cx-caption-status role="status">
                  Highlighting paused for edited captions.
                </p>
              )}
            {document.cues.length ? (
              <>
                <div className={styles.captionWorkspace} data-cx-transcript-workspace>
                  <div className={styles.captionSearchRow} data-cx-transcript-search>
                    <label className={styles.captionSearch}>
                      <Search size={16} aria-hidden="true" />
                      <span className="sr-only">Search caption text</span>
                      <input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search..."
                      />
                    </label>
                    <button
                      type="button"
                      className={styles.captionAdd}
                      disabled={!!busy}
                      onClick={() => { setQuery(""); addCaption(); }}
                      aria-label="Add caption"
                      title="Add caption"
                    >
                      <Icon name="plus" size={17} />
                    </button>
                  </div>
                  <div className={styles.cueList} data-cx-cue-list aria-label="Caption cues">
                    {document.cues.map((item, index) => {
                      if (cue?.id !== item.id && !item.text.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
                        return null;
                      const isSelected = cue?.id === item.id;
                      return (
                        <Interval key={item.id} start={item.start} end={item.end}>
                          {(isActive) => (
                            <div
                              key={item.id}
                              ref={isSelected ? selectedRow : undefined}
                              className={styles.cueRow}
                              data-selected={isSelected || undefined}
                              data-active={isActive || undefined}
                            >
                              <TranscriptCueRow
                                key={item.id + (isSelected ? "-edit" : "-read")}
                                number={index + 1}
                                timeLabel={cueTimeLabel(item.start)}
                                exactStart={item.start === null ? "" : formatEditorTime(item.start, document.format)}
                                selected={isSelected && !!cue}
                                disabled={!!busy}
                                canPlay={item.start !== null}
                                text={isSelected && cue ? cue.text : item.text}
                                active={isActive}
                                textRef={isSelected ? textSelection : undefined}
                                startDraft={cue?.startDraft ?? (cue?.start == null ? "" : formatEditorTime(cue.start, document.format))}
                                endDraft={cue?.endDraft ?? (cue?.end == null ? "" : formatEditorTime(cue.end, document.format))}
                                invalidStart={cue?.start == null || (cue?.end != null && cue.end <= cue.start)}
                                invalidEnd={cue?.end == null || (cue?.start != null && cue.end <= cue.start)}
                                onPlay={() => playCue(item)}
                                initialTimingOpen={timingCueId === item.id}
                                onSelect={() => { setTimingCueId(null); selectCue(item.id, true); }}
                                onSelectTime={() => { setTimingCueId(item.id); selectCue(item.id); }}
                                onTextChange={(value) => { if (cue) { dispatch({ type: "draft", id: cue.id, field: "text", value }); invalidate(); } }}
                                onTimeChange={(field, value) => { if (cue) { dispatch({ type: "draft", id: cue.id, field, value }); invalidate(); } }}
                                onCommit={() => dispatch({ type: "commit" })}
                                onTextKeyDown={splitCueAtCursor}
                                onDelete={() => { if (cue) { const at = document.cues.findIndex((item) => item.id === cue.id); const neighbour = document.cues[at + 1] ?? document.cues[at - 1]; dispatch({ type: "apply", document: deleteEditorCue(document, cue.id) }); setTimingCueId(null); setSelected(neighbour?.id ?? ""); setEditTarget(neighbour?.id ?? ""); invalidate(); } }}
                              />
                            </div>
                          )}
                        </Interval>
                      );
                    })}
                  </div>
                  {query.trim() && !document.cues.some((item) => item.text.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())) && (
                    <p className={styles.emptySearch}>No captions match. Try a shorter search.</p>
                  )}
                  <p className={g.transcriptFooter} data-cx-transcript-footer>
                    Press <kbd>Enter</kbd> to split a caption ·{" "}
                    <kbd>Backspace</kbd> at the start to join it with the
                    previous one.
                    <button
                      type="button"
                      className={g.tourRestart}
                      onClick={() => setTourStep(1)}
                    >
                      Restart tour
                    </button>
                  </p>
                </div>
              </>
            ) : (
              <div className={`${styles.emptyTranscript} ${ui.emptyState}`}>
                <span className={ui.emptyIcon} aria-hidden="true">
                  <Icon name="doc" size={26} />
                </span>
                <h3>Your words start here</h3>
                <p>
                  {workflow === "burn"
                    ? "Import an SRT or VTT here, then select a cue to check its text and timing."
                    : "Use the Captions panel, import an SRT or VTT here, or add one yourself."}
                </p>
                <div className={ui.emptyChips}>
                  <span>Text</span>
                  <span>·</span>
                  <span>Timing</span>
                  <span>·</span>
                  <span>Search</span>
                  <span>·</span>
                  <span>Undo</span>
                </div>
              </div>
            )}
          </section>
        </aside>
        <aside
          hidden={!source}
          data-inspector
          data-cx-utility-inspector={!searchOpen && (inspector === "audio" || inspector === "layers" || inspector === "cuts" || (inspector === "video" && tool === "visuals")) || undefined}
          data-caption-style-panel={inspector === "style" && !searchOpen || undefined}
          className={`${styles.controls} ${styles.styleSide}`}
          aria-label="Editing tools"
        >
          <div className={styles.cxInspectorBody} data-inspector-scroll>
          {searchOpen && source && (
            <div className={g.search} role="search" aria-label="Search tools">
              <Search size={18} aria-hidden="true" />
              <input
                ref={searchBox}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setSearch("");
                    setSearchOpen(false);
                  }
                }}
                placeholder="Search tools..."
                aria-label="Search tools"
              />
              <span className={g.searchKbd}>Ctrl K</span>
              {matches.map(([name, action]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSearchOpen(false);
                    action();
                  }}
                >
                  {name}
                </button>
              ))}
              {!matches.length && <p>No tools found.</p>}
            </div>
          )}
          {!searchOpen && (
            <>
              <DrawerTabs go={go} burn={workflow === "burn"} />
              <SelectionHeader close={manualMode} />
            </>
          )}
          {!searchOpen &&
            ((inspector === "style" && tracks.CCLock) ||
              (inspector === "video" && tool !== "visuals" && tracks.V1Lock) ||
              (inspector === "audio" && tracks.A1Lock && tool !== "music" && tool !== "speakers") ||
              ((inspector === "layers" || tool === "visuals") &&
                tracks.V2Lock)) && (
              <p>Unlock this track in the timeline to edit it.</p>
            )}
          {inspectorGroups.map((group) => (
            <section
              key={group.id}
              id={`studio-${group.id}`}
              aria-label={group.title}
              ref={(element) => {
                if (element) inspectorSections.current[group.id] = element;
                else delete inspectorSections.current[group.id];
              }}
              tabIndex={-1}
              className={styles.inspectorGroup}
              data-cx-utility-panel={group.id === "audio" ? "audio" : (group.id === "layers" || group.id === "cuts" || (group.id === "video" && tool === "visuals")) ? "overlays" : undefined}
              hidden={!source || searchOpen || inspector !== group.id}
              inert={
                (group.id === "cuts" && (tracks.V2Lock || tracks.V1Lock)) ||
                (group.id === "style" && tracks.CCLock) ||
                (group.id === "video" && tool !== "visuals" && tracks.V1Lock) ||
                ((group.id === "layers" || tool === "visuals") && tracks.V2Lock)
              }
            >
              <h3 className="sr-only">{group.title}</h3>
              {source && group.id === "layers" && (
                <div className={ui.toolList}>
                  <ToolRow
                    title="Images & emoji"
                    description="Add timeline images and caption popups"
                    icon="eye"
                    onClick={() => go("video", "visuals")}
                  />
                </div>
              )}
              {source && (group.id === "layers" || group.id === "cuts") && (
                <>
                  <Clock>
                    {(time) => (
                      <Finishing
                        file={source.file}
                        shape={frameSize.width / frameSize.height}
                        framing={framing}
                        pause={() => video.current?.pause()}
                        key={source.url}
                        fx={fx}
                        view={sequenceView}
                        time={sourceToProject(sequenceView, time * 1000)}
                        change={changeFx}
                        mode={group.id}
                        disabled={locked}
                        seek={seekProject}
                      />
                    )}
                  </Clock>
                </>
              )}
              {group.id === "video" && (
                <>
                  <div className={ui.toolList} hidden={!!tool}>
                    {videoId === undefined ? null : (
                      <>
                        <div className={skin.levels}>
                          <label>
                            Speed ramp
                            <select
                              aria-label="Speed ramp"
                              value={fx.clips?.[videoId]?.ramp ?? 0}
                              disabled={locked}
                              onChange={(e) => {
                                const look = fx.clips?.[videoId] ??
                                  fx.look ?? {
                                    zoom: 100,
                                    endZoom: 100,
                                    x: 50,
                                    y: 50,
                                    flip: false,
                                    brightness: 100,
                                    contrast: 100,
                                    saturate: 100,
                                  };
                                changeFx({
                                  ...fx,
                                  clips: {
                                    ...fx.clips,
                                    [videoId]: {
                                      ...look,
                                      ramp: +e.target.value,
                                    },
                                  },
                                });
                              }}
                            >
                              <option value="0">Normal</option>
                              <option value="0.5">
                                Slow to fast · 0.5× → 1.5×
                              </option>
                              <option value="-0.5">
                                Fast to slow · 1.5× → 0.5×
                              </option>
                            </select>
                          </label>
                          <small>
                            Picture only. Audio and caption timing stay fixed.
                            Best for cutaways.
                          </small>
                        </div>
                        <Grade
                          key={videoId}
                          disabled={locked}
                          value={{
                            ...fx,
                            look: fx.clips?.[videoId] ?? fx.look,
                          }}
                          change={(next) => {
                            const clips = { ...fx.clips };
                            if (next.look) clips[videoId] = { ...next.look, ramp: fx.clips?.[videoId]?.ramp };
                            else delete clips[videoId];
                            changeFx({
                              ...fx,
                              clips: Object.keys(clips).length
                                ? clips
                                : undefined,
                            });
                          }}
                        />
                      </>
                    )}
                    {source ? (
                      <>
                        <div>
                          <FramingControls
                            value={framing}
                            onChange={(value) => {
                              if (value.ratio !== "9:16") setSocial(false);
                              setFraming(value);
                              setGuides(value.ratio === "9:16");
                              invalidate();
                            }}
                            disabled={locked}
                          />
                        </div>
                        <SourceTools
                          key={source.url}
                          file={source.file}
                          duration={source.media.duration}
                          disabled={locked}
                          seek={(ms) => seek(ms / 1000)}
                          onClipMaker={() => openTool("clip")}
                          split={(points) => {
                            const next = points.reduce(
                              (edit, ms) => splitSequence(edit, ms, "linked"),
                              sequence,
                            );
                            if (next === sequence) {
                              setError(
                                "No new split points in the remaining clips.",
                              );
                              return;
                            }
                            updateSequence(next);
                            tell("Scene cuts added");
                          }}
                        />
                        {videoId === undefined && (
                          <Grade
                            value={fx}
                            change={changeFx}
                            disabled={locked}
                          />
                        )}
                        <ToolRow
                          title="Images & emoji"
                          description="Add timeline images and caption popups"
                          icon="eye"
                          onClick={() => openTool("visuals")}
                        />
                        <ToolRow
                          title="Clip maker"
                          description="Cut a short clip (up to 2 minutes) from a longer video"
                          icon="scissors"
                          onClick={() => openTool("clip")}
                        />
                      </>
                    ) : (
                      <>
                        <p className={styles.toolPlaceholder}>
                          Upload a video to edit framing, cuts or visuals.
                        </p>
                        <ToolRow
                          title="Clip maker"
                          description="Cut a short clip (up to 2 minutes) from a longer video"
                          icon="scissors"
                          onClick={() => openTool("clip")}
                        />
                      </>
                    )}
                  </div>
                  {source && (
                    <>
                      <div hidden={tool !== "visuals"}>
                        <InspectorDetail
                          title="Images & emoji"
                          description="Timeline images sit at a set time. Caption popups below follow a caption."
                          label="Overlays"
                          onBack={() => go("layers")}
                        >
                          <h4 className={g.groupHead}>Timeline image</h4>
                          <button type="button"
                            data-cta
                            disabled={locked || tracks.V2Lock}
                            onClick={(e) => {
                              // Freeze the playhead first: the image is
                              // placed at the time the file finishes
                              // opening, so a playing video would drift.
                              video.current?.pause();
                              dockOpen(true);
                              const input = e.currentTarget
                                .closest("[data-studio-ready]")
                                ?.querySelector<HTMLInputElement>(
                                  'input[aria-label="Upload timeline image"]',
                                );
                              if (input) input.click();
                              else
                                setError(
                                  "The image picker could not be opened. Use + Add image on the timeline instead.",
                                );
                            }}
                          >
                            Add image at playhead
                          </button>
                          <OverlayControls
                            key={`overlays-${source.url}`}
                            cues={document.cues}
                            selectedCueId={selected}
                            overlays={overlays}
                            onChange={changeOverlays}
                            disabled={locked || tracks.V2Lock}
                          />
                        </InspectorDetail>
                      </div>
                    </>
                  )}
                  <div hidden={tool !== "clip"}>
                    <InspectorDetail
                      title="Clip maker"
                      description="Select a short range from a longer video."
                      label="Video"
                      onBack={() => openTool("")}
                    >
                      <LongVideoClipMaker
                        disabled={locked}
                        onClip={(file, value) => loadVideo(file, false, value)}
                      />
                    </InspectorDetail>
                  </div>
                </>
              )}
              {group.id === "style" && source && (
                <>
                  <div className={styles.cxHead} data-cx-head>
                    <div className={styles.cxTabs} role="tablist" aria-label="Caption style"
                      onKeyDown={event => {
                        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                        event.preventDefault();
                        const next = event.key === "Home" ? "templates" : event.key === "End" ? "style" : cxTab === "templates" ? "style" : "templates";
                        setCxTab(next);
                        event.currentTarget.querySelector<HTMLElement>('[data-cx-tab="' + next + '"]')?.focus();
                      }}>
                      <button type="button" role="tab" data-cx-tab="templates" id="cx-tab-templates" aria-controls="cx-panel-templates" tabIndex={cxTab === "templates" ? 0 : -1} aria-selected={cxTab === "templates"} onClick={() => setCxTab("templates")}><Palette size={16} aria-hidden="true" /> Templates</button>
                      <button type="button" role="tab" data-cx-tab="style" id="cx-tab-style" aria-controls="cx-panel-style" tabIndex={cxTab === "style" ? 0 : -1} aria-selected={cxTab === "style"} onClick={() => setCxTab("style")}><SlidersHorizontal size={16} aria-hidden="true" /> Style</button>
                    </div>
                    <div className={styles.cxSaveRow}>
                      <button type="button" className={styles.cxSavePreset} disabled={!!busy}
                        onClick={() => { const name = window.prompt("Preset name", chosenStyle.preset === "Custom" ? cxSelectedPreset + " custom" : chosenStyle.preset)?.trim().slice(0, 40); if (!name) return; const saved = { ...chosenStyle, preset: name, basePreset: chosenStyle.basePreset ?? cxSelectedPreset }; const blob = new Blob([JSON.stringify({ version: 1, style: saved }, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-caption-preset.json"; a.click(); URL.revokeObjectURL(url); tell(`Preset "${name}" saved as a file — load it anytime from Style.`); }}>
                        <Plus size={14} aria-hidden="true" /> Save as preset
                      </button>
                    </div>
                  </div>
                </>
              )}
              {group.id === "style" && cxTab === "templates" &&
                (source ? (
                  <div className={styles.cxTabContent} id="cx-panel-templates" role="tabpanel" aria-labelledby="cx-tab-templates">
                  <StyleControls
                    section="presets"
                    selectedPresetName={cxSelectedPreset}
                    style={style}
                    access={accessEnabled ? access : undefined}
                    disabled={!!busy || (membershipGated && accessLoading)}
                    frameWidth={frameSize.width}
                    frameHeight={frameSize.height}
                    durationSeconds={source?.media.duration ?? 0}
                    wordTimingAvailable={usableAlignment.some(
                      (cue) => cue.words.length > 0,
                    )}
                    onChange={changeStyle}
                    onPreset={(value) => {
                      styleTouched.current = true;
                      setStyle(
                        accessEnabled
                          ? accessibleStyle(value, access.premium)
                          : value,
                      );
                      invalidate();
                    }}
                    onError={setError}
                  />
                  </div>
                ) : (
                  <p className={styles.toolPlaceholder}>
                    Upload a video first.
                  </p>
                ))}
              {group.id === "style" && cxTab === "style" && source && (
              <div className={styles.cxTabContent} id="cx-panel-style" role="tabpanel" aria-labelledby="cx-tab-style">
              <StyleControls
                section="customize"
                selectedPresetName={cxSelectedPreset}
                onTiming={() => { dockOpen(true); requestAnimationFrame(() => window.document.getElementById("aenural-timeline")?.scrollIntoView({ behavior: "smooth", block: "start" })); }}
                onResetTiming={resetTimings}
                style={style}
                access={accessEnabled ? access : undefined}
                disabled={!!busy || (membershipGated && accessLoading)}
                frameWidth={frameSize.width}
                frameHeight={frameSize.height}
                durationSeconds={source?.media.duration ?? 0}
                wordTimingAvailable={usableAlignment.some((cue) => cue.words.length > 0)}
                onChange={changeStyle}
                onPreset={(value) => { styleTouched.current = true; setStyle(accessEnabled ? accessibleStyle(value, access.premium) : value); invalidate(); }}
                onError={setError}
                captionText={cue?.text ?? ""}
                onCaptionText={cue ? (value) => { dispatch({ type: "draft", id: cue.id, field: "text", value }); invalidate(); } : undefined}
                onCaptionCommit={() => dispatch({ type: "commit" })}
                pipAvailable={pipOverlays.length > 0}
                pipAspect={pipOverlays[0]?.kind === "image" ? pipOverlays[0].pipAspect ?? "9:16" : "9:16"}
                pipSize={pipOverlays[0]?.size ?? 28}
                onPip={(aspect, size) => {
                  if (tracks.V2Lock) { setError("Unlock the overlay track in the timeline to edit picture-in-picture."); return; }
                  const ids = new Set(pipOverlays.map(item => item.id));
                  setOverlays(overlays.map(item => ids.has(item.id) && item.kind === "image" ? { ...item, pipAspect: aspect, size } : item));
                  invalidate();
                }}
              />
              </div>
              )}
              {group.id === "audio" &&
                (source ? (
                  <>
                    <div hidden={tool !== "cleanup"} inert={tracks.V1Lock || tracks.A1Lock || tracks.CCLock}>
                      <InspectorDetail
                        title="Clean up speech"
                        description=""
                        label="Audio"
                        onBack={() => openTool("")}
                      >
                        <CleanupControls
                          initialMode={review}
                          modeRequest={reviewNonce}
                          key={source.url}
                          duration={durationMs}
                          hasAudio={!!source.media.audioTracks}
                          hasWords={!!sourceWords.length}
                          busy={locked}
                          scanProgress={scanProgress}
                          pauses={pauses}
                          fillers={fillers}
                          manual={manual}
                          sourceTime={() => timelineState.seconds.get() * 1000}
                          onManual={addManualCut}
                          onDelete={deleteManualCut}
                          selected={selectedCuts}
                          preview={skipPreview}
                          onScan={(options) => void scanPauses(options)}
                          onFind={findFillers}
                          onToggle={toggleCuts}
                          onReset={() => {
                            if (tracks.V1Lock || tracks.A1Lock || tracks.CCLock) {
                              setError("Unlock the linked tracks before clearing cuts.");
                              return;
                            }
                            setSelectedCuts(new Set());
                            invalidate();
                          }}
                          onPreview={setSkipPreview}
                          onSeek={(ms) => {
                            video.current?.pause();
                            seek(ms / 1000);
                          }}
                          onCancel={cancel}
                          captionWarning={
                            !!selectedFillers.length &&
                            document.cues.some(
                              (cue) =>
                                cue.start !== null &&
                                cue.end !== null &&
                                selectedFillers.some(
                                  (cut) =>
                                    cue.start! < cut.end &&
                                    cue.end! > cut.start,
                                ) &&
                                !usableAlignment.some(
                                  (entry) => entry.id === cue.id,
                                ),
                            )
                          }
                        />
                      </InspectorDetail>
                    </div>
                    <div hidden={tool === "speakers" || tool === "cleanup"}>
                      {!tool && (
                        <div className={ui.toolList} data-cx-tool-list>
                          <ToolHeading
                            title="Audio"
                            description="Cut speech, add music, or clean the voice below."
                          />
                          <ToolRow
                            title="Clean up speech"
                            description="Silences, filler words and manual cuts"
                            icon="scissors"
                            onClick={() => go("audio", "cleanup")}
                          />
                          <ToolRow
                            title="Music & replace audio"
                            description="Background music, ducking and fades"
                            icon="audio"
                            onClick={() => go("audio", "music")}
                          />
                          <ToolRow
                            title="Speaker labels"
                            description="Name and color each voice"
                            icon="user"
                            onClick={() => openTool("speakers")}
                          />
                        </div>
                      )}
                      {audioId !== undefined && picked && (
                        <fieldset disabled={locked || tracks.A1Lock} className={skin.levels}>
                          <legend className={g.groupHead}>
                            Selected clip — original audio
                          </legend>
                          <label>
                            Clip volume{" "}
                            {picked.gainDb === -Infinity
                              ? "muted"
                              : `${picked.gainDb} dB`}
                            <input
                              type="range"
                              min="-24"
                              max="0"
                              value={Math.max(-24, picked.gainDb)}
                              onChange={(e) =>
                                updateSequence({
                                  ...sequence,
                                  pieces: sequence.pieces.map((p) =>
                                    p.a === audioId
                                      ? {
                                          ...p,
                                          gainDb: +e.target.value,
                                          // Moving the slider on a lifted
                                          // (gain -Infinity) clip restores
                                          // its audio at the chosen level.
                                          muted:
                                            p.gainDb === -Infinity
                                              ? false
                                              : p.muted,
                                        }
                                      : p,
                                  ),
                                })
                              }
                            />
                          </label>
                          {(["fadeIn", "fadeOut"] as const).map((key, i) => (
                            <label key={key}>
                              Whole-video original audio fade {i ? "out" : "in"}{" "}
                              {audioSettings[key] ?? 0} s
                              <input
                                type="range"
                                min="0"
                                max="5"
                                step=".1"
                                value={audioSettings[key] ?? 0}
                                onChange={(e) => {
                                  setAudioSettings({
                                    ...audioSettings,
                                    [key]: +e.target.value,
                                  });
                                  invalidate();
                                }}
                              />
                            </label>
                          ))}
                          {/* Ducking lives only in Music & replace audio. */}
                        </fieldset>
                      )}
                      {tool === "music" && (
                        <ToolBack label="Audio" onClick={() => openTool("")} />
                      )}
                      <FocusedToolContent>
                        <StudioAudioTools
                          settings={audioSettings}
                          onChange={(value) => {
                            if (value.musicVolume > 0)
                              musicLevel.current = value.musicVolume;
                            setAudioSettings(value);
                            invalidate();
                          }}
                          disabled={
                            locked ||
                            (tool === "music" ? tracks.A2Lock : tracks.A1Lock)
                          }
                          sourceAudioTrack={source.media.selectedAudioTrack}
                          monitorVolume={previewLevel.volume}
                          monitorMuted={previewLevel.muted}
                          sourceFile={source.file}
                          sourceDuration={source.media.duration}
                          sourceHasAudio={!!source.media.audioTracks}
                          onPreviewStart={() => {
                            video.current?.pause();
                            exportedVideo.current?.pause();
                          }}
                          view={tool === "music" ? "music" : "mix"}
                          visible={
                            inspector === "audio" &&
                            !searchOpen &&
                            tool !== "speakers" &&
                            tool !== "cleanup" &&
                            !(tool !== "music" && tracks.A1Lock)
                          }
                        />
                      </FocusedToolContent>
                      {!tool && !!source.media.audioTracks && (
                        <SourceTools
                          key={source.url}
                          audio
                          file={source.file}
                          duration={source.media.duration}
                          disabled={locked}
                        />
                      )}
                    </div>
                    <div hidden={tool !== "speakers"} inert={tracks.CCLock}>
                      <InspectorDetail
                        title="Speaker labels"
                        description="Name and color caption speakers."
                        label="Audio"
                        onBack={() => openTool("")}
                      >
                        <SpeakerControls
                          key={`speakers-${source.url}`}
                          file={source.file}
                          duration={source.media.duration}
                          document={document}
                          selectedCueId={selected}
                          state={speakerState}
                          onChange={(value) => {
                            setSpeakerState(value);
                            invalidate();
                          }}
                          disabled={locked || tracks.CCLock}
                        />
                      </InspectorDetail>
                    </div>
                  </>
                ) : (
                  <p className={styles.toolPlaceholder}>
                    Upload a video first.
                  </p>
                ))}
              {group.id === "publish" &&
                (source ? (
                  <>
                    <div className={ui.toolList} hidden={!!tool}>
                      <ToolHeading
                        title="More tools"
                        description="Optional steps after reviewing captions."
                      />
                      <ToolRow
                        title="Translate captions"
                        description="Keep the timing, choose another language"
                        icon="subtitle"
                        onClick={() => openTool("translate")}
                      />
                      <ToolRow
                        title="YouTube chapters"
                        description="Create timestamps and titles"
                        icon="clock"
                        onClick={() => openTool("chapters")}
                      />
                    </div>
                    <div hidden={tool !== "translate"}>
                      <InspectorDetail
                        title="Translate captions"
                        description="Download separate subtitles in another language."
                        label="Share"
                        onBack={() => openTool("")}
                      >
                        <TranslationTools
                          key={`translation-${source.url}`}
                          // Source captions, not edited.document: edited
                          // cues are retimed/split for cuts, and applying
                          // a translation of them as the source document
                          // would retime twice and lose cut captions.
                          document={document}
                          durationMs={durationMs}
                          busy={!!busy}
                          onBusyChange={setTranslationBusy}
                          onStart={() => asr.current?.cancel()}
                          onApply={(next) => applyEdit(() => next)}
                          initialOriginal={generatedTranslation?.original}
                          initialTranslated={generatedTranslation?.translated}
                          initialTarget={generatedTranslation?.target}
                          completeDialogue={completeDialogue}
                        />
                      </InspectorDetail>
                    </div>
                    <div hidden={tool !== "chapters"}>
                      <InspectorDetail
                        title="YouTube chapters"
                        description="Make a list of timestamps to copy to YouTube."
                        label="Share"
                        onBack={() => openTool("")}
                      >
                        <ChapterTools
                          key={`chapters-${source.url}`}
                          document={edited.document}
                          durationMs={outputDuration}
                          busy={locked}
                        />
                      </InspectorDetail>
                    </div>
                  </>
                ) : (
                  <p className={styles.toolPlaceholder}>
                    Upload a video first.
                  </p>
                ))}
              {group.id === "export" && (
                <>
                  <ToolHeading title="Export" description="Finished video (MP4 or WebM) and caption files (SRT, VTT, TXT) are all here." />
                  <div className={ui.aspectGrid} role="group" aria-label="Aspect ratio presets">
                    {([["source", "Original"], ["9:16", "Vertical"], ["4:5", "Portrait"], ["1:1", "Square"], ["16:9", "Wide"]] as const).map(([ratio, label]) => (
                      <button key={ratio} type="button" aria-pressed={framing.ratio === ratio} disabled={locked}
                        title={ratio === "9:16" ? "Reels & Shorts · 9:16 · MP4" : undefined}
                        onClick={() => { setFraming({ ...framing, ratio, fit: ratio === "source" ? framing.fit : "cover" }); setGuides(ratio === "9:16"); setSocial(ratio === "9:16"); if (ratio === "9:16") setFormat("mp4"); invalidate(); }}>
                        <i data-ratio={ratio} aria-hidden="true" />
                        {ratio === "source" ? "Original" : ratio}
                        <small>{ratio === "9:16" ? "Reels & Shorts" : label}</small>
                      </button>
                    ))}
                  </div>
                  {framing.ratio === "9:16" && <p className={styles.note}>Safe-zone guides for TikTok, Reels and Shorts are shown on the preview. Keep captions inside the guide.</p>}
                  <div className={ui.exportCard}>
                    <div className={ui.exportLabel}>
                      <span data-detail className={ui.toolIcon}>
                        <Icon name="video" size={16} />
                      </span>
                      <div>
                        <strong>Finished video</strong>
                        <small>
                          {edited.document.cues.length
                            ? "Captions are burned into the picture."
                            : "Video without captions."}
                        </small>
                      </div>
                      <span data-detail className={ui.sourceBadge}>
                        {format.toUpperCase()}
                      </span>
                    </div>
                    {!canExport && (
                      <p className={styles.toolPlaceholder}>
                        Generate, import or add captions to export. An edited
                        video can also be exported without captions.
                      </p>
                    )}
                    {framing.ratio === "9:16" && (
                      <label className={skin.social}>
                        <input
                          type="checkbox"
                          disabled={locked}
                          checked={social}
                          onChange={(e) => {
                            setSocial(e.target.checked);
                            if (e.target.checked) {
                              setExportResolution("1080");
                              setExportFps(60);
                            }
                            invalidate();
                          }}
                        />{" "}
                        Reels & TikTok · 1080 × 1920 at 60 fps
                      </label>
                    )}
                    {canExport && (
                      <div className={styles.exportBar}>
                        <div className={ui.fieldPair}>
                          <label>
                            Video format
                            <select
                              value={format}
                              disabled={!!busy}
                              onChange={(event) => {
                                setFormat(event.target.value as "mp4" | "webm");
                                invalidate();
                              }}
                            >
                              <option value="mp4">MP4</option>
                              <option value="webm">WebM</option>
                            </select>
                          </label>
                          <label>
                            Resolution
                            <select
                              value={exportResolution}
                              disabled={!!busy}
                              onChange={(event) => {
                                setExportResolution(event.target.value as ExportResolution);
                                invalidate();
                              }}
                            >
                              <option value="original">Original</option>
                              <option value="2160" disabled={exportResolution !== "2160" && Math.min(frameSize.width, frameSize.height) < 2160}>4K{Math.min(frameSize.width, frameSize.height) < 2160 ? " (source is smaller)" : ""}</option>
                              <option value="1080" disabled={exportResolution !== "1080" && Math.min(frameSize.width, frameSize.height) < 1080}>1080p{Math.min(frameSize.width, frameSize.height) < 1080 ? " (source is smaller)" : ""}</option>
                              <option value="720" disabled={exportResolution !== "720" && Math.min(frameSize.width, frameSize.height) < 720}>720p{Math.min(frameSize.width, frameSize.height) < 720 ? " (source is smaller)" : ""}</option>
                            </select>
                          </label>
                          <label>
                            Framerate
                            <select
                              value={exportFps}
                              disabled={!!busy}
                              onChange={(event) => {
                                setExportFps(Number(event.target.value) as ExportFps);
                                invalidate();
                              }}
                            >
                              <option value={30}>30 fps</option>
                              <option value={60}>60 fps</option>
                            </select>
                          </label>
                        </div>
                        {(() => {
                          const base = social && framing.ratio === "9:16" ? { width: 1080, height: 1920 } : frameSize;
                          const out = exportSize(base.width, base.height, exportResolution);
                          const secs = Math.max(0, outputDuration / 1000);
                          const mb = ((exportBitrate(out.width, out.height, exportFps) + 160000) * secs) / 8 / 1e6;
                          const work = secs * ((out.width * out.height) / 2073600) * (exportFps / 30);
                          const fmt = (s: number) => { const total = Math.max(1, Math.round(s)); return total >= 60 ? Math.floor(total / 60) + "m " + (total % 60) + "s" : total + "s"; };
                          return (
                            <p className={styles.note} role="status">
                              Output {out.width} × {out.height} at {exportFps} fps · estimated size ~{mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB · render roughly {fmt(work * 0.4)}–{fmt(work * 1.2)} on this device (actual time depends on your device).
                            </p>
                          );
                        })()}
                        <button
                          type="button"
                          className="button button-primary"
                          disabled={locked || !!outputIssues.length}
                          onClick={() => void render()}
                        >
                          <Icon name="download" size={17} />
                          {output ? "Render again" : "Create finished video"}
                        </button>
                        {needsRender && !output && busy !== "exporting" && (
                          <p className={styles.note} role="status">
                            Your edits changed after the last export. Create a
                            new video to include them.
                          </p>
                        )}
                        {!!outputIssues.length && (
                          <p className={styles.note} role="status">
                            {outputIssues[0]}
                          </p>
                        )}
                      </div>
                    )}
                    {busy === "exporting" && (
                      <div className={styles.progress} role="status">
                        <progress aria-label="Export progress" max={100} value={progress} />
                        <span>Exporting · {progress}%</span>
                        <button
                          type="button"
                          className="text-button"
                          onClick={cancel}
                        >
                          Cancel export
                        </button>
                      </div>
                    )}
                    {output && (
                      <div className={styles.result}>
                        <video
                          ref={exportedVideo}
                          src={output.url}
                          controls
                          playsInline
                          preload="metadata"
                          aria-label="Exported captioned video"
                          onPlay={() => video.current?.pause()}
                        />
                        <a
                          className="button button-primary"
                          href={output.url}
                          download={outputTitle + "." + (output.name.split(".").pop() || format)}
                        >
                          {edited.document.cues.length
                            ? "Download captioned video"
                            : "Download edited video"}
                        </a>
                      </div>
                    )}
                  </div>
                  <div className={ui.exportCard}>
                    <div className={ui.exportLabel}>
                      <div>
                        <strong>Publish directly</strong>
                        <small>Direct publishing is not connected yet — no account is linked, so nothing can be posted from here. Download the finished video above and upload it in the app.</small>
                      </div>
                    </div>
                    {([["Instagram Reels"], ["TikTok"], ["YouTube Shorts"]] as const).map(([name]) => (
                      <div key={name} className={ui.publishRow}>
                        <span>{name}</span>
                        <small>Not connected</small>
                        <button type="button" disabled title="Direct publishing is coming soon">
                          Connect (coming soon)
                        </button>
                      </div>
                    ))}
                  </div>
                  {downloads}
                  {source && !!document.cues.length && (
                    <>
                      {accessEnabled && (
                        <details className={styles.secondaryActions}>
                          <summary>Save or reopen a project</summary>
                          <div className={styles.membershipStatus}>
                            <button
                              type="button"
                              className="button button-secondary"
                              onClick={() => void saveProject()}
                              disabled={
                                !!busy || projectBusy || !access.signedIn
                              }
                            >
                              {projectBusy
                                ? "Saving project…"
                                : project
                                  ? "Save project changes"
                                  : "Save caption project"}
                            </button>
                            <a href="/account/projects" className="text-button">
                              Your saved projects
                            </a>
                            {freeFeatures && !access.signedIn && (
                              <p>
                                <a href="/sign-in">Sign in</a> only if you want
                                to save projects to your account. Captioning and
                                downloads are free without signing in.
                              </p>
                            )}
                            <p>
                              Saved projects keep your captions and style. Video
                              cuts, framing, overlays and audio changes stay in
                              this session.
                            </p>
                            {projectNotice && (
                              <p role="status">{projectNotice}</p>
                            )}
                          </div>
                        </details>
                      )}
                    </>
                  )}

                  {source && !!document.cues.length && (
                    <details className={styles.details}>
                      <summary>Video and export details</summary>
                      <p>
                        {source.media.width} × {source.media.height} ·{" "}
                        {audioSettings.music
                          ? "Music is mixed into the video export"
                          : source.media.audioTracks
                            ? "Source audio included in video export"
                            : "This source has no audio track"}
                        . Encoding support is checked on export. Video exports
                        include your framing, overlays and audio settings;
                        SRT/VTT contain only text and timing.
                      </p>
                      <p>Download before leaving.</p>
                    </details>
                  )}
                </>
              )}
            </section>
          ))}
          </div>
        </aside>
      </div>
      {source && scriptOpen && (
        <div className={g.hinglishBackdrop} role="presentation">
          <div className={g.scriptCard} role="dialog" aria-modal="true" aria-label="Use my own script">
            <button type="button" className={g.hinglishClose} aria-label="Close" onClick={() => setScriptOpen(false)}>×</button>
            <h3>Use my own script</h3>
            <p>Paste your exact script. It will replace the caption text and keep every timing exactly the same. One line per caption works best.</p>
            <textarea
              dir="auto"
              rows={10}
              value={scriptText}
              placeholder={"Paste your script here…\nOne line per caption, or paste it as paragraphs."}
              onChange={event => setScriptText(event.target.value)}
            />
            <button type="button" className={g.hinglishConvert} disabled={!scriptText.trim() || !!busy} onClick={applyOwnScript}>
              Use this script
            </button>
            <button type="button" className={g.hinglishKeep} onClick={() => setScriptOpen(false)}>Keep current captions</button>
          </div>
        </div>
      )}
      {source && tourStep > 0 && busy !== "transcribing" && (
        <div
          className={g.tourCard}
          data-step={tourStep}
          role="dialog"
          aria-label={`Caption tour step ${tourStep} of 5`}
        >
          <p className={g.tourCount}>Step {tourStep} of 5</p>
          <h3>
            {[
              "Review your transcript",
              "Live preview",
              "Pick a style",
              "Fine-tune the look",
              "Export your video",
            ][tourStep - 1]}
          </h3>
          <p>
            {[
              "Check each line on the left. Press Enter to split a caption, or Backspace at the start to join it with the previous one.",
              "Your captions appear on the video as you edit. Drag the caption on the preview to move its position.",
              "Choose from the Templates and Style presets on the right — colour, gradient and font are all free, with no watermark. Caption language stays Original unless you translate it in the Translate tab; for Hindi audio you can choose Hinglish (Hindi in English letters) in the spoken-language menu or the Translate tab.",
              "Use the Style controls on the right: vertical and horizontal position sliders, Top / Middle / Bottom, Left / Center / Right, and Caption Size %.",
              "Export the captioned video with the Export button at the top, or download the SRT file beside it — free, no watermark. Use Restart tour in the transcript footer to see this tour again.",
            ][tourStep - 1]}
          </p>
          <div className={g.tourActions}>
            <button type="button" className={g.tourSkip} onClick={closeTour}>
              Skip
            </button>
            <button type="button" className={g.tourNext} onClick={nextTour}>
              {tourStep === 5 ? "Got it" : "Next"}
            </button>
          </div>
        </div>
      )}
      {source && (
        <section
          id="aenural-timeline"
          hidden={!dock}
          style={!dock ? { display: "none" } : undefined}
          data-collapsed={!dock || undefined}
          className={ui.timelineSection}
          aria-label="Caption timeline section"
        >
          <Clock>
            {(time) => {
              const overlayTime = sourceToProject(sequenceView, time * 1000),
                projectTime = sourceToProject(shownView, time * 1000);
              return (
                <>
                  <CaptionTimeline
                    tools={dockTools}
                    collapsed={!dock}
                    pickTrack={(lane, id) => {
                      video.current?.pause();
                      go(lane);
                      inspect({ type: lane, id });
                    }}
                    tracks={{
                      ...tracks,
                      A1: !!audioSettings.silent,
                      A2: !!audioSettings.music && !audioSettings.musicVolume,
                    }}
                    toggleTrack={(key) => {
                      if (key === "A1") {
                        setAudioSettings({
                          ...audioSettings,
                          silent: !audioSettings.silent,
                        });
                        invalidate();
                      } else if (key === "A2") {
                        if (audioSettings.musicVolume)
                          musicLevel.current = audioSettings.musicVolume;
                        setAudioSettings({
                          ...audioSettings,
                          musicVolume: audioSettings.musicVolume
                            ? 0
                            : musicLevel.current > 0
                              ? musicLevel.current
                              : 0.18,
                        });
                        invalidate();
                      } else { setTracks({ ...tracks, [key]: !tracks[key] }); invalidate(); }
                    }}
                    file={source.file}
                    music={audioSettings.music}
                    openMusic={() => go("audio", "music")}
                    highlights={[...remainingPauses, ...remainingFillers]}
                    key={source.url}
                    document={previewCaptions.document}
                    duration={shownView.duration / 1000}
                    time={projectTime / 1000}
                    selected={
                      previewCaptions.document.cues.find(
                        (item) => captionSourceId(item.id) === selected,
                      )?.id ?? ""
                    }
                    busy={locked}
                    onSeek={seekProject}
                    onSelect={(id) => {
                      go("style");
                      selectCue(captionSourceId(id));
                      const item = previewCaptions.document.cues.find(
                        (cue) => cue.id === id,
                      );
                      if (mappedPreview && item?.start != null)
                        seekProject(item.start / 1000);
                    }}
                    onApply={(next) => applyEdit(() => next)}
                    envelope={waveform}
                    hasAudio={!!source.media.audioTracks}
                    waveformProgress={waveformProgress}
                    onWaveform={() => void showWaveform()}
                    onCancelWaveform={cancelWaveform}
                    seekOnSelect={false}
                    onPlayEditedAudio={playFromHere}
                    sequence={sequence}
                    sequenceView={shownView}
                    sourceDurationMs={durationMs}
                    captionReadOnly={mappedPreview || tracks.CCLock}
                    onSequenceEdit={updateSequence}
                    transitionLabel={fx.fade ? ({ dissolve: "Fade to White", zoom: "Smooth Zoom", push: "Push Right", "fade-black": "Fade to Black", glitch: "Glitch Wipe" } as const)[fx.transition ?? (fx.tone === "White" ? "dissolve" : "fade-black")] : undefined}
                    audioVolume={previewLevel.volume}
                    onAudioVolume={(value) => updateMonitorLevel({ volume: value, muted: value === 0 })}
                    musicVolume={audioSettings.musicVolume}
                    onMusicVolume={(value) => { if (value > 0) musicLevel.current = value; setAudioSettings({ ...audioSettings, musicVolume: value }); invalidate(); }}
                    onUndo={() => restore()}
                    onRedo={() => restore(true)}
                    canUndo={!!before.length}
                    canRedo={!!after.length}
                    overlayRows={(() => { const ends: number[] = []; const place = (a: number, b: number) => { let r = ends.findIndex((v) => v <= a); if (r === -1) r = ends.length; ends[r] = b; }; overlays.forEach((o) => { if (o.kind === "image" && o.timeline) place(o.timeline.start, o.timeline.end); }); if (fx.mask) place(fx.mask.start, fx.mask.end); if (fx.insert) place(fx.insert.start, fx.insert.end); return Math.max(1, ends.length); })()}
                    overlayLane={
                  <ImageOverlayTrack
                    key={source.url}
                    addLayer={() => go("video", "visuals")}
                    extrasDisabled={locked}
                    trackHead={
                      <TrackHead
                        id="V2"
                        tracks={tracks}
                        busy={!!busy}
                        toggleTrack={(key) => {
                          setTracks({ ...tracks, [key]: !tracks[key] });
                          invalidate();
                        }}
                      />
                    }
                    extras={[
                      ...(fx.mask
                        ? [{ ...fx.mask, label: fx.mask.path ? "Blur Effect [Tracked Face]" : "Blur Effect", open: maskPanel }]
                        : []),
                      ...(fx.insert
                        ? [
                            {
                              ...fx.insert,
                              label: fx.insert.name,
                              open: () => go("cuts"),
                            },
                          ]
                        : []),
                    ]}
                    overlays={overlays}
                    selectedId={selectedImage}
                    durationMs={outputDuration}
                    timeMs={overlayTime}
                    disabled={locked || tracks.V2Lock}
                    onSelect={(id) => {
                      video.current?.pause();
                      setSelectedImage(id);
                      if (id && workflow === "captions") go("video", "visuals");
                    }}
                    onChange={changeOverlays}
                    onSeek={(seconds) =>
                      seek(projectToSource(sequenceView, seconds * 1000) / 1000)
                    }
                    embedded
                  />
                    }
                  />
                </>
              );
            }}
          </Clock>
        </section>
      )}
      {busy === "loading" && (
        <div role="status" className={styles.note}>
          {loadStage || "Checking your file…"}{" "}
          <button type="button" className="text-button" onClick={cancel}>
            Cancel
          </button>
        </div>
      )}
      {!source && (error || session.error) && (
        <p role="alert" className={styles.error}>
          {error || session.error}
        </p>
      )}
      {!source && session.notice && (
        <p role="status" className={styles.note}>
          {session.notice}
        </p>
      )}
    </section>
  );
}
