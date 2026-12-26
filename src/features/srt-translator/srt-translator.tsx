"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FileUpload } from "@/components/tools/file-upload";
import { StatusMessage } from "@/components/ui/status-message";
import { Icon } from "@/components/ui/icon";
import { decodeSrt, validateSrtFile, type SrtDocument } from "@/lib/srt";
import { cuePlainText, openSrtForTranslation, serializeTranslatedSrt, translatedFilename, type TranslatedCue } from "@/lib/srt-translator";
import { SUBTITLE_LANGUAGES } from "@/features/local-asr/translation-core";
import { FLAG_SVG, LANGUAGE_FLAG_COUNTRY } from "./language-flags";
import styles from "./srt-translator.module.css";

type Loaded = { filename: string; size: number; document: SrtDocument };
type LangState =
  | { status: "idle" }
  | { status: "queued" }
  | { status: "working"; done: number; percent: number; message: string }
  | { status: "done"; result: TranslatedCue[] }
  | { status: "error"; message: string };
type Job = { target: string; fileId: number; source: string; loaded: Loaded };

function Flag({ code }: { code: string }) {
  const svg = FLAG_SVG[LANGUAGE_FLAG_COUNTRY[code] ?? ""];
  if (!svg) return <span className={styles.flagFallback} aria-hidden="true">{code.toUpperCase()}</span>;
  return <span className={styles.flag} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function SrtTranslator() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [source, setSource] = useState("auto");
  const [query, setQuery] = useState("");
  const [states, setStates] = useState<Record<string, LangState>>({});
  const [busyCount, setBusyCount] = useState(0);
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [preselected, setPreselected] = useState<string | null>(null);
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("lang");
    if (code && SUBTITLE_LANGUAGES.some((l) => l.code === code)) setPreselected(code);
  }, []);
  useEffect(() => {
    if (loaded && preselected) document.getElementById(`lang-${preselected}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [loaded, preselected]);
  const [error, setError] = useState("");
  const controllers = useRef(new Map<string, AbortController>());
  const queue = useRef<Job[]>([]);
  const running = useRef(0);
  const request = useRef(0);
  const busy = busyCount > 0;

  const total = loaded?.document.cues.length ?? 0;
  const languages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUBTITLE_LANGUAGES;
    return SUBTITLE_LANGUAGES.filter((l) => l.name.toLowerCase().includes(q) || l.code.includes(q));
  }, [query]);
  const preview = previewCode ? states[previewCode] : undefined;
  const previewLang = SUBTITLE_LANGUAGES.find((l) => l.code === previewCode);

  function setLang(code: string, state: LangState) {
    setStates((prev) => ({ ...prev, [code]: state }));
  }

  async function readFile(file: File) {
    const id = ++request.current;
    cancelAll();
    setError(""); setStates({}); setPreviewCode(null); setQuery(""); 
    try {
      validateSrtFile(file);
      const bytes = await file.arrayBuffer();
      if (request.current !== id) return;
      setLoaded({ filename: file.name, size: file.size, document: openSrtForTranslation(bytes, decodeSrt) });
    } catch (e) {
      if (request.current !== id) return;
      setLoaded(null);
      setError(e instanceof Error ? e.message : "We could not read this file. Choose it again.");
    }
  }

  function cancelAll() {
    queue.current = [];
    for (const controller of controllers.current.values()) controller.abort();
    controllers.current.clear();
  }

  function reset() {
    request.current++;
    cancelAll();
    setLoaded(null); setStates({}); setPreviewCode(null); setError(""); setQuery(""); 
  }

  function cancelLanguage(target: string) {
    queue.current = queue.current.filter((job) => job.target !== target);
    setBusyCount(running.current + queue.current.length);
    controllers.current.get(target)?.abort();
    setLang(target, { status: "error", message: "Translation cancelled. Press RETRY to start again." });
  }

  function translate(target: string) {
    if (!loaded || target === source) return;
    const state = states[target];
    if (state?.status === "queued" || state?.status === "working" || state?.status === "done") return;
    if (loaded.document.cues.length > 3000) {
      setLang(target, { status: "error", message: "This file has more than 3,000 subtitles. Split it into smaller files and translate each part." });
      return;
    }
    setError("");
    setLang(target, { status: "queued" });
    queue.current.push({ target, fileId: request.current, source, loaded });
    pumpQueue();
  }

  function pumpQueue() {
    while (running.current < 2 && queue.current.length) {
      const job = queue.current.shift()!;
      if (job.fileId !== request.current) continue;
      running.current++;
      setBusyCount(running.current + queue.current.length);
      void runJob(job).finally(() => {
        running.current--;
        setBusyCount(running.current + queue.current.length);
        pumpQueue();
      });
    }
    setBusyCount(running.current + queue.current.length);
  }

  async function runJob(job: Job) {
    const { target, fileId } = job;
    const controller = new AbortController();
    controllers.current.set(target, controller);
    const cues = job.loaded.document.cues;
    const out: TranslatedCue[] = cues.map((cue) => ({
      number: cue.number, start: cue.start, end: cue.end,
      source: cuePlainText(cue.text), text: cue.text,
    }));
    // Batches of up to 50 cues: large batches made Urdu/Hindi script
    // validation reject whole files and risked truncated JSON.
    // Movie files run up to 2 batches in parallel per language (2 languages
    // at a time), which keeps Gemini quota/rate-limit failures down.
    const batches: number[][] = [];
    let batch: number[] = []; let chars = 0;
    cues.forEach((cue, index) => {
      if (batch.length && (batch.length >= 50 || chars + cue.text.length > 12000)) { batches.push(batch); batch = []; chars = 0; }
      batch.push(index); chars += cue.text.length;
    });
    if (batch.length) batches.push(batch);
    let done = 0;
    const inFlight = new Map<number, { size: number; started: number }>();
    let shownPercent = 1; // float, only ever moves forward
    const showProgress = () => {
      if (request.current !== fileId) return;
      let estimated = done;
      for (const flight of inFlight.values())
        estimated += flight.size * (1 - Math.exp(-(Date.now() - flight.started) / 25000)) * 0.92;
      const targetPercent = Math.min(92, (estimated / cues.length) * 100);
      // Slow asymptotic pacing: ~50% in a typical call, cap 92 while waiting,
      // tiny visible increments, 100 only when the response actually arrives.
      shownPercent = Math.min(92, Math.max(shownPercent + (92 - shownPercent) * 0.0008 + 0.01, targetPercent));
      const percent = Math.max(1, Math.min(92, Math.floor(shownPercent)));
      setLang(target, { status: "working", done, percent, message: `Translating… ${percent}%` });
    };
    const timer = setInterval(showProgress, 250);
    try {
      showProgress();
      const waitRetry = (ms: number) => new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, ms);
        controller.signal.addEventListener("abort", () => { clearTimeout(timer); reject(new DOMException("Cancelled", "AbortError")); }, { once: true });
      });
      const translateBatch = async (indexes: number[], attempt = 0): Promise<void> => {
        const flightKey = indexes[0];
        inFlight.set(flightKey, { size: indexes.length, started: Date.now() });
        showProgress();
        try {
          controller.signal.throwIfAborted();
          let response: Response;
          try {
            response = await fetch("/api/subtitle-translate", {
              method: "POST",
              headers: { "content-type": "application/json" },
              signal: typeof AbortSignal.any === "function" ? AbortSignal.any([controller.signal, AbortSignal.timeout(180_000)]) : controller.signal,
              body: JSON.stringify({
                source: target === "hi-Latn" && job.source === "auto" ? "hi" : job.source, target, totalCues: cues.length,
                cues: indexes.map((index) => ({ index, text: cues[index].text })),
                contextBefore: cues.slice(Math.max(0, indexes[0] - 5), indexes[0]).map((c) => c.text),
                contextAfter: cues.slice(indexes[indexes.length - 1] + 1, indexes[indexes.length - 1] + 6).map((c) => c.text),
              }),
            });
          } catch (e) {
            if (controller.signal.aborted) throw new DOMException("Cancelled", "AbortError");
            // Network drop or our 180s timeout: retry the same batch twice
            // with backoff instead of failing the whole language.
            if (attempt < 2) { await waitRetry(3000 * (attempt + 1)); return translateBatch(indexes, attempt + 1); }
            throw new Error("Could not reach the translation service. Press RETRY.");
          }
          const data = await response.json().catch(() => null) as { translations?: Array<{ index: number; text: string }>; error?: string; code?: string } | null;
          if (!response.ok || !data?.translations || data.translations.length !== indexes.length) {
            if ((response.status === 413 || data?.code === "script" || data?.code === "response" || data?.code === "request") && indexes.length > 1) { const mid = Math.ceil(indexes.length / 2); inFlight.delete(flightKey); await translateBatch(indexes.slice(0, mid)); await translateBatch(indexes.slice(mid)); return; }
            // Quota / temporary service failure: wait and retry the same
            // batch instead of showing a generic failure straight away.
            if ((response.status === 429 || response.status >= 500 || data?.code === "quota" || data?.code === "service") && attempt < 2) { await waitRetry(4000 * (attempt + 1)); return translateBatch(indexes, attempt + 1); }
            throw new Error(data?.error || "Translation failed. Please try again.");
          }
          const seen = new Set<number>();
          for (const item of data.translations) {
            if (!indexes.includes(item.index) || seen.has(item.index) || typeof item.text !== "string") throw new Error("Translation returned an invalid cue. Press RETRY.");
            seen.add(item.index);
            out[item.index] = { ...out[item.index], text: item.text };
          }
          done += indexes.length;
        } finally {
          inFlight.delete(flightKey);
          showProgress();
        }
      };
      let nextBatch = 0;
      const worker = async () => {
        while (nextBatch < batches.length) {
          const indexes = batches[nextBatch++];
          await translateBatch(indexes);
        }
      };
      await Promise.all(Array.from({ length: Math.min(2, batches.length) }, () => worker()));
      if (request.current !== fileId) return;
      setLang(target, { status: "working", done, percent: 100, message: "Translating… 100%" });
      setLang(target, { status: "done", result: out });
      setPreviewCode(target);
    } catch (e) {
      if (request.current !== fileId) return;
      if (e instanceof DOMException && e.name === "AbortError") setLang(target, { status: "error", message: "Translation cancelled. Press RETRY to start again." });
      else setLang(target, { status: "error", message: e instanceof Error ? e.message : "Translation stopped. Please try again." });
    } finally {
      clearInterval(timer);
      controllers.current.delete(target);
    }
  }

  function download(code: string) {
    const state = states[code];
    if (!loaded || state?.status !== "done") return;
    const url = URL.createObjectURL(new Blob([serializeTranslatedSrt(state.result)], { type: "application/x-subrip;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = translatedFilename(loaded.filename, code);
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }

  return <div className={`srt-converter aen-converter aen-translator ${styles.root}`}>
    <section className="conversion-station" aria-label="SRT translation">
      <FileUpload clean formats={["SRT"]} accept=".srt" title="Drop your SRT file here" description="or click to select file from your device" buttonLabel="Upload SRT File" hint="" limitText="SRT only · up to 10 MB · timings stay unchanged" filename={loaded?.filename} fileIcon="srt-translate" detail={loaded ? `SRT · ${total} subtitles · ${(loaded.size / 1024).toFixed(1)} KB · Ready` : undefined} busy={busy} validateFile={validateSrtFile} onFile={readFile} onError={setError} />
      {loaded && <div className={styles.panel}>
        <div className={styles.toolbar}>
          <label className={styles.field}>Subtitles are in
            <select aria-label="Source language" className={styles.select} value={source} disabled={busy}
              onChange={(e) => { request.current++; cancelAll(); setSource(e.target.value); setStates({}); setPreviewCode(null); }}>
              <option value="auto">Auto-detect language</option>
              {SUBTITLE_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </label>
          <label className={styles.field}>Find a language
            <input aria-label="Search languages" className={styles.search} type="search" placeholder="Search 100 languages…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <button type="button" className={styles.changeFile} disabled={busy} onClick={reset}><Icon name="reset" size={16} />Change file</button>
        </div>
      </div>}
      {error && <StatusMessage tone="error">{error}</StatusMessage>}
    </section>
    {loaded && <section aria-label="Choose a language to translate into" className={styles.languagesSection}>
        <div className={styles.grid}>
          {languages.map((lang) => {
            const state = states[lang.code] ?? { status: "idle" as const };
            const isSource = lang.code === source;
            return <div key={lang.code} id={`lang-${lang.code}`} className={`${styles.card}${lang.code === preselected ? ` ${styles.cardPreselected}` : ""}`}>
              <div className={styles.row}>
                <Flag code={lang.code} />
                {state.status === "done"
                  ? <button type="button" className={styles.nameButton} onClick={() => setPreviewCode(previewCode === lang.code ? null : lang.code)} aria-expanded={previewCode === lang.code} title="Preview translated subtitles">{lang.name}</button>
                  : <span className={styles.name}>{lang.name}</span>}
                {isSource
                  ? <button type="button" className={`${styles.action} ${styles.sourceAction}`} disabled>SOURCE</button>
                  : state.status === "done"
                    ? <button type="button" className={`${styles.action} ${styles.downloadAction}`} onClick={() => download(lang.code)}>DOWNLOAD</button>
                    : state.status === "working"
                      ? <button type="button" className={`${styles.action} ${styles.workingAction}`} disabled>{`${state.percent}%`}</button>
                      : state.status === "queued"
                        ? <button type="button" className={`${styles.action} ${styles.queuedAction}`} disabled>QUEUED</button>
                        : <button type="button" className={`${styles.action} ${styles.translateAction}`} onClick={() => translate(lang.code)}>{state.status === "error" ? "RETRY" : "TRANSLATE"}</button>}
              </div>
              {state.status === "working" && <>
                <div className={styles.progress} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={state.percent} aria-label={`Translating into ${lang.name}`}>
                  <div className={styles.progressBar} style={{ width: `${state.percent}%` }} />
                </div>
                <div className={styles.rowStatus}><span role="status">{state.message}</span>
                  <button type="button" className={styles.cancel} onClick={() => cancelLanguage(lang.code)}>Cancel</button></div>
              </>}
              {state.status === "queued" && <div className={styles.rowStatus}><span role="status">Waiting in queue — two languages translate at a time.</span>
                <button type="button" className={styles.cancel} onClick={() => cancelLanguage(lang.code)}>Cancel</button></div>}
              {state.status === "error" && <p className={styles.rowError} role="alert">{state.message}</p>}
              {state.status === "done" && <p className={styles.rowDone}>{translatedFilename(loaded.filename, lang.code)} · timings unchanged</p>}
            </div>;
          })}
        </div>
        {languages.length === 0 && <p className={styles.note}>No language matches “{query}”. Clear the search to see all 100 languages.</p>}
        {preview?.status === "done" && previewLang && <section className={styles.preview} aria-label={`${previewLang.name} preview`}>
          <div className={styles.previewHead}>
            <h2>{previewLang.name} preview</h2>
            <button type="button" className={`${styles.action} ${styles.downloadAction}`} onClick={() => download(previewLang.code)}>DOWNLOAD</button>
          </div>
          <div className={styles.previewRows}>
            {preview.result.slice(0, 20).map((cue) => <div key={cue.number} className={styles.previewRow}>
              <span dir="auto">{cue.source}</span><span dir="auto">{cue.text}</span>
            </div>)}
          </div>
          {preview.result.length > 20 && <p className={styles.note}>Showing the first 20 of {preview.result.length} subtitles. The download contains all of them.</p>}
          <StatusMessage tone="warning">Machine translation is a draft. Check names, idioms and meaning before you publish.</StatusMessage>
        </section>}
    </section>}
    {(loaded || error) && !busy && <div className="conversion-reset"><button className="text-button" type="button" onClick={reset}><Icon name="reset" size={16} />Start over</button></div>}
  </div>;
}
