"use client";
import { ToolDisclosure } from "./inspector-ui";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DownloadButton } from "@/components/tools/download-button";
import { editorExportErrors, exportEditor, formatEditorTime, type EditorDocument } from "@/lib/subtitle-editor";
import { SUBTITLE_LANGUAGES } from "../local-asr/translation-core";
import { translateCaptionDocument, CaptionTranslationPausedError, type CaptionTranslationEngine, type PartialCaptionTranslation } from "./caption-translate";
import css from "./publishing-tools.module.css";

type JobResult = { key: string; value: EditorDocument; target: string; applied: boolean };

function documentSignature(document: EditorDocument) {
  return JSON.stringify([document.filename, document.cues.map(c => [c.id, c.start, c.end, c.text, c.startDraft, c.endDraft])]);
}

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
  // Translation paused (quota/timeout/script): completed batches are kept
  // and the user is asked first — never switch engines automatically.
  // `engine` records which engine actually paused, so the prompt does
  // not blame Gemini for an on-device script pause (or vice versa).
  const [pendingSwitch, setPendingSwitch] = useState<{ partial: PartialCaptionTranslation; message: string; engine: CaptionTranslationEngine } | null>(null);
  const [job, setJob] = useState<AbortController | null>(null);
  const [percent, setPercent] = useState(0); const [stage, setStage] = useState("");
  const [result, setResult] = useState<JobResult | null>(initialTranslated ? { key: "generated", value: initialTranslated, target: initialTarget ?? "ur", applied: true } : null), [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // Original cues snapshot taken on Apply, so the user can go back exactly
  // and re-apply the kept translated copy afterwards. `onVideoTarget` is
  // the language of the translation currently on the video (which may be
  // an earlier result than the one being reviewed after a chained
  // translation), so Back stays available until it is used or the
  // captions change outside this panel.
  const [original, setOriginal] = useState<EditorDocument | null>(initialOriginal ?? null);
  const [onVideoTarget, setOnVideoTarget] = useState<string | null>(initialTranslated ? (initialTarget ?? "ur") : null);
  const active = useRef<AbortController | null>(null);
  // Set just before this panel itself changes the document (Apply, Back,
  // review edit sync, adopting a generated translation) so the
  // external-change guard below does not mistake our own echo for an
  // outside edit. Cleared after the render it belongs to.
  const echo = useRef(false);
  const docSignature = useMemo(() => documentSignature(document), [document]);
  const signature = useMemo(() => JSON.stringify([docSignature, source, target]), [docSignature, source, target]);
  const applied = !!result?.applied;
  // A result is current only for the exact captions/languages it was made
  // from, or — once applied — while it is still the translation on the
  // video and To still names its language. Changing To must not keep
  // offering the old language's download under the new selection.
  const current = result && (result.key === signature || (applied && result.target === target)) ? result.value : null;
  const hinglishSourceBad = target === "hi-Latn" && source !== "auto" && source !== "hi" && source !== "hi-Latn";
  const deviceHinglishBad = engine === "device" && (target === "hi-Latn" || source === "hi-Latn");
  // Startability is per engine: the ask-first prompt must still offer
  // Retry Gemini when the engine select happens to sit on On-device
  // (which cannot do Hinglish), and vice versa.
  const canStartFor = (candidate: CaptionTranslationEngine) =>
    !!document.cues.length && !editorExportErrors(document, "srt").length && source !== target &&
    !hinglishSourceBad && !(candidate === "device" && (target === "hi-Latn" || source === "hi-Latn"));
  const canStart = canStartFor(engine);
  const shownPercent = Math.min(100, Math.max(0, Math.round(percent)));
  useEffect(() => () => { active.current?.abort(); }, []);
  // Adopt a generated translation that arrives after mount (and drop the
  // panel state when the parent clears it for new/imported captions),
  // instead of depending on the parent remounting this panel by key —
  // a remount also throws away the user's engine/source choices.
  const lastInitial = useRef<{ doc?: EditorDocument; target?: string }>({ doc: initialTranslated, target: initialTarget });
  useEffect(() => {
    if (lastInitial.current.doc === initialTranslated && lastInitial.current.target === initialTarget) return;
    const hadInitial = !!lastInitial.current.doc;
    lastInitial.current = { doc: initialTranslated, target: initialTarget };
    if (initialTranslated) {
      echo.current = true;
      setTarget(initialTarget ?? "ur");
      setResult({ key: "generated", value: initialTranslated, target: initialTarget ?? "ur", applied: true });
      setOriginal(initialOriginal ?? null);
      setOnVideoTarget(initialTarget ?? "ur");
      setPendingSwitch(null); setError(""); setNotice("");
    } else if (hadInitial) {
      setResult(null); setOriginal(null); setOnVideoTarget(null); setPendingSwitch(null);
    }
  }, [initialTranslated, initialOriginal, initialTarget]);
  // Captions changed outside this panel (transcript edit, timing shift,
  // cuts, import, regenerate) while a translation is on the video: the
  // kept result/original no longer match what is on screen, and Back or
  // Download would silently overwrite/ignore those edits. Clear them.
  const lastDocSignature = useRef(docSignature);
  useEffect(() => {
    if (lastDocSignature.current === docSignature) return;
    lastDocSignature.current = docSignature;
    if (echo.current) { echo.current = false; return; }
    if (onVideoTarget) {
      setResult(null); setOriginal(null); setOnVideoTarget(null);
      setNotice("Captions changed outside the Translate panel, so the previous translation and Back to original were cleared to avoid overwriting your edits. Translate again when ready.");
    }
  }, [docSignature, onVideoTarget]);
  const lastSignature = useRef(signature);
  useEffect(() => {
    if (lastSignature.current === signature) return;
    lastSignature.current = signature;
    if (active.current) {
      active.current.abort();
      setNotice(previous => previous
        ? `${previous} Translation stopped because the captions or languages changed.`
        : "Translation stopped because the captions or languages changed. Translate again when ready.");
    }
    // A paused partial belongs to the exact captions/languages it was
    // made from; any change discards it instead of resuming stale cues.
    setPendingSwitch(null);
  }, [signature]);
  // An echo that produced no document change (applying identical text)
  // expires with its render instead of swallowing the next outside edit.
  useEffect(() => {
    if (echo.current && lastDocSignature.current === docSignature) echo.current = false;
  });

  async function start(engineOverride?: CaptionTranslationEngine, resume?: PartialCaptionTranslation) {
    const chosenEngine = engineOverride ?? engine;
    if (!canStartFor(chosenEngine) || busy || active.current) return;
    if (engineOverride) setEngine(engineOverride);
    const startSignature = signature, startTarget = target;
    const controller = new AbortController();
    onBusyChange?.(true);
    active.current = controller; setJob(controller);
    setPercent(resume?.percent ?? 0); setStage(""); setNotice(""); setError("");
    try {
      onStart?.();
      const output = await translateCaptionDocument(document, source, target, controller.signal, (p, label) => { setPercent(p); if (label) setStage(label); }, chosenEngine, resume, [], completeDialogue);
      setPendingSwitch(null);
      // The new result is NOT on the video yet, even if an earlier
      // translation is: Apply must be offered for it, and the earlier
      // original/Back snapshot stays until this one is applied.
      setResult({ key: startSignature, value: output, target: startTarget, applied: false });
      setNotice("Translation ready. Review the wording, then download or apply it to the editor.");
    } catch (failure) {
      if (controller.signal.aborted) return;
      if (failure instanceof CaptionTranslationPausedError) {
        // Pause and ask first: keep completed batches + progress, offer
        // Switch engine / Retry / Keep original captions.
        setPendingSwitch({ partial: failure.partial, message: failure.message, engine: chosenEngine });
        setPercent(failure.partial.percent);
        setStage("");
        return;
      }
      const message = failure instanceof Error ? failure.message : "Translation could not finish.";
      setError(message);
      // A failed resume keeps the paused prompt (and the completed
      // batches) so the user can try the other engine or keep original,
      // with the real failure reason instead of a generic one.
      if (resume) setPendingSwitch({ partial: resume, message, engine: chosenEngine });
    } finally {
      if (active.current === controller) { active.current = null; setJob(null); onBusyChange?.(false); }
    }
  }

  const backButton = onApply && onVideoTarget && original ? <button type="button" className="button button-secondary" disabled={busy || !!job}
    onClick={() => {
      echo.current = true;
      onApply(original);
      setOnVideoTarget(null);
      setResult(previous => previous ? { ...previous, applied: false } : previous);
      setNotice("Original captions restored. The translated copy is kept here to re-apply or download.");
    }}>
    Back to original captions
  </button> : null;
  const deviceCannotHinglish = target === "hi-Latn" || source === "hi-Latn";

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
      {target === "hi-Latn" && <p>Hinglish is Hindi dialogue in Roman letters, made from Hindi captions with the Gemini engine.</p>}
      <div className={css.actions}>
        <button type="button" className="button button-primary" disabled={!canStart || busy || !!job} onClick={() => void start(engine, pendingSwitch?.partial)}>
          {job ? `Translating… ${shownPercent}%` : pendingSwitch ? "Finish translation" : "Translate captions"}
        </button>
        {job && <button type="button" className="button button-secondary" onClick={() => { job.abort(); setNotice("Translation stopped."); }}>Cancel translation</button>}
      </div>
      {!document.cues.length ? <p>Generate or import captions first.</p>
        : source === target ? <p>Choose a different target language.</p>
        : hinglishSourceBad ? <p>Hinglish is made from Hindi captions — choose Hindi (or Auto-detect) in From.</p>
        : deviceHinglishBad ? <p>Hinglish needs the Gemini engine — on-device models cannot write or read Roman Hindi. Switch the engine to Gemini.</p>
        : !canStart ? <p>Fix empty or invalid captions before translating.</p> : null}
      {!!job && <div className={css.status} role="status">
        <span>{stage || `Translating captions… ${shownPercent}%`}</span>
        <progress aria-label="Translation progress" max={100} value={shownPercent} />
      </div>}
      {error && <p className={css.error} role="alert">{error}</p>}
      {pendingSwitch && !job && <div role="status">
        <p>{pendingSwitch.engine === "gemini" ? "Gemini" : "On-device translation"} stopped at {pendingSwitch.partial.percent}%. {pendingSwitch.engine === "gemini" ? "Switch to on-device translation to finish?" : "Try Gemini to finish?"}</p>
        <p>{pendingSwitch.message} Completed captions are kept — whichever you choose, only the remaining captions are translated.</p>
        {deviceCannotHinglish && <p>On-device translation cannot do Hinglish, so only Retry Gemini is available here.</p>}
        <div className={css.actions}>
          {pendingSwitch.engine === "gemini" ? <>
            {!deviceCannotHinglish && <button type="button" className="button button-primary" disabled={!canStartFor("device") || busy} onClick={() => void start("device", pendingSwitch.partial)}>
              Switch to on-device
            </button>}
            <button type="button" className={deviceCannotHinglish ? "button button-primary" : "button button-secondary"} disabled={!canStartFor("gemini") || busy} onClick={() => void start("gemini", pendingSwitch.partial)}>
              Retry Gemini
            </button>
          </> : <>
            <button type="button" className="button button-primary" disabled={!canStartFor("gemini") || busy} onClick={() => void start("gemini", pendingSwitch.partial)}>
              Try Gemini
            </button>
            {!deviceCannotHinglish && <button type="button" className="button button-secondary" disabled={!canStartFor("device") || busy} onClick={() => void start("device", pendingSwitch.partial)}>
              Retry on-device
            </button>}
          </>}
          <button type="button" className="button button-secondary" disabled={busy} onClick={() => { setPendingSwitch(null); setError(""); setNotice("Current captions kept — nothing was switched."); }}>
            Keep original captions
          </button>
        </div>
      </div>}
      {notice && !job && <p role="status">{notice}</p>}
      {result && !current && <p>{applied && result.target !== target
        ? `The translation on the video is in ${SUBTITLE_LANGUAGES.find(l => l.code === result.target)?.name ?? result.target}. Change To back to that language to download it, or translate again for the new language.`
        : "The caption text, timing or languages changed. Translate again for a matching download."}</p>}
      {!current && backButton && <div className={css.actions}>{backButton}</div>}
      {current && result && <>
        <div className={css.readyActions} role="group" aria-label="Translated captions ready">
          <strong>{applied ? "Translated captions are on the video." : "Translation ready."}</strong>
          <div className={css.actions}>
            {onApply && !applied && <button type="button" className="button button-primary" disabled={busy || !!job || !!editorExportErrors(current, "srt").length}
              onClick={() => {
                setOriginal(document);
                echo.current = true;
                onApply(current);
                setOnVideoTarget(result.target);
                setResult({ ...result, applied: true });
                setNotice("Translated captions applied to the video. Timings are unchanged.");
              }}>
              Apply translated captions to video
            </button>}
            {(["srt", "vtt"] as const).map(format => <DownloadButton key={format} filename={current.filename.replace(/\.(srt|vtt|txt)$/i, "") + `.${format}`} label={`Download ${format.toUpperCase()}`} disabled={busy || !!job || !!editorExportErrors(current, format).length} content={() => exportEditor(current, format)} mimeType={format === "vtt" ? "text/vtt;charset=utf-8" : "application/x-subrip;charset=utf-8"} onDownloaded={() => setNotice(`Translated ${format.toUpperCase()} downloaded.`)} onError={setError} variant="secondary" />)}
            {backButton}
          </div>
        </div>
        <fieldset className={css.results} disabled={busy || !!job}>
          <legend id={id}>Review translated captions</legend>
          <p>Check the translation before downloading or applying.</p>
          <ol>{current.cues.map((cue, index) => <li key={cue.id}>
            <label><small>Caption {index + 1} · {cue.start === null ? "Invalid time" : formatEditorTime(cue.start, "vtt")}</small>
              <textarea dir="auto" rows={2} value={cue.text} maxLength={8000} onChange={e => {
                const text = e.target.value;
                const next = { ...current, cues: current.cues.map((c, i) => i === index ? { ...c, text } : c) };
                setResult({ ...result, value: next });
                // Already on the video: keep the preview/export in sync
                // with the reviewed text instead of silently diverging —
                // but never push an empty/invalid cue onto the video;
                // the last valid version stays until the text is fixed.
                if (applied && onApply) {
                  if (editorExportErrors(next, "srt").length) {
                    setNotice("That caption is empty or invalid, so the video still shows the last valid version. Fix the text to sync it.");
                  } else {
                    echo.current = true;
                    onApply(next);
                  }
                }
              }} />
            </label>
          </li>)}</ol>
        </fieldset>
      </>}
    </div>
  </ToolDisclosure>;
}
