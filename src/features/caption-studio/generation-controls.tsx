"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AudioLines, Sparkles, Globe, Upload, Search, ChevronDown, Check } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { SPOKEN_LANGUAGES } from "../local-asr/subtitle-capabilities";
import type { AsrProgress } from "../local-asr/asr-core";
import { captionGenerationDisplay } from "./generation-progress";
import type { StudioAudioTrackInfo } from "./studio-core";
import ui from "./workbench.module.css";

export type StudioGenerationSettings = {
  language: string;
  names: string;
};
type Props = {
  busy: boolean;
  transcribing: boolean;
  duration: number;
  hasAudio: boolean;
  stage: string;
  progress: AsrProgress | null;
  freeFeatures?: boolean;
  hasCaptions?: boolean;
  accountNotice?: ReactNode;
  audioTrackList?: StudioAudioTrackInfo[];
  selectedAudioTrack?: number;
  onSelectAudioTrack?: (index: number) => void;
  onGenerate: (settings: StudioGenerationSettings) => void;
  onCancel: () => void;
  compact?: boolean;
  onImportSrt?: () => void;
};

function LanguageSelect({ value, disabled, autoLabel, wide, onChange }: {
  value: string;
  disabled?: boolean;
  autoLabel: string;
  wide?: boolean;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuPos, setMenuPos] = useState({ left: 12, top: 12, width: 230 });
  const rootRef = useRef<HTMLSpanElement>(null);
  const options = useMemo(() => [
    { code: "auto", name: autoLabel },
    ...SPOKEN_LANGUAGES,
    { code: "hi-Latn", name: "Hinglish (Hindi in English letters)" },
  ], [autoLabel]);
  const selected = options.find((item) => item.code === value) ?? options[0];
  const filtered = options.filter((item) => {
    const q = query.trim().toLowerCase();
    return !q || item.name.toLowerCase().includes(q) || item.code.toLowerCase().includes(q);
  });

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const toggle = () => {
    if (disabled) return;
    if (!open && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      const width = Math.min(250, Math.max(210, rect.width));
      setMenuPos({
        left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)),
        top: rect.bottom + 6,
        width,
      });
    }
    setQuery("");
    setOpen(!open);
  };

  return (
    <span ref={rootRef} className={wide ? ui.languageSelectWide : ui.languageSelect}>
      <button
        type="button"
        className={ui.languageButton}
        aria-label="Spoken language"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={toggle}
      >
        <span>{selected.name}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <span
          className={ui.languageMenu}
          style={{ left: menuPos.left, top: menuPos.top, width: menuPos.width }}
        >
          <span className={ui.languageSearch}>
            <Search size={14} aria-hidden="true" />
            <input
              autoFocus
              type="search"
              value={query}
              placeholder="Search language..."
              aria-label="Search language"
              onChange={(event) => setQuery(event.target.value)}
            />
          </span>
          <span className={ui.languageOptions} role="listbox" aria-label="Spoken language options">
            {filtered.map((item) => (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={item.code === value}
                className={item.code === value ? ui.languageOptionActive : ui.languageOption}
                onClick={() => { onChange(item.code); setOpen(false); setQuery(""); }}
              >
                <span>{item.name}</span>
                {item.code === value && <Check size={14} aria-hidden="true" />}
              </button>
            ))}
            {!filtered.length && <span className={ui.languageEmpty}>No language found</span>}
          </span>
        </span>
      )}
    </span>
  );
}

