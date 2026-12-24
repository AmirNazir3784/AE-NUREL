"use client";
import { useState } from "react";
import {
  ArrowRight,
  AudioLines,
  Subtitles,
  RectangleVertical,
  ScanFace,
  Languages,
  Scissors,
  X,
  ImagePlus,
  Blend,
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
  ) {
    return (
      <div className={skin.task} data-picked={batch.includes(id) || undefined}>
        <button onClick={action} disabled={locked}>
          {icon}
          <span>
            <strong>{label}</strong>
            {hint && <small>{hint}</small>}
          </span>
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
      <div className={skin.head}>
        <strong>{review ? "Review cuts" : "Quick edits"}</strong>
        <button
          aria-label={review ? "Close review" : "Skip to timeline"}
          onClick={() => (review ? setReview(false) : close())}
        >
          <X size={16} />
        </button>
      </div>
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
          <div className={skin.findings} data-primary-step>
            <h3>{captions ? "Captions ready" : ready ? "Detected captions ready" : "Step 1 · Generate captions"}</h3>
            <p>{captions ? "Edit, style or translate your captions." : ready ? (info || "Use the detected captions on your video.") : "Create editable, word-timed captions for this video."}</p>
            <div className={skin.bar}>
              <button type="button" data-cta disabled={locked} onClick={ready && !captions ? addDraft : () => go("style")}>
                {captions ? "Edit captions" : ready ? "Use detected captions" : "Generate Captions"}
              </button>
            </div>
          </div>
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
          {!!candidates.length && (
            <div className={skin.findings}>
              <h3 aria-live="polite">
                {[
                  pauses.length
                    ? pauses.length +
                      (pauses.length === 1 ? " pause" : " pauses")
                    : "",
                  fillers.length
                    ? fillers.length +
                      " possible filler" +
                      (fillers.length === 1 ? "" : "s")
                    : "",
                ]
                  .filter(Boolean)
                  .join(" and ")}
              </h3>
              {savings > 0 && (
                <p>Save {(savings / 1000).toFixed(1)} s by cutting pauses.</p>
              )}
              <div className={skin.bar}>
                <button
                  data-cta
                  onClick={() => {
                    exclude([]);
                    setReview(true);
                  }}
                >
                  Review cuts
                </button>
                <button
                  disabled={locked}
                  onClick={() =>
                    apply(
                      options.filter((k) => k === "pause" || k === "filler"),
                    )
                  }
                >
                  Remove all pauses &amp; fillers
                </button>
              </div>
            </div>
          )}
          {!hasAudio && <p>No audio track. Import captions or add music.</p>}
          {options.length > 0 && (
            <div className={skin.findings}>
              <h3>Recommended edits</h3>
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
              {!ready && !captions && hasAudio && (
                <p>
                  Generate captions first to include them in Apply All.
                </p>
              )}
              <div className={skin.bar}>
                <button
                  data-cta
                  disabled={locked || options.every((id) => skipRec.includes(id))}
                  onClick={() => apply(options.filter((id) => !skipRec.includes(id)))}
                >
                  Apply all recommendations
                </button>
              </div>
            </div>
          )}
          {vertical &&
            row(
              "vertical",
              "Make vertical",
              <RectangleVertical />,
              () => apply(["vertical"]),
              insights.isHorizontal ? "9:16 · Center crop" : "Crop to 9:16",
            )}
          <p className={css.groupLabel}>Shortcuts — each opens its own panel</p>
          {row(
            "audio",
            "Music & replace audio",
            <AudioLines />,
            () => go("audio", "music"),
            "Opens Audio",
          )}
          {row(
            "blur",
            "Blur a face or object",
            <ScanFace />,
            () => go("layers"),
            "Opens Overlays · Blur",
          )}
          {more && (
            <>
              {row(
                "images",
                "Add an image or emoji",
                <ImagePlus />,
                () => go("video", "visuals"),
                "Opens Overlays · Images",
              )}
              {row(
                "cuts",
                "Add transitions",
                <Blend />,
                () => go("cuts"),
                "Opens Overlays · Transitions",
              )}
              {row(
                "translate",
                "Translate captions",
                <Languages />,
                () => (captions ? go("publish", "translate") : go("style")),
                captions ? "Opens Captions · Translate" : "Add captions first",
              )}
              {!vertical &&
                row(
                  "framing",
                  "Adjust framing",
                  <RectangleVertical />,
                  () => go("video"),
                  "Opens Video",
                )}
              {/* Pause/filler shortcuts only when the findings card above
                  is not already offering Review / Remove all for them. */}
              {hasAudio &&
                !candidates.length &&
                row(
                  "pause",
                  "Remove pauses",
                  <Scissors />,
                  () => go("audio", "cleanup"),
                  insights.silencesCount === 0 ? "No pauses found" : undefined,
                )}
              {hasAudio &&
                !candidates.length &&
                row(
                  "filler",
                  "Remove filler words",
                  <AudioLines />,
                  () => go("audio", "cleanup", "filler"),
                  insights.fillerWordsCount === null
                    ? "Needs word timing"
                    : undefined,
                )}
            </>
          )}
          <div data-footer className={skin.bar}>
            <button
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
              <button onClick={close}>
                Open timeline <ArrowRight size={14} />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
