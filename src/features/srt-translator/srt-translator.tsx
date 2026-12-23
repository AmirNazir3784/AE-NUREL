"use client";

import { useMemo, useRef, useState } from "react";
import { FileUpload } from "@/components/tools/file-upload";
import { StatusMessage } from "@/components/ui/status-message";
import { Icon } from "@/components/ui/icon";
import { decodeSrt, validateSrtFile, type SrtDocument } from "@/lib/srt";
import { chunkText, cuePlainText, needsTranslation, openSrtForTranslation, serializeTranslatedSrt, translatedFilename, type TranslatedCue } from "@/lib/srt-translator";
import { SUBTITLE_LANGUAGES } from "@/features/local-asr/translation-core";
import { FLAG_SVG, LANGUAGE_FLAG_COUNTRY } from "./language-flags";
import styles from "./srt-translator.module.css";

type Loaded = { filename: string; size: number; document: SrtDocument };
type LangState =
  | { status: "idle" }
  | { status: "working"; done: number; message: string }
  | { status: "done"; result: TranslatedCue[] }
  | { status: "error"; message: string };

function Flag({ code }: { code: string }) {
  const svg = FLAG_SVG[LANGUAGE_FLAG_COUNTRY[code] ?? ""];
  if (!svg) return <span className={styles.flagFallback} aria-hidden="true">{code.toUpperCase()}</span>;
  return <span className={styles.flag} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function SrtTranslator() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [source, setSource] = useState("en");
  const [query, setQuery] = useState("");
  const [states, setStates] = useState<Record<string, LangState>>({});
  const [active, setActive] = useState<string | null>(null);
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);
  const request = useRef(0);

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
    abort.current?.abort();
    setError(""); setStates({}); setActive(null); setPreviewCode(null); setQuery("");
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

  function reset() {
    request.current++;
    abort.current?.abort();
    setLoaded(null); setStates({}); setActive(null); setPreviewCode(null); setError(""); setQuery("");
  }

  async function translate(target: string) {
    if (!loaded || active || target === source) return;
    const fileId = request.current;
    const controller = new AbortController();
    abort.current = controller;
    setActive(target);
    setError("");
    setLang(target, { status: "working", done: 0, message: "Preparing the translation model. The first translation downloads it once (about 110–650 MB depending on the language pair); after that it is cached on this device." });
    const cues = loaded.document.cues;
    const out: TranslatedCue[] = [];
    const cache = new Map<string, string>();
    try {
      const { TranslationClient } = await import("@/features/local-asr/translation-client");
      const client = new TranslationClient();
      try {
        for (const cue of cues) {
          controller.signal.throwIfAborted();
          const plain = cuePlainText(cue.text);
          let text = plain;
          if (needsTranslation(cue.text)) {
            const cached = cache.get(plain);
            if (cached !== undefined) text = cached;
            else {
              const parts: string[] = [];
              for (const chunk of chunkText(cue.text)) {
                parts.push(await client.translate(chunk, source, target, controller.signal, (p) => {
                  if (request.current !== fileId) return;
                  if (p.stage === "download" && p.total) setLang(target, { status: "working", done: out.length, message: `Downloading the translation model… ${Math.round(((p.loaded ?? 0) / p.total) * 100)}%` });
                  else if (p.stage === "loading") setLang(target, { status: "working", done: out.length, message: "Loading the translation model…" });
                }));
              }
              text = parts.join(" ").trim() || plain;
              cache.set(plain, text);
            }
          }
          out.push({ number: cue.number, start: cue.start, end: cue.end, source: plain, text });
          if (request.current === fileId) setLang(target, { status: "working", done: out.length, message: `Translating subtitles… ${out.length} of ${cues.length}` });
        }
      } finally { client.cancel(); }
      if (request.current !== fileId) return;
      setLang(target, { status: "done", result: out });
      setPreviewCode(target);
    } catch (e) {
      if (request.current !== fileId) return;
      if (e instanceof DOMException && e.name === "AbortError") setLang(target, { status: "error", message: "Translation cancelled. Press RETRY to start again." });
      else setLang(target, { status: "error", message: e instanceof Error ? e.message : "Translation stopped. Please try again." });
    } finally {
      if (request.current === fileId) { setActive(null); abort.current = null; }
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
      <FileUpload clean formats={["SRT"]} accept=".srt" title="Drop your SRT file here" description="or click to select file from your device" buttonLabel="Upload SRT File" hint="SRT only · up to 10 MB · timings stay unchanged" filename={loaded?.filename} detail={loaded ? `SRT · ${total} subtitles · ${(loaded.size / 1024).toFixed(1)} KB · Ready` : undefined} busy={!!active} validateFile={validateSrtFile} onFile={readFile} onError={setError} />
      {loaded && <section aria-label="Choose a language to translate into" className={styles.panel}>
        <div className={styles.toolbar}>
          <label className={styles.field}>Subtitles are in
            <select aria-label="Source language" className={styles.select} value={source} disabled={!!active}
              onChange={(e) => { setSource(e.target.value); setStates({}); setPreviewCode(null); }}>
              {SUBTITLE_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </label>
          <label className={styles.field}>Find a language
            <input aria-label="Search languages" className={styles.search} type="search" placeholder="Search 100 languages…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <button type="button" className={styles.changeFile} disabled={!!active} onClick={reset}><Icon name="reset" size={16} />Change file</button>
        </div>
        <p className={styles.note}>Press <strong>TRANSLATE</strong> on any language. When it finishes, the button turns green — press <strong>DOWNLOAD</strong> to save that file. You can translate the same upload into as many languages as you like; finished downloads stay ready.</p>
        <div className={styles.grid}>
          {languages.map((lang) => {
            const state = states[lang.code] ?? { status: "idle" as const };
            const isSource = lang.code === source;
            return <div key={lang.code} className={styles.card}>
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
                      ? <button type="button" className={`${styles.action} ${styles.workingAction}`} disabled>{total ? `${state.done}/${total}` : "…"}</button>
                      : <button type="button" className={`${styles.action} ${styles.translateAction}`} disabled={!!active} onClick={() => translate(lang.code)}>{state.status === "error" ? "RETRY" : "TRANSLATE"}</button>}
              </div>
              {state.status === "working" && <>
                <div className={styles.progress} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={state.done} aria-label={`Translating into ${lang.name}`}>
                  <div className={styles.progressBar} style={{ width: `${total ? Math.round((state.done / total) * 100) : 0}%` }} />
                </div>
                <div className={styles.rowStatus}><span role="status">{state.message}</span>
                  <button type="button" className={styles.cancel} onClick={() => abort.current?.abort()}>Cancel</button></div>
              </>}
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
      {error && <StatusMessage tone="error">{error}</StatusMessage>}
      {(loaded || error) && !active && <div className="conversion-reset"><button className="text-button" type="button" onClick={reset}><Icon name="reset" size={16} />Start over</button></div>}
    </section>
  </div>;
}
