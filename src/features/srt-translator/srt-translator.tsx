"use client";

import { useRef, useState } from "react";
import { FileUpload } from "@/components/tools/file-upload";
import { DownloadButton } from "@/components/tools/download-button";
import { StatusMessage } from "@/components/ui/status-message";
import { Icon } from "@/components/ui/icon";
import { decodeSrt, validateSrtFile, type SrtDocument } from "@/lib/srt";
import { chunkText, cuePlainText, needsTranslation, openSrtForTranslation, serializeTranslatedSrt, translatedFilename, type TranslatedCue } from "@/lib/srt-translator";
import { SUBTITLE_LANGUAGES } from "@/features/local-asr/translation-core";

type Loaded = { filename: string; size: number; document: SrtDocument };

export function SrtTranslator() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [source, setSource] = useState("en");
  const [target, setTarget] = useState("ur");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<TranslatedCue[] | null>(null);
  const abort = useRef<AbortController | null>(null);
  const request = useRef(0);

  async function readFile(file: File) {
    const id = ++request.current;
    setError(""); setResult(null); setDone(0); setStatus("");
    try {
      validateSrtFile(file);
      const bytes = await file.arrayBuffer();
      if (request.current !== id) return;
      setLoaded({ filename: file.name, size: file.size, document: openSrtForTranslation(bytes, decodeSrt) });
    } catch (e) {
      setLoaded(null);
      setError(e instanceof Error ? e.message : "We could not read this file. Choose it again.");
    }
  }

  async function translate() {
    if (!loaded || busy) return;
    if (source === target) { setError("Choose two different languages."); return; }
    setError(""); setResult(null); setDone(0); setBusy(true);
    setStatus("Preparing the translation model. The first translation downloads it once (about 110–650 MB depending on the language pair); after that it is cached on this device.");
    const controller = new AbortController();
    abort.current = controller;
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
                  if (p.stage === "download" && p.total) setStatus(`Downloading the translation model… ${Math.round(((p.loaded ?? 0) / p.total) * 100)}%`);
                  else if (p.stage === "loading") setStatus("Loading the translation model…");
                }));
              }
              text = parts.join(" ").trim() || plain;
              cache.set(plain, text);
            }
          }
          out.push({ number: cue.number, start: cue.start, end: cue.end, source: plain, text });
          setDone(out.length);
          setStatus(`Translating subtitles… ${out.length} of ${cues.length}`);
        }
      } finally { client.cancel(); }
      setResult(out);
      setStatus("");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") setStatus("Translation cancelled. Your file and settings are kept — press Translate to start again.");
      else setError(e instanceof Error ? e.message : "Translation stopped. Please try again.");
    } finally { setBusy(false); abort.current = null; }
  }

  const total = loaded?.document.cues.length ?? 0;
  const selectStyle = { padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-strong, #cbd5e1)", background: "var(--surface, #fff)", color: "inherit", fontSize: 15, minWidth: 170 } as const;

  return <div className="srt-converter aen-converter aen-translator">
    <section className="conversion-station" aria-label="SRT translation">
      <FileUpload clean formats={["SRT"]} accept=".srt" title="Drop your SRT file here" description="or click to select file from your device" buttonLabel="Upload SRT File" hint="SRT only · up to 10 MB · timings stay unchanged" filename={loaded?.filename} detail={loaded ? `SRT · ${total} subtitles · ${(loaded.size / 1024).toFixed(1)} KB · Ready` : undefined} busy={busy} validateFile={validateSrtFile} onFile={readFile} onError={setError} />
      {loaded && <section aria-label="Translation settings" style={{ display: "grid", gap: 16, justifyItems: "center", padding: "8px 0 4px" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "end", flexWrap: "wrap", justifyContent: "center" }}>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>From
            <select aria-label="Source language" style={selectStyle} value={source} disabled={busy} onChange={(e) => setSource(e.target.value)}>
              {SUBTITLE_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </label>
          <button type="button" className="text-button" aria-label="Swap languages" disabled={busy} onClick={() => { setSource(target); setTarget(source); }} style={{ paddingBottom: 10 }}><Icon name="sync-arrows" size={18} /></button>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 600 }}>To
            <select aria-label="Target language" style={selectStyle} value={target} disabled={busy} onChange={(e) => setTarget(e.target.value)}>
              {SUBTITLE_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </label>
        </div>
        {!busy
          ? <button type="button" className="button button-primary" onClick={translate}>Translate {total} subtitles</button>
          : <button type="button" className="button button-secondary" onClick={() => abort.current?.abort()}>Cancel translation</button>}
        {busy && total > 0 && <div style={{ width: "min(520px, 100%)" }} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="Translation progress">
          <div style={{ height: 8, borderRadius: 999, background: "rgba(37,99,235,.15)", overflow: "hidden" }}><div style={{ height: "100%", width: `${Math.round((done / total) * 100)}%`, background: "#2563eb", transition: "width .3s" }} /></div>
        </div>}
        {status && <p role="status" style={{ margin: 0, fontSize: 14, textAlign: "center", maxWidth: 560 }}>{status}</p>}
      </section>}
      {result && loaded && <section className="conversion-download" aria-label="Translated file download">
        <div role="status" aria-atomic="true"><span className="conversion-ready"><Icon name="check" size={18} />Translation ready</span>
          <h2>{result.length} subtitles translated</h2>
          <p>{translatedFilename(loaded.filename, target)} · cue numbers and timestamps unchanged</p></div>
        <DownloadButton content={() => serializeTranslatedSrt(result)} filename={translatedFilename(loaded.filename, target)} label="Download translated SRT" mimeType="application/x-subrip;charset=utf-8" onDownloaded={() => {}} onError={setError} />
        <div style={{ display: "grid", gap: 8, textAlign: "left", maxHeight: 320, overflow: "auto", width: "100%" }}>
          {result.slice(0, 20).map((cue) => <div key={cue.number} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, fontSize: 14, padding: "8px 0", borderTop: "1px solid rgba(100,116,139,.2)" }}>
            <span dir="auto">{cue.source}</span><span dir="auto">{cue.text}</span>
          </div>)}
          {result.length > 20 && <p style={{ fontSize: 13, margin: 0 }}>Showing the first 20 of {result.length} subtitles. The download contains all of them.</p>}
        </div>
        <StatusMessage tone="warning">Machine translation is a draft. Check names, idioms and meaning before you publish.</StatusMessage>
      </section>}
      {error && <StatusMessage tone="error">{error}</StatusMessage>}
      {(loaded || error) && !busy && <div className="conversion-reset"><button className="text-button" type="button" onClick={() => { setLoaded(null); setResult(null); setError(""); setStatus(""); setDone(0); }}><Icon name="reset" size={16} />Start over</button></div>}
    </section>
  </div>;
}