export function GenerationControls({
  busy,
  transcribing,
  duration,
  hasAudio,
  stage,
  progress,
  freeFeatures,
  hasCaptions,
  accountNotice,
  audioTrackList,
  selectedAudioTrack = 0,
  onSelectAudioTrack,
  onGenerate,
  onCancel,
  compact,
  onImportSrt,
}: Props) {
  const [expanded, expand] = useState(false);
  const [language, setLanguage] = useState("auto");
  const [names, setNames] = useState("");
  const indicator = captionGenerationDisplay(progress);
  const percent =
    indicator.phase === 0
      ? indicator.preparationValue
      : indicator.kind === "sections"
        ? indicator.value
        : null;
  const blockedReason = !hasAudio
    ? "This video has no audio. You can import an SRT or VTT, or add captions by hand."
    : "";

  if (compact) {
    const tracks = audioTrackList ?? [];
    const generate = () => onGenerate({ language, names });
    return (
      <div className={ui.captionTools}>
        {transcribing ? (
          <div className={ui.captionProgress} role="status">
            <Sparkles size={15} aria-hidden="true" />
            <span>{stage || "Preparing your captions…"}</span>
            <progress aria-label="Caption generation progress" max={100} value={percent ?? undefined} />
            {percent !== null && <output>{percent}%</output>}
            <button type="button" onClick={onCancel}>Cancel</button>
          </div>
        ) : (
          <>
            {tracks.length > 1 && (
              <label className={ui.captionPill} title="Audio track">
                <AudioLines size={14} aria-hidden="true" />
                <select aria-label="Audio track" value={selectedAudioTrack} disabled={busy} onChange={(e) => onSelectAudioTrack?.(Number(e.target.value))}>
                  {tracks.map((track) => <option key={track.index} value={track.index} disabled={!track.decodable}>{track.label}{track.decodable ? "" : " (not supported)"}</option>)}
                </select>
              </label>
            )}
            <span className={ui.captionPill} title="Spoken language">
                  <Globe size={14} aria-hidden="true" />
              <LanguageSelect value={language} disabled={busy} autoLabel="Auto-detect" onChange={setLanguage} />
            </span>
            <button type="button" data-caption-generate className={ui.captionGenerate} disabled={busy || !!blockedReason} title={blockedReason || (hasCaptions ? "Regenerate captions" : "Generate captions")} onClick={generate}>
              <Sparkles size={17} aria-hidden="true" /> Generate
            </button>
            {onImportSrt && (
              <button type="button" className={ui.captionImport} disabled={busy} onClick={onImportSrt}>
                <Upload size={15} aria-hidden="true" /> Import SRT
              </button>
            )}
            {blockedReason && <span className={ui.captionBlocked} role="status">{blockedReason}</span>}
          </>
        )}
      </div>
    );
  }
  return (
    <div className={ui.genCard}>
      {hasCaptions && !transcribing ? (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          {expanded ? "Close generation settings" : "Generate again"}
        </button>
      ) : (
        !transcribing && (
          <div className={ui.genHead}>
            <h3>Generate captions</h3>
          </div>
        )
      )}
      {(!hasCaptions || expanded || transcribing) && (
        <>
          {transcribing ? (
            <div className={ui.generationProgress}>
              <span className={ui.toolIcon}>
                <Icon name="spark" size={16} />
              </span>
              <div>
                <strong role="status">
                  {stage || "Preparing your captions…"}
                </strong>
                <progress
                  aria-label="Caption generation progress"
                  max={100}
                  value={percent ?? undefined}
                />
              </div>
              {percent !== null && <output>{percent}%</output>}
              <button
                type="button"
                className={ui.quietButton}
                onClick={onCancel}
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <div className={ui.toolFields}>
                {audioTrackList && audioTrackList.length > 1 && (
                  <label>
                    Audio track
                    <select value={selectedAudioTrack} disabled={busy} onChange={(event) => onSelectAudioTrack?.(Number(event.target.value))}>
                      {audioTrackList.map((track) => (
                        <option key={track.index} value={track.index} disabled={!track.decodable}>
                          {track.label}{track.decodable ? "" : " (not supported)"}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <div className={ui.genRow}>
                    <label>
                      Spoken language
                      <LanguageSelect value={language} disabled={busy} autoLabel="Detect language" wide onChange={setLanguage} />
                    </label>
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={busy || !!blockedReason}
                      onClick={() =>
                        onGenerate({
                          language,
                          names,
                        })
                      }
                    >
                      <Icon name="spark" size={16} />
                      {hasCaptions
                        ? "Regenerate Captions"
                        : "Generate Captions"}
                    </button>
                </div>
                <label>
                    Names / keywords (optional)
                    <input
                      type="text"
                      value={names}
                      disabled={busy}
                      placeholder="e.g. Tanjiro, Nezuko, AENural — comma separated"
                      onChange={(event) => setNames(event.target.value)}
                    />
                </label>
              </div>
              {blockedReason && (
                <p className={ui.microcopy} role="status">
                  {blockedReason}
                </p>
              )}
              {!blockedReason && (
                <p className={ui.firstRunNote}>
                  Only the audio is sent for accurate captions.
                  Your video stays on this device.
                </p>
              )}
            </>
          )}
        </>
      )}
      {accountNotice && !transcribing && (
        <div className={ui.accountInfo}>{accountNotice}</div>
      )}
    </div>
  );
}
