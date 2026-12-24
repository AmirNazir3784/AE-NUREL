"use client";

import { useState, type ReactNode } from "react";
import { AudioLines, Sparkles, Globe, Gauge, Plus, Upload } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import {
  SPOKEN_LANGUAGES,
  type TranscriptionQuality,
} from "../local-asr/subtitle-capabilities";
import type { AsrProgress } from "../local-asr/asr-core";
import { captionGenerationDisplay } from "./generation-progress";
import type { CaptionAccess } from "../membership/caption-policy";
import type { StudioAudioTrackInfo } from "./studio-core";
import ui from "./workbench.module.css";
import styles from "./studio.module.css";

export type StudioGenerationSettings = {
  mode: "gemini" | "device" | "server";
  language: string;
  quality: TranscriptionQuality;
  token: string;
  consent: boolean;
  names: string;
};
type Props = {
  available: boolean;
  busy: boolean;
  transcribing: boolean;
  duration: number;
  hasAudio: boolean;
  stage: string;
  progress: AsrProgress | null;
  access?: CaptionAccess;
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
export function GenerationControls({
  available,
  busy,
  transcribing,
  duration,
  hasAudio,
  stage,
  progress,
  access,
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
  const [mode, setMode] = useState<"gemini" | "device" | "server">("gemini");
  const [language, setLanguage] = useState("auto");
  const [quality, setQuality] = useState<TranscriptionQuality>("fast");
  const [token, setToken] = useState("");
  const [consent, setConsent] = useState(false);
  const [names, setNames] = useState("");
  const chosenQuality = access && !access.accurate ? "fast" : quality;
  const indicator = captionGenerationDisplay(progress);
  const percent =
    mode === "server"
      ? null
      : indicator.phase === 0
        ? indicator.preparationValue
        : indicator.kind === "sections"
          ? indicator.value
          : null;
  const blockedReason = !hasAudio
    ? "This video has no audio. You can import an SRT or VTT, or add captions by hand."
    : mode === "server" && !available
        ? "Private processing is unavailable. Choose on-device above."
        : mode === "server" && (!consent || token.length < 32)
            ? "Add your private-server token and allow audio upload above."
            : "";

  if (compact) {
    const tracks = audioTrackList?.length ? audioTrackList : [{ index: 0, label: "Track 1", decodable: true } as StudioAudioTrackInfo];
    const generate = () => onGenerate({ mode, language: mode === "server" ? "en" : language, quality: chosenQuality, token, consent, names });
    return (
      <div className={ui.captionTools}>
        {transcribing ? (
          <div className={ui.captionProgress} role="status">
            <Sparkles size={15} aria-hidden="true" />
            <span>{mode === "device" ? indicator.title : stage || "Preparing your captions…"}</span>
            <progress aria-label="Caption generation progress" max={100} value={percent ?? undefined} />
            {percent !== null && <output>{percent}%</output>}
            <button type="button" onClick={onCancel}>Cancel</button>
          </div>
        ) : (
          <>
            <label className={ui.captionPill} title="Audio track">
              <AudioLines size={14} aria-hidden="true" />
              <select aria-label="Audio track" value={selectedAudioTrack} disabled={busy || tracks.length < 2} onChange={(e) => onSelectAudioTrack?.(Number(e.target.value))}>
                {tracks.map((track) => <option key={track.index} value={track.index} disabled={!track.decodable}>{track.label}{track.decodable ? "" : " (not supported)"}</option>)}
              </select>
            </label>
            <label className={ui.captionPill} title="Processing">
              <Sparkles size={14} aria-hidden="true" />
              <select aria-label="Processing" value={mode} disabled={busy} onChange={(e) => { setMode(e.target.value as "gemini" | "device" | "server"); setConsent(false); }}>
                <option value="gemini">Gemini AI</option>
                <option value="device">Whisper on-device</option>
                <option value="server" disabled={!available}>Private server{!available ? " (unavailable)" : ""}</option>
              </select>
            </label>
            {mode !== "server" && (
              <>
                <label className={ui.captionPill} title="Spoken language">
                  <Globe size={14} aria-hidden="true" />
                  <select aria-label="Spoken language" value={language} disabled={busy} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="auto">Auto-detect</option>
                    {SPOKEN_LANGUAGES.map((item) => <option value={item.code} key={item.code}>{item.name}</option>)}
                    <option value="hi-Latn">Hinglish (Hindi in English letters)</option>
                  </select>
                </label>
                <label className={ui.captionPill} title="Quality">
                  <Gauge size={14} aria-hidden="true" />
                  <select aria-label="Quality" value={chosenQuality} disabled={busy} onChange={(e) => setQuality(e.target.value as TranscriptionQuality)}>
                    <option value="fast">Fast</option>
                    <option value="accurate" disabled={!!access && !access.accurate}>Accurate{access && !access.accurate ? " · Premium" : ""}</option>
                  </select>
                </label>
                <label className={ui.captionKeywords} title="Names / keywords (optional), comma separated">
                  <Plus size={14} aria-hidden="true" />
                  <input aria-label="Names / keywords (optional)" type="text" value={names} disabled={busy} placeholder="Keywords" onChange={(e) => setNames(e.target.value)} />
                </label>
              </>
            )}
            <button type="button" className={ui.captionGenerate} disabled={busy || !!blockedReason} title={blockedReason || (hasCaptions ? "Regenerate captions" : "Generate captions")} onClick={generate}>
              <Sparkles size={15} aria-hidden="true" /> Generate
            </button>
            {onImportSrt && (
              <button type="button" className={ui.captionImport} disabled={busy} onClick={onImportSrt}>
                <Upload size={15} aria-hidden="true" /> Import SRT
              </button>
            )}
            {mode === "server" && (
              <span className={ui.captionServer}>
                <input aria-label="Private processing access token" type="password" autoComplete="off" maxLength={256} value={token} disabled={busy} placeholder="Private-server token" onChange={(e) => setToken(e.target.value)} />
                <label><input type="checkbox" checked={consent} disabled={busy} onChange={(e) => setConsent(e.target.checked)} /> Allow audio upload</label>
              </span>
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
                  {mode === "device"
                    ? indicator.title
                    : stage || "Preparing your captions…"}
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
                {(
                  <label>
                    Processing
                    <select
                      value={mode}
                      disabled={busy}
                      onChange={(event) => {
                        setMode(event.target.value as "gemini" | "device" | "server");
                        setConsent(false);
                      }}
                    >
                      <option value="gemini">Gemini AI (accurate, online)</option>
                      <option value="device">Whisper on-device (private)</option>
                      <option value="server" disabled={!available}>
                        Private server{!available ? " (unavailable)" : ""}
                      </option>
                    </select>
                  </label>
                )}
                {mode !== "server" ? (
                  <div className={ui.genRow}>
                    <label>
                      Spoken language
                      <select
                        value={language}
                        disabled={busy}
                        onChange={(event) => setLanguage(event.target.value)}
                      >
                        <option value="auto">Detect language</option>
                        {SPOKEN_LANGUAGES.map((item) => (
                          <option value={item.code} key={item.code}>
                            {item.name}
                          </option>
                        ))}
                        <option value="hi-Latn">Hinglish (Hindi in English letters)</option>
                      </select>
                    </label>
                    <label>
                      Quality
                      <select
                        value={chosenQuality}
                        disabled={busy}
                        onChange={(event) =>
                          setQuality(event.target.value as TranscriptionQuality)
                        }
                      >
                        <option value="fast">Fast</option>
                        <option
                          value="accurate"
                          disabled={!!access && !access.accurate}
                        >
                          Accurate
                          {access && !access.accurate ? " · Premium" : ""}
                        </option>
                      </select>
                    </label>
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={busy || !!blockedReason}
                      onClick={() =>
                        onGenerate({
                          mode,
                          language,
                          quality: chosenQuality,
                          token,
                          consent,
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
                ) : null}
                {mode !== "server" && (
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
                )}
                {mode === "server" ? (
                  <>
                    <p className={ui.microcopy}>
                      English only · up to 60 seconds.
                    </p>
                    <label>
                      Private processing access token
                      <input
                        type="password"
                        autoComplete="off"
                        maxLength={256}
                        value={token}
                        disabled={busy}
                        onChange={(event) => setToken(event.target.value)}
                      />
                    </label>
                    <label className={styles.inline}>
                      <input
                        type="checkbox"
                        checked={consent}
                        disabled={busy}
                        onChange={(event) => setConsent(event.target.checked)}
                      />
                      Allow audio upload for transcription.
                    </label>
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={busy || !!blockedReason}
                      onClick={() =>
                        onGenerate({
                          mode,
                          language: "en",
                          quality: chosenQuality,
                          token,
                          consent,
                          names,
                        })
                      }
                    >
                      <Icon name="spark" size={16} />
                      {hasCaptions
                        ? "Regenerate Captions"
                        : "Generate Captions"}
                    </button>
                  </>
                ) : null}
              </div>
              {blockedReason && (
                <p className={ui.microcopy} role="status">
                  {blockedReason}
                </p>
              )}
              {!hasCaptions && mode === "device" && !blockedReason && (
                <p className={ui.firstRunNote}>
                  First use downloads the speech model. Your video stays on this
                  device.
                </p>
              )}
              {mode === "gemini" && !blockedReason && (
                <p className={ui.firstRunNote}>
                  Only the audio is sent to Google Gemini for accurate captions.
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
