"use client";
import { ToolDisclosure } from "./inspector-ui";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DownloadButton } from "@/components/tools/download-button";
import { editorExportErrors, exportEditor, formatEditorTime, type EditorDocument } from "@/lib/subtitle-editor";
import { SUBTITLE_LANGUAGES } from "../local-asr/translation-core";
import { translateCaptionDocument, CaptionTranslationError, type CaptionTranslationEngine } from "./caption-translate";
import css from "./publishing-tools.module.css";

type JobResult = { key: string; value: EditorDocument };

export function TranslationTools({ document, durationMs: _durationMs, busy, onStart, onBusyChange, onApply, initialOriginal, initialTranslated, initialTarget }: {
  document: EditorDocument; durationMs: number; busy: boolean;
  onStart?: () => void; onBusyChange?: (value: boolean) => void;
  onApply?: (next: EditorDocument) => void;
  // Set when Generate captions already auto-translated: translated captions
  // are on the video, original kept for Back to original captions.
  initialOriginal?: EditorDocument; initialTranslated?: EditorDocument; initialTarget?: string;
}) {
  const id = useId();
  const [source, setSource] = useState("auto"), [target, setTarget] = useState(initialTarget ?? "ur");
  const [engine, setEngine] = useState<CaptionTranslationEngine>("gemini");
  const [quotaHit, setQuotaHit] = useState(false);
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
  useEffect(() => () => { active.current?.abort(); }, [signature]);

  async function start(engineOverride?: CaptionTranslationEngine) {
    if (!canStart || busy || active.current) return;
    const chosenEngine = engineOverride ?? engine;
    if (engineOverride) setEngine(engineOverride);
    setQuotaHit(false);
    const controller = new AbortController();
    onBusyChange?.(true);
    active.current = controller; setJob(controller); setPercent(0); setNotice(""); setError("");
    try {
      onStart?.();
      const output = await translateCaptionDocument(document, source, target, controller.signal, (p, label) => { setPercent(p); if (label) setStage(label); }, chosenEngine);
      setResult({ key: signature, value: output });
      setNotice("Translation ready. Review the wording, then download or apply it to the editor.");
    } catch (failure) {
      if (controller.signal.aborted) return;
      // Gemini quota/timeout/wrong-script: user already chose the target
      // language, so finish on-device automatically instead of failing.
      if (chosenEngine === "gemini") {
        try {
          setNotice("Gemini translation unavailable — translating on-device instead…");
          const output = await translateCaptionDocument(document, source, target, controller.signal, (p, label) => { setPercent(p); if (label) setStage(label); }, "device");
          setResult({ key: signature, value: output });
          setEngine("device");
          setNotice("Gemini was unavailable, so captions were translated on-device. Review the wording, then download or apply it to the editor.");
          return;
        } catch (deviceFailure) {
          if (controller.signal.aborted) return;
          setError(`${failure instanceof Error ? failure.message : "Translation could not finish."} On-device translation also failed: ${deviceFailure instanceof Error ? deviceFailure.message : "try again"}`);
          if (failure instanceof CaptionTranslationError && failure.code === "quota") setQuotaHit(true);
          return;
        }
      }
      setError(failure instanceof Error ? failure.message : "Translation could not finish.");
      if (failure instanceof CaptionTranslationError && failure.code === "quota") setQuotaHit(true);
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
        <label>Translation engine<select value={engine} onChange={e => { setEngine(e.target.value as CaptionTranslationEngine); setError(""); setNotice(""); setQuotaHit(false); }} disabled={busy || !!job}>
          <option value="gemini">Gemini AI (accurate)</option>
          <option value="device">On-device (private, no quota)</option>
        </select></label>
      </div>
      <div className={css.actions}>
        <button type="button" className="button button-primary" disabled={!canStart || busy || !!job} onClick={() => void start()}>
          {job ? `Translating… ${percent}%` : "Translate captions"}
        </button>
        {job && <button type="button" className="button button-secondary" onClick={() => { job.abort(); setNotice("Translation stopped."); }}>Cancel translation</button>}
      </div>
      {!document.cues.length ? <p>Generate or import captions first.</p> : source === target ? <p>Choose a different target language.</p> : !canStart ? <p>Fix empty or invalid captions before translating.</p> : null}
      {!!job && <div className={css.status} role="status">
        <span>{stage || `Translating captions… ${percent}%`}</span>
        <progress aria-label="Translation progress" max={100} value={percent} />
      </div>}
      {error && <p className={css.error} role="alert">{error}</p>}
      {quotaHit && !job && <div className={css.actions}>
        <button type="button" className="button button-primary" disabled={!canStart || busy} onClick={() => void start("device")}>
          Use on-device translation
        </button>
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
            {(["srt", "vtt"] as const).map(format => <DownloadButton key={format} filename={current.filename.replace(/\.srt$/i, "") + `.${format}`} label={`Download ${format.toUpperCase()}`} disabled={busy || !!job || !!editorExportErrors(current, format).length} content={() => exportEditor(current, format)} mimeType={format === "vtt" ? "text/vtt;charset=utf-8" : "application/x-subrip;charset=utf-8"} onDownloaded={() => setNotice(`Translated ${format.toUpperCase()} downloaded.`)} onError={setError} variant="secondary" />)}
            {onApply && applied && original && <button type="button" className="button button-secondary" disabled={busy || !!job}
              onClick={() => { onApply(original); setApplied(false); setNotice("Original captions restored. The translated copy is kept here to re-apply or download."); }}>
              Back to original captions
            </button>}
          </div>
        </div>
        <fieldset className={css.results} disabled={busy || !!job} aria-labelledby={id}>
          <legend id={id}>Review translated captions</legend>
          <p>Check the translation before downloading or applying.</p>
          <ol>{current.cues.map((cue, index) => <li key={cue.id}>
            <label><small>Caption {index + 1} · {cue.start === null ? "Invalid time" : formatEditorTime(cue.start, "vtt")}</small>
              <textarea dir="auto" rows={2} value={cue.text} maxLength={4000} onChange={e => {
                const text = e.target.value;
                setResult({ key: result?.key ?? signature, value: { ...current, cues: current.cues.map((c, i) => i === index ? { ...c, text } : c) } });
              }} />
            </label>
          </li>)}</ol>
        </fieldset>
      </>}
    </div>
  </ToolDisclosure>;
}
