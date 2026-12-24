"use client";
import { ToolDisclosure } from "./inspector-ui";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DownloadButton } from "@/components/tools/download-button";
import { editorExportErrors, exportEditor, formatEditorTime, type EditorDocument } from "@/lib/subtitle-editor";
import { SUBTITLE_LANGUAGES } from "../local-asr/translation-core";
import { translateCaptionDocument, CaptionTranslationPausedError, type CaptionTranslationEngine, type PartialCaptionTranslation } from "./caption-translate";
import css from "./publishing-tools.module.css";

type JobResult = { key: string; value: EditorDocument };

export function TranslationTools({ document, durationMs: _durationMs, busy, onStart, onBusyChange, onApply, initialOriginal, initialTranslated, initialTarget, completeDialogue = false }: {
  document: EditorDocument; durationMs: number; busy: boolean; completeDialogue?: boolean;
  onStart?: () => void; onBusyChange?: (value: boolean) => void;
  onApply?: (next: EditorDocument) => void;
  // Set when Generate captions already auto-translated: translated captions
  // are on the video, original kept for Back to original captions.
  initialOriginal?: EditorDocument; initialTranslated?: EditorDocument; initialTarget?: string;
}) {
  const id = useId();
  const [source, setSource] = useState("auto"), [target, setTarget] = useState(initialTarget ?? "ur");
  const [engine, setEngine] = useState<CaptionTranslationEngine>("gemini");
  // Gemini paused (quota/timeout/script): completed batches are kept and
  // the user is asked first — never switch engines automatically.
  const [pendingSwitch, setPendingSwitch] = useState<{ partial: PartialCaptionTranslation; message: string } | null>(null);
  const [job, setJob] = useState<AbortController | null>(null);
  const [percent, setPercent] = useState(0); const [stage, setStage] = useState("");
  const [result, setResult] = useState<JobResult | null>(initialTranslated ? { key: "generated", value: initialTranslated } : null), [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // Original cues snapshot taken on Apply, so the user can go back exactly
  // and re-apply the kept translated copy afterwards.
  const [original, setOriginal] = useState<EditorDocument | null>(initialOriginal ?? null);
  const [applied, setApplied] = useState(!!initialTranslated);
  const active = useRef<AbortController | null>(null);
  const signature = useMemo(() => JSON.stringify([document.filename, document.cues.map(c => [c.id, c.start, c.end, c.text, c.startDraft, c.endDraft]), source, target]), [document, source, target]);
  const current = result && (result.key === signature || applied) ? result.value : null;
  const canStart = !!document.cues.length && !editorExportErrors(document, "srt").length && source !== target;
  useEffect(() => () => { active.current?.abort(); }, []);
  const lastSignature = useRef(signature);
  useEffect(() => {
    if (lastSignature.current === signature) return;
    lastSignature.current = signature;
    if (active.current) {
      active.current.abort();
      setNotice("Translation stopped because the captions or languages changed. Translate again when ready.");
    }
  }, [signature]);
  useEffect(() => { setPendingSwitch(null); }, [signature]);

  async function start(engineOverride?: CaptionTranslationEngine, resume?: PartialCaptionTranslation) {
    if (!canStart || busy || active.current) return;
    const chosenEngine = engineOverride ?? engine;
    if (engineOverride) setEngine(engineOverride);
    const controller = new AbortController();
    onBusyChange?.(true);
    active.current = controller; setJob(controller);
    setPercent(resume?.percent ?? 0); setStage(""); setNotice(""); setError("");
    try {
      onStart?.();
      const output = await translateCaptionDocument(document, source, target, controller.signal, (p, label) => { setPercent(p); if (label) setStage(label); }, chosenEngine, resume, [], completeDialogue);
      setPendingSwitch(null);
      setResult({ key: signature, value: output });
      setNotice("Translation ready. Review the wording, then download or apply it to the editor.");
    } catch (failure) {
      if (controller.signal.aborted) return;
      if (failure instanceof CaptionTranslationPausedError) {
        // Pause and ask first: keep completed batches + progress, offer
        // Switch to on-device / Retry Gemini / Keep original captions.
        setPendingSwitch({ partial: failure.partial, message: failure.message });
        setPercent(failure.partial.percent);
        setStage("");
        return;
      }
      setError(failure instanceof Error ? failure.message : "Translation could not finish.");
      // A failed on-device switch keeps the paused prompt (and the
      // completed Gemini batches) so the user can retry or keep original.
      if (resume) setPendingSwitch({ partial: resume, message: "On-device translation did not finish." });
    } finally {
      if (active.current === controller) { active.current = null; setJob(null); onBusyChange?.(false); }
    }
  }

  return <ToolDisclosure className={css.panel} summary={<><strong>Caption translation</strong><small>Same timings, new language</small></>}>
    <div className={css.body}>
      <p>{engine === "gemini"
        ? "Translated with Gemini AI — accurate, no model download. Caption text is sent to Google; your video stays on this device."
        : "Translated on this device (private, no quota). First use downloads the translation model; quality is lower than Gemini."}</p>
      <div className={css.fields}>
        <label>From<select value={source} onChange={e => { setSource(e.target.value); setError(""); setNotice(""); }} disabled={busy || !!job}>
          <option value="auto">Auto-detect language</option>
          {SUBTITLE_LANGUAGES.map(l => <option value={l.code} key={l.code}>{l.name}</option>)}
        </select></label>
        <label>To<select value={target} onChange={e => { setTarget(e.target.value); setError(""); setNotice(""); }} disabled={busy || !!job}>
          {SUBTITLE_LANGUAGES.map(l => <option value={l.code} key={l.code}>{l.name}</option>)}
        </select></label>
        <label>Translation engine<select value={engine} onChange={e => { setEngine(e.target.value as CaptionTranslationEngine); setError(""); setNotice(""); }} disabled={busy || !!job}>
          <option value="gemini">Gemini AI (accurate)</option>
          <option value="device">On-device (private, no quota)</option>
        </select></label>
      </div>
      <div className={css.actions}>
        <button type="button" className="button button-primary" disabled={!canStart || busy || !!job} onClick={() => void start()}>
          {job ? `Translating… ${Math.min(100, Math.max(0, percent))}%` : "Translate captions"}
        </button>
        {job && <button type="button" className="button button-secondary" onClick={() => { job.abort(); setNotice("Translation stopped."); }}>Cancel translation</button>}
      </div>
      {!document.cues.length ? <p>Generate or import captions first.</p> : source === target ? <p>Choose a different target language.</p> : !canStart ? <p>Fix empty or invalid captions before translating.</p> : null}
      {!!job && <div className={css.status} role="status">
        <span>{stage || `Translating captions… ${Math.min(100, Math.max(0, percent))}%`}</span>
        <progress aria-label="Translation progress" max={100} value={Math.min(100, Math.max(0, percent))} />
      </div>}
      {error && <p className={css.error} role="alert">{error}</p>}
      {pendingSwitch && !job && <div role="status">
        <p>Gemini stopped at {pendingSwitch.partial.percent}%. Switch to on-device translation to finish?</p>
        <p>{pendingSwitch.message} Completed captions are kept — whichever you choose, only the remaining captions are translated.</p>
        <div className={css.actions}>
          <button type="button" className="button button-primary" disabled={!canStart || busy} onClick={() => void start("device", pendingSwitch.partial)}>
            Switch to on-device
          </button>
          <button type="button" className="button button-secondary" disabled={!canStart || busy} onClick={() => void start("gemini", pendingSwitch.partial)}>
            Retry Gemini
          </button>
          <button type="button" className="button button-secondary" disabled={busy} onClick={() => { setPendingSwitch(null); setError(""); setNotice("Original captions kept — nothing was switched."); }}>
            Keep original captions
          </button>
        </div>
      </div>}
      {notice && !job && <p role="status">{notice}</p>}
      {result && !current && !applied && <p>The caption text, timing or languages changed. Translate again for a matching download.</p>}
      {current && <>
        <div className={css.readyActions} role="group" aria-label="Translated captions ready">
          <strong>{applied ? "Translated captions are on the video." : "Translation ready."}</strong>
          <div className={css.actions}>
            {onApply && !applied && <button type="button" className="button button-primary" disabled={busy || !!job || !!editorExportErrors(current, "srt").length}
              onClick={() => { setOriginal(document); onApply(current); setApplied(true); setNotice("Translated captions applied to the video. Timings are unchanged."); }}>
              Apply translated captions to video
            </button>}
            {(["srt", "vtt"] as const).map(format => <DownloadButton key={format} filename={current.filename.replace(/\.(srt|vtt|txt)$/i, "") + `.${format}`} label={`Download ${format.toUpperCase()}`} disabled={busy || !!job || !!editorExportErrors(current, format).length} content={() => exportEditor(current, format)} mimeType={format === "vtt" ? "text/vtt;charset=utf-8" : "application/x-subrip;charset=utf-8"} onDownloaded={() => setNotice(`Translated ${format.toUpperCase()} downloaded.`)} onError={setError} variant="secondary" />)}
            {onApply && applied && original && <button type="button" className="button button-secondary" disabled={busy || !!job}
              onClick={() => { onApply(original); setApplied(false); setNotice("Original captions restored. The translated copy is kept here to re-apply or download."); }}>
              Back to original captions
            </button>}
          </div>
        </div>
        <fieldset className={css.results} disabled={busy || !!job}>
          <legend id={id}>Review translated captions</legend>
          <p>Check the translation before downloading or applying.</p>
          <ol>{current.cues.map((cue, index) => <li key={cue.id}>
            <label><small>Caption {index + 1} · {cue.start === null ? "Invalid time" : formatEditorTime(cue.start, "vtt")}</small>
              <textarea dir="auto" rows={2} value={cue.text} maxLength={4000} onChange={e => {
                const text = e.target.value;
                const next = { ...current, cues: current.cues.map((c, i) => i === index ? { ...c, text } : c) };
                setResult({ key: result?.key ?? signature, value: next });
                // Already on the video: keep the preview/export in sync
                // with the reviewed text instead of silently diverging.
                if (applied && onApply) onApply(next);
              }} />
            </label>
          </li>)}</ol>
        </fieldset>
      </>}
    </div>
  </ToolDisclosure>;
}
