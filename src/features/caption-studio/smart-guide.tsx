"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  AudioLines,
  Music,
  ChevronRight,
  Subtitles,
  RectangleVertical,
  ScanFace,
  Languages,
  Scissors,
  X,
  ImagePlus,
  Blend,
  Sparkles,
  Globe,
  MicOff,
  Crop,
} from "lucide-react";
import { LANGUAGE_NAMES } from "../local-asr/language-names";
import type { Cut } from "./studio-cleanup";
import {
  Interval,
  useDetectedInsights,
  useDomain,
  useStudioStore,
  type InspectorGroup,
  type InspectorTool,
} from "./studio-store";
import skin from "./appearance.module.css";
import pop from "./guide.module.css";
import css from "./studio-navigation.module.css";

type Props = {
  go: (
    section: InspectorGroup,
    tool?: InspectorTool,
    mode?: "silence" | "filler" | "manual",
  ) => void;
  pauses: Cut[];
  fillers: Cut[];
  savings: number;
  vertical: boolean;
  locked: boolean;
  captions: boolean;
  close: () => void;
  seek: (s: number) => void;
  apply: (names: string[]) => void;
  cut: (cuts: Cut[]) => boolean;
  addDraft: () => void;
  progress: number | null;
  cancel: () => void;
  note: string;
  cancelSpeech: () => void;
  scanning: boolean;
  hasAudio: boolean;
};
export function SmartGuide({
  go,
  pauses,
  fillers,
  savings,
  vertical,
  locked,
  captions,
  close,
  seek,
  apply,
  cut,
  addDraft,
  progress,
  cancel,
  note,
  cancelSpeech,
  scanning,
  hasAudio,
}: Props) {
  const insights = useDetectedInsights();
  const state = useStudioStore().smartInsightsState;
  const [draft] = useDomain(state.draft),
    [speech] = useDomain(state.speech);
  const [review, setReview] = useState(false),
    [more, expand] = useState(false),
    [omit, exclude] = useState<string[]>([]),
    [picked, pick] = useState<string[]>([]),
    [skipRec, setSkipRec] = useState<string[]>([]);
  const candidates = [...pauses, ...fillers].sort((a, b) => a.start - b.start);
  const selected = candidates.filter((c) => !omit.includes(c.id));
  const ready = draft && !captions;
  const options = [
    ...(pauses.length ? ["pause"] : []),
    ...(fillers.length ? ["filler"] : []),
    ...(vertical ? ["vertical"] : []),
    ...(ready ? ["caption"] : []),
  ];
  const batch = picked.filter((id) => options.includes(id));
  function choose(id: string, label: string) {
    return (more || batch.length > 0) && options.includes(id) ? (
      <input
        type="checkbox"
        disabled={locked}
        aria-label={"Select " + label}
        checked={batch.includes(id)}
        onChange={(e) =>
          pick(
            e.target.checked ? [...picked, id] : picked.filter((k) => k !== id),
          )
        }
      />
    ) : null;
  }
  function row(
    id: string,
    label: string,
    icon: React.ReactNode,
    action: () => void,
    hint?: string,
    badge?: string,
    selected?: boolean,
  ) {
    return (
      <div
        className={skin.task}
        data-picked={batch.includes(id) || undefined}
        data-selected={selected || undefined}
      >
        <button type="button" onClick={action} disabled={locked}>
          <span className={skin.taskIcon} aria-hidden="true">
            {icon}
          </span>
          <span className={skin.taskText}>
            <strong>
              {label}
              {badge && <em className={skin.taskBadge}>{badge}</em>}
            </strong>
            {hint && <small>{hint}</small>}
          </span>
          <ChevronRight className={skin.taskChevron} size={18} aria-hidden="true" />
        </button>
        {choose(id, label)}
      </div>
    );
  }
  const language = insights.detectedLanguage;
  const info = [
    language && (LANGUAGE_NAMES[language] || language),
    ready && draft.cues.length + " lines ready",
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className={skin.assist}>
      {review && (
      <div className={skin.head}>
        <strong>Review cuts</strong>
        <button
          aria-label={review ? "Close review" : "Skip to timeline"}
          onClick={() => (review ? setReview(false) : close())}
        >
          <X size={16} />
        </button>
      </div>
      )}
      {review ? (
        <>
          <p>Uncheck anything to keep it. Select a time to listen.</p>
          <div className={skin.bar}>
            <button
              onClick={() =>
                exclude(selected.length ? candidates.map((c) => c.id) : [])
              }
            >
              {selected.length ? "Deselect all" : "Select all"}
            </button>
            <button onClick={() => go("audio", "cleanup")}>
              Pause settings
            </button>
          </div>
          <div className={skin.list}>
            {candidates.map((c) => (
              <Interval key={c.id} start={c.start} end={c.end}>
                {(active) => (
                  <div data-current={active}>
                    <label>
                      <input
                        type="checkbox"
                        checked={!omit.includes(c.id)}
                        onChange={(e) =>
                          exclude(
                            e.target.checked
                              ? omit.filter((k) => k !== c.id)
                              : [...omit, c.id],
                          )
                        }
                      />
                      {c.kind === "silence" ? "Pause" : c.label}
                      <small>{((c.end - c.start) / 1000).toFixed(2)} s</small>
                    </label>
                    <button onClick={() => seek(c.start / 1000)}>
                      {Math.floor(c.start / 60000)}:
                      {((c.start % 60000) / 1000).toFixed(2).padStart(5, "0")}
                    </button>
                  </div>
                )}
              </Interval>
            ))}
          </div>
          <button
            data-footer
            data-cta
            disabled={!selected.length || locked}
            onClick={() => {
              if (cut(selected)) {
                setReview(false);
                pick([]);
                exclude([]);
              }
            }}
          >
            Remove selected ({selected.length})
          </button>
        </>
      ) : (
        <>
          {options.length > 0 && (
            <div className={skin.smartCard}>
              <div className={skin.smartHead}>
                <h3>Smart Suggestions</h3>
                <span className={skin.readyBadge}>
                  {options.filter((id) => !skipRec.includes(id)).length} ready
                </span>
              </div>
              {!!candidates.length && (
                <p className={skin.smartNote}>
                  {[
                    pauses.length
                      ? pauses.length + (pauses.length === 1 ? " pause" : " pauses")
                      : "",
                    fillers.length
                      ? fillers.length +
                        " possible filler" +
                        (fillers.length === 1 ? "" : "s")
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" and ")}
                  {savings > 0 &&
                    " · Save " + (savings / 1000).toFixed(1) + " s by cutting pauses."}
                </p>
              )}
              <button
                type="button"
                data-cta
                className={skin.smartApply}
                disabled={locked || options.every((id) => skipRec.includes(id))}
                onClick={() => apply(options.filter((id) => !skipRec.includes(id)))}
              >
                Apply all recommendations
              </button>
              <details className={skin.smartDetails}>
                <summary>Choose edits</summary>
                {options.map((id) => {
                  const label =
                    id === "pause"
                      ? `Remove ${pauses.length} pause${pauses.length === 1 ? "" : "s"}`
                      : id === "filler"
                        ? `Remove ${fillers.length} filler word${fillers.length === 1 ? "" : "s"}`
                        : id === "vertical"
                          ? "Make vertical 9:16"
                          : "Use detected captions";
                  return (
                    <label key={id} className={skin.recRow}>
                      <input
                        type="checkbox"
                        disabled={locked}
                        checked={!skipRec.includes(id)}
                        onChange={(e) =>
                          setSkipRec(
                            e.target.checked
                              ? skipRec.filter((k) => k !== id)
                              : [...skipRec, id],
                          )
                        }
                      />
                      <span>{label}</span>
                    </label>
                  );
                })}
                {!!candidates.length && (
                  <div className={skin.smartLinks}>
                    <button
                      type="button"
                      onClick={() => {
                        exclude([]);
                        setReview(true);
                      }}
                    >
                      Review cuts
                    </button>
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() =>
                        apply(options.filter((k) => k === "pause" || k === "filler"))
                      }
                    >
                      Remove all pauses &amp; fillers
                    </button>
                  </div>
                )}
                {!ready && !captions && hasAudio && (
                  <p>Generate captions first to include them in Apply All.</p>
                )}
              </details>
            </div>
          )}
          {progress !== null && (
            <div className={skin.bar} role="status">
              Scanning audio {progress}% <button onClick={cancel}>Stop</button>
            </div>
          )}
          {speech && (
            <div className={css.scan} role="status">
              {speech}
              {scanning && <button onClick={cancelSpeech}>Stop</button>}
            </div>
          )}
          {note && <p>{note}</p>}
          {!hasAudio && <p>No audio track. Import captions or add music.</p>}
          <p className={skin.groupLabel}>Start here</p>
          {row(
            "caption",
            captions ? "Edit captions" : ready ? "Use detected captions" : "Generate captions",
            <Subtitles size={20} />,
            ready && !captions ? addDraft : () => go("style"),
            captions
              ? "Edit, style or translate"
              : ready
                ? info || "Detected captions ready"
                : "Auto-transcribe & style",
          )}
          {vertical &&
            row(
              "vertical",
              "Make vertical",
              <RectangleVertical size={20} />,
              () => apply(["vertical"]),
              "Center crop for Reels & Shorts",
              "9:16",
              true,
            )}
          <p className={skin.groupLabel}>Quick tools</p>
          {row(
            "audio",
            "Music & audio",
            <Music size={20} />,
            () => go("audio", "music"),
            "Add tracks or replace sound",
          )}
          {row(
            "blur",
            "Blur face or object",
            <ScanFace size={20} />,
            () => go("layers"),
            "Privacy & focus overlays",
          )}
          {more && (
            <>
              {row(
                "images",
                "Add an image or emoji",
                <ImagePlus size={20} />,
                () => go("video", "visuals"),
                "Opens Overlays · Images",
              )}
              {row(
                "cuts",
                "Add transitions",
                <Blend size={20} />,
                () => go("cuts"),
                "Opens Overlays · Transitions",
              )}
              {row(
                "translate",
                "Translate captions",
                <Languages size={20} />,
                () => (captions ? go("publish", "translate") : go("style")),
                captions ? "Opens Captions · Translate" : "Add captions first",
              )}
              {!vertical &&
                row(
                  "framing",
                  "Adjust framing",
                  <RectangleVertical size={20} />,
                  () => go("video"),
                  "Opens Video",
                )}
              {hasAudio &&
                !candidates.length &&
                row(
                  "pause",
                  "Remove pauses",
                  <Scissors size={20} />,
                  () => go("audio", "cleanup"),
                  insights.silencesCount === 0 ? "No pauses found" : undefined,
                )}
              {hasAudio &&
                !candidates.length &&
                row(
                  "filler",
                  "Remove filler words",
                  <AudioLines size={20} />,
                  () => go("audio", "cleanup", "filler"),
                  insights.fillerWordsCount === null
                    ? "Needs word timing"
                    : undefined,
                )}
            </>
          )}
          <div data-footer className={skin.guideFooter}>
            <button
              type="button"
              className={skin.more}
              aria-expanded={more}
              onClick={() => {
                if (more) pick([]);
                expand(!more);
              }}
            >
              {more ? "Show fewer tools" : "View all tools"}
            </button>
            {batch.length ? (
              <button
                type="button"
                data-cta
                disabled={locked}
                onClick={() => {
                  apply(batch);
                  pick([]);
                }}
              >
                Apply selected ({batch.length})
              </button>
            ) : (
              <button type="button" className={skin.timelineBtn} onClick={close}>
                Open timeline <ArrowRight size={15} />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

type SmartCutProps = {
  pauses: number;
  fillers: number | null;
  transcript: boolean;
  captions: boolean;
  draftReady: boolean;
  verticalDone: boolean;
  canApplyAll: boolean;
  locked: boolean;
  onAddCaptions: () => void;
  onTranslate: () => void;
  onRemoveSilences: () => void;
  onRemoveFillers: () => void;
  onChangeAudio: () => void;
  onCrop: () => void;
  onApplyAll: () => void;
  onDismiss: () => void;
};

/* AI Smart Cut & Edit popup shown once detection finishes after import,
   instead of stuffing these recommendations into the right panel. */
export function SmartCutPopup({
  pauses,
  fillers,
  transcript,
  captions,
  draftReady,
  verticalDone,
  canApplyAll,
  locked,
  onAddCaptions,
  onTranslate,
  onRemoveSilences,
  onRemoveFillers,
  onChangeAudio,
  onCrop,
  onApplyAll,
  onDismiss,
}: SmartCutProps) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    card.current?.focus();
  }, []);
  const pauseLabel =
    pauses > 0
      ? pauses + (pauses === 1 ? " Pause" : " Pauses")
      : "";
  const fillerLabel =
    fillers !== null && fillers > 0
      ? fillers + (fillers === 1 ? " Filler Word" : " Filler Words")
      : "";
  const heading =
    pauseLabel && fillerLabel
      ? pauseLabel + " & " + fillerLabel + " Detected"
      : pauseLabel || fillerLabel
        ? (pauseLabel || fillerLabel) + " Detected"
        : "No Pauses or Filler Words Detected";
  return (
    <div
      className={pop.popBackdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onDismiss();
      }}
    >
      <div
        ref={card}
        className={pop.popCard}
        role="dialog"
        aria-modal="true"
        aria-label="AI Smart Cut and Edit"
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === "Escape") onDismiss();
        }}
      >
        <p className={pop.popEyebrow}>
          <Sparkles size={15} aria-hidden="true" /> AI SMART CUT &amp; EDIT
        </p>
        <h3 className={pop.popTitle}>{heading}</h3>
        <p className={pop.popText}>
          {transcript
            ? "AI analyzed your transcript. Ready to trim and enhance in one click."
            : "AI analyzed your audio. Ready to trim and enhance in one click."}
        </p>
        <div className={pop.popGrid}>
          <button
            type="button"
            className={pop.popBtn}
            disabled={locked}
            onClick={onAddCaptions}
          >
            <Subtitles size={17} aria-hidden="true" />
            {captions ? "Edit Captions" : "Add Captions"}
          </button>
          <button
            type="button"
            className={pop.popBtn}
            disabled={locked}
            onClick={onTranslate}
          >
            <Globe size={17} aria-hidden="true" />
            Translate Captions
          </button>
          <button
            type="button"
            className={`${pop.popBtn} ${pop.popPrimary}`}
            disabled={locked || pauses === 0}
            onClick={onRemoveSilences}
          >
            <Scissors size={17} aria-hidden="true" />
            Remove Silences ({pauses})
          </button>
          <button
            type="button"
            className={pop.popBtn}
            disabled={locked || !fillers}
            onClick={onRemoveFillers}
          >
            <MicOff size={17} aria-hidden="true" />
            Remove Filler Words{fillers ? ` (${fillers})` : ""}
          </button>
          <button
            type="button"
            className={pop.popBtn}
            disabled={locked}
            onClick={onChangeAudio}
          >
            <Music size={17} aria-hidden="true" />
            Change Audio
          </button>
          <button
            type="button"
            className={pop.popBtn}
            disabled={locked || verticalDone}
            onClick={onCrop}
          >
            <Crop size={17} aria-hidden="true" />
            {verticalDone ? "9:16 Crop Applied" : "9:16 Crop"}
          </button>
        </div>
        <div className={pop.popFoot}>
          <button
            type="button"
            className={pop.popApply}
            disabled={locked || !canApplyAll}
            onClick={onApplyAll}
          >
            Apply All Recommendations
          </button>
          <button type="button" className={pop.popDismiss} onClick={onDismiss}>
            Dismiss
          </button>
        </div>
        {!captions && !draftReady && (
          <p className={pop.popHint}>
            Add Captions opens the caption generator first.
          </p>
        )}
      </div>
    </div>
  );
}
