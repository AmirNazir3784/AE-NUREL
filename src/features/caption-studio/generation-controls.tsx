"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { SPOKEN_LANGUAGES, type TranscriptionQuality } from "../local-asr/subtitle-capabilities";
import type { AsrProgress } from "../local-asr/asr-core";
import { captionGenerationDisplay } from "./generation-progress";
import type { CaptionAccess } from "../membership/caption-policy";
import ui from "./workbench.module.css";
import styles from "./studio.module.css";

export type StudioGenerationSettings = { mode: "device" | "server"; language: string; quality: TranscriptionQuality; token: string; consent: boolean };
type Props = {
  available: boolean; busy: boolean; transcribing: boolean; duration: number; hasAudio: boolean;
  stage: string; progress: AsrProgress | null; access?: CaptionAccess; freeFeatures?: boolean;
  hasCaptions?: boolean; accountNotice?: ReactNode;
  onGenerate: (settings: StudioGenerationSettings) => void; onCancel: () => void;
};
export function GenerationControls({ available, busy, transcribing, duration, hasAudio, stage, progress, access, freeFeatures, hasCaptions, accountNotice, onGenerate, onCancel }: Props) {
  const [mode, setMode] = useState<"device" | "server">("device");
  const [language, setLanguage] = useState("auto");
  const [quality, setQuality] = useState<TranscriptionQuality>("fast");
  const [token, setToken] = useState("");
  const [consent, setConsent] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsID = useId();
  const settingsButton = useRef<HTMLButtonElement>(null);
  const chosenQuality = access && !access.accurate ? "fast" : quality;
  const indicator = captionGenerationDisplay(progress);
  const percent = mode !== "device" ? null : indicator.phase === 0 ? indicator.preparationValue : indicator.kind === "sections" ? indicator.value : null;
  const blockedReason = !hasAudio ? "This video has no audio. You can import an SRT or VTT, or add captions by hand." :
    access && duration > access.maxSeconds ? `Your plan supports videos up to ${access.maxSeconds} seconds. Choose a shorter clip.` :
    mode === "server" && !available ? "Private processing is unavailable. Choose on-device in Settings." :
    mode === "server" && duration > 60 ? "Use on-device processing for videos over 60 seconds." :
    mode === "server" && (!consent || token.length < 32) ? "Add your private-server token and allow audio upload in Settings." : "";
  return <div className={ui.generationDock} onKeyDown={event => {
    if (event.key === "Escape" && settingsOpen) {
      event.stopPropagation(); setSettingsOpen(false); settingsButton.current?.focus();
    }
  }}>
    {transcribing ? <div className={ui.generationProgress}>
      <span className={ui.toolIcon}><Icon name="spark" size={16} /></span>
      <div><strong role="status">{mode === "device" ? indicator.title : stage || "Preparing your captions…"}</strong>
        <progress aria-label="Caption generation progress" max={100} value={percent ?? undefined} />
      </div>
      {percent !== null && <output>{percent}%</output>}
      <button type="button" className={ui.quietButton} onClick={onCancel}>Cancel</button>
    </div> : <div className={ui.generationLine}>
      <button type="button" className={hasCaptions ? "button button-secondary" : "button button-primary"}
        disabled={busy || !!blockedReason} onClick={() => {
          setSettingsOpen(false); onGenerate({ mode, language: mode === "server" ? "en" : language, quality: chosenQuality, token, consent });
        }}><Icon name="spark" size={16} />{hasCaptions ? "Regenerate captions" : "Generate captions"}</button>
      <button ref={settingsButton} className={ui.quietButton} type="button" aria-label="Generation settings"
        aria-controls={settingsID} aria-expanded={settingsOpen} disabled={busy} title="Generation settings" onClick={() => setSettingsOpen(open => !open)}><Icon name="wrench" size={16} /><span>Settings</span></button>
      <span className={ui.generationMeta}>{mode === "device" ? `On-device${freeFeatures ? " · No account" : ""}` : "Private server"}</span>
    </div>}
    {!transcribing && blockedReason && <p className={ui.microcopy} role="status">{blockedReason}</p>}
    {!transcribing && !hasCaptions && mode === "device" && !settingsOpen && !blockedReason && <p className={ui.firstRunNote}>First use downloads the speech model.</p>}
    <div id={settingsID} className={ui.generationSettings} hidden={!settingsOpen || transcribing}>
      <div className={ui.toolHeading}><h3>Generation settings</h3></div>
      <div className={ui.toolFields}>
        <label>Processing<select value={mode} disabled={busy} onChange={event => { setMode(event.target.value as "device" | "server"); setConsent(false); }}><option value="device">On-device transcription</option><option value="server" disabled={!available}>Private server{!available ? " (unavailable)" : ""}</option></select></label>
        {mode === "device" ? <>
          <div className={ui.fieldPair}><label>Spoken language<select value={language} disabled={busy} onChange={event => setLanguage(event.target.value)}>
            <option value="auto">Auto-detect</option>{SPOKEN_LANGUAGES.map(item => <option value={item.code} key={item.code}>{item.name}</option>)}
          </select></label><label>Quality<select value={chosenQuality} disabled={busy} onChange={event => setQuality(event.target.value as TranscriptionQuality)}>
            <option value="fast">Fast</option><option value="accurate" disabled={!!access && !access.accurate}>Accurate{access && !access.accurate ? " · Premium" : ""}</option>
          </select></label></div>
          <p className={ui.microcopy}>Your video stays on this device. The speech model downloads on first use.</p>
        </> : <>
          <p className={ui.microcopy}>English only · up to 60 seconds.</p>
          <label>Private processing access token<input type="password" autoComplete="off" maxLength={256} value={token} disabled={busy} onChange={event => setToken(event.target.value)} /></label>
          <label className={styles.inline}><input type="checkbox" checked={consent} disabled={busy} onChange={event => setConsent(event.target.checked)} />Allow audio upload for transcription.</label>
        </>}
        <button type="button" className="button button-secondary" onClick={() => { setSettingsOpen(false); settingsButton.current?.focus(); }}>Done</button>
      </div>
    </div>
    {accountNotice && !transcribing && <div className={ui.accountInfo}>{accountNotice}</div>}
  </div>;
}
