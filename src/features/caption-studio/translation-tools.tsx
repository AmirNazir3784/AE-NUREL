"use client";
import { ToolDisclosure } from "./inspector-ui";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DownloadButton } from "@/components/tools/download-button";
import { editorExportErrors, exportEditor, formatEditorTime, type EditorDocument } from "@/lib/subtitle-editor";
import { applyCueTranslations, SUBTITLE_LANGUAGES } from "../local-asr/translation-core";
import css from "./publishing-tools.module.css";

type JobResult = { key: string; value: EditorDocument };
const BATCH = 50;
const BATCH_CHARS = 10000;

export function TranslationTools({ document, durationMs: _durationMs, busy, onStart, onBusyChange, onApply }: {
  document: EditorDocument; durationMs: number; busy: boolean;
  onStart?: () => void; onBusyChange?: (value: boolean) => void;
  onApply?: (next: EditorDocument) => void;
}) {
  const id = useId();
  const [source, setSource] = useState("auto"), [target, setTarget] = useState("ur");
  const [job, setJob] = useState<AbortController | null>(null);
  const [percent, setPercent] = useState(0);
  const [result, setResult] = useState<JobResult | null>(null), [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // Original cues snapshot taken on Apply, so the user can go back exactly
  // and re-apply the kept translated copy afterwards.
  const [original, setOriginal] = useState<EditorDocument | null>(null);
  const [applied, setApplied] = useState(false);
  const active = useRef<AbortController | null>(null);
  const signature = useMemo(() => JSON.stringify([document.filename, document.cues.map(c => [c.id, c.start, c.end, c.text, c.startDraft, c.endDraft]), source, target]), [document, source, target]);
  const current = result && (result.key === signature || applied) ? result.value : null;
  const canStart = !!document.cues.length && !editorExportErrors(document, "srt").length && source !== target;
  useEffect(() => () => { active.current?.abort(); }, []);
  useEffect(() => () => { active.current?.abort(); }, [signature]);

  async function start() {
    if (!canStart || busy || active.current) return;
    const controller = new AbortController();
    onBusyChange?.(true);
    active.current = controller; setJob(controller); setPercent(0); setNotice(""); setError("");
    const cues = document.cues;
    const translated: { id: string; text: string }[] = new Array(cues.length);
    let done = 0;
    try {
      onStart?.();
      // Smaller char-capped batches (like Subtitle Translator): long caption
      // sets from long videos stay fast and never truncate one huge call.
      const batches: number[][] = [];
      let batch: number[] = []; let chars = 0;
      cues.forEach((cue, index) => {
        if (batch.length && (batch.length >= BATCH || chars + cue.text.length > BATCH_CHARS)) { batches.push(batch); batch = []; chars = 0; }
        batch.push(index); chars += cue.text.length;
      });
      if (batch.length) batches.push(batch);
      const wait = (ms: number) => new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, ms);
        controller.signal.addEventListener("abort", () => { clearTimeout(timer); reject(controller.signal.reason); }, { once: true });
      });
      const translateBatch = async (indexes: number[], attempt = 0): Promise<void> => {
        controller.signal.throwIfAborted();
        let response: Response;
        try {
          response = await fetch("/api/subtitle-translate", {
            method: "POST",
            headers: { "content-type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              source, target, totalCues: cues.length,
              cues: indexes.map(index => ({ index, text: cues[index].text })),
              contextBefore: cues.slice(Math.max(0, indexes[0] - 5), indexes[0]).map(c => c.text),
              contextAfter: cues.slice(indexes[indexes.length - 1] + 1, indexes[indexes.length - 1] + 6).map(c => c.text),
            }),
          });
        } catch (failure) {
          if (controller.signal.aborted) throw failure;
          if (attempt < 2) { await wait(2000 * (attempt + 1)); return translateBatch(indexes, attempt + 1); }
          throw new Error("Could not reach the translation service. Press RETRY.");
        }
        const data = await response.json().catch(() => null) as { translations?: Array<{ index: number; text: string }>; error?: string; code?: string } | null;
        if (!response.ok || !data?.translations || data.translations.length !== indexes.length) {
          // Real setup/quota errors surface immediately; transient failures
          // retry with backoff, then split the batch so one bad batch never
          // kills a long caption set or loses completed batches.
          if (data?.code === "key" || data?.code === "key_missing" || data?.code === "quota") throw new Error(data.error);
          if (response.status === 413 && indexes.length > 5) {
            const mid = Math.ceil(indexes.length / 2);
            await translateBatch(indexes.slice(0, mid)); await translateBatch(indexes.slice(mid)); return;
          }
          if (attempt < 2) { await wait(3000 * (attempt + 1) + Math.random() * 1000); return translateBatch(indexes, attempt + 1); }
          if (indexes.length > 10) {
            const mid = Math.ceil(indexes.length / 2);
            await translateBatch(indexes.slice(0, mid)); await translateBatch(indexes.slice(mid)); return;
          }
          throw new Error(data?.error || "Translation failed. Please try again.");
        }
        for (const item of data.translations) {
          if (!indexes.includes(item.index) || typeof item.text !== "string" || !item.text.trim())
            throw new Error("Translation returned an invalid cue. Please try again.");
          translated[item.index] = { id: cues[item.index].id, text: item.text };
        }
        done += indexes.length;
        setPercent(Math.round(done / cues.length * 100));
      };
      let next = 0;
      const worker = async () => {
        while (next < batches.length) await translateBatch(batches[next++]);
      };
      await Promise.all([worker(), worker(), worker()]);
      controller.signal.throwIfAborted();
      const output = applyCueTranslations(document, translated, target);
      setResult({ key: signature, value: output });
      setNotice("Translation ready. Review the wording, then download or apply it to the editor.");
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Translation could not finish.");
    } finally {
      if (active.current === controller) { active.current = null; setJob(null); onBusyChange?.(false); }
    }
  }

  return <ToolDisclosure className={css.panel} summary={<><strong>Caption translation</strong><small>Same timings, new language</small></>}>
    <div className={css.body}>
      <p>Translated with Gemini AI — accurate, no model download. Caption text is sent to Google; your video stays on this device.</p>
      <div className={css.fields}>
        <label>From<select value={source} onChange={e => { setSource(e.target.value); setError(""); setNotice(""); }} disabled={busy || !!job}>
          <option value="auto">Auto-detect language</option>
          {SUBTITLE_LANGUAGES.map(l => <option value={l.code} key={l.code}>{l.name}</option>)}
        </select></label>
        <label>To<select value={target} onChange={e => { setTarget(e.target.value); setError(""); setNotice(""); }} disabled={busy || !!job}>
          {SUBTITLE_LANGUAGES.map(l => <option value={l.code} key={l.code}>{l.name}</option>)}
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
        <span>Translating captions… {percent}%</span>
        <progress aria-label="Translation progress" max={100} value={percent} />
      </div>}
      {error && <p className={css.error} role="alert">{error}</p>}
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
