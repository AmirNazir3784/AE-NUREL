"use client";
import { useEffect, useRef, useState, useEffectEvent } from "react";
import type { TimedText } from "../local-asr/asr-core";
import type { StudioMedia } from "./studio-core";
import { detectFillers, detectPauses, FILLERS } from "./studio-cleanup";
import { scanStudioEnvelope } from "./studio-audio";
import { useStudioStore } from "./studio-store";
export function useUploadAnalysis(
  source: { file: File; media: StudioMedia } | null,
  autoSpeech: boolean,
  workflow: "captions" | "burn",
  busy: boolean,
) {
  const smart = useStudioStore().smartInsightsState;
  const setPauses = smart.pauses.set,
    setFillers = smart.fillers.set,
    setDraft = smart.draft.set,
    status = smart.speech.set;
  const durationMs = Math.round((source?.media.duration ?? 0) * 1000);
  const [sourceWords, setSourceWords] = useState<readonly TimedText[]>([]);
  const audioEnvelope = useRef<Float32Array | null>(null);
  const [waveform, setWaveform] = useState<Float32Array | null>(null);
  const [waveformProgress, setWaveformProgress] = useState<number | null>(null);
  const waveformJob = useRef<AbortController | null>(null),
    speechJob = useRef<AbortController | null>(null);
  const waveformDone = useRef<Promise<void> | null>(null);
  const [scanNote, setScanNote] = useState("");
  const start = useEffectEvent(() => {
    waveformDone.current = showWaveform(true);
  });
  useEffect(() => {
    smart.horizontal.set(!!source && source.media.width > source.media.height);
    smart.language.set(null);
    smart.speechSeconds.set(null);
    audioEnvelope.current = null; setWaveform(null);
    if (source?.media.audioTracks) start();
    return () => {
      waveformJob.current?.abort();
      waveformJob.current = null;
    };
  }, [source]);
  function stopSpeech() {
    speechJob.current?.abort();
    speechJob.current = null;
    status("");
  }
  function results(words: TimedText[], duration: number) {
    setSourceWords(words);
    try {
      setFillers(detectFillers(words, FILLERS, duration));
    } catch {
      setFillers(null);
    }
  }
  useEffect(() => {
    if (
      !source ||
      !autoSpeech ||
      workflow !== "captions" ||
      !source.media.audioTracks
    )
      return;
    const controller = new AbortController(),
      signal = controller.signal;
    speechJob.current = controller;
    const timer = setTimeout(async () => {
      status("Preparing speech…");
      // Never decode the same file twice at once: the pause/waveform scan
      // finishes first, then the speech scan starts. Running both together
      // made long videos fail both scans.
      try { await waveformDone.current; } catch { /* pause scan reports itself */ }
      if (signal.aborted) return;
      const { file, media } = source;
      try {
        const [{ AsrClient }, { transcribeStudioOnDevice }] = await Promise.all(
          [import("../local-asr/asr-client"), import("./studio-transcription")],
        );
        signal.throwIfAborted();
        const client = new AsrClient();
        try {
          const result = await transcribeStudioOnDevice(
            file,
            media.duration,
            { language: "auto", quality: "fast" },
            client,
            signal,
            (p) => {
              if (signal.aborted) return;
              const progress =
                p.total && p.loaded != null
                  ? " " +
                    Math.min(100, Math.round((100 * p.loaded) / p.total)) +
                    "%"
                  : "";
              status(
                p.stage === "download"
                  ? "Downloading speech model" + progress
                  : p.stage === "transcribing"
                    ? "Checking speech…" + (p.completed != null ? " " + Math.min(100, p.completed) + "%" : "")
                    : p.stage === "detecting"
                      ? "Listening for speech…"
                      : "Preparing speech…",
              );
            },
            undefined,
            media.selectedAudioTrack,
          );
          signal.throwIfAborted();
          smart.language.set(result.detectedLanguage);
          smart.speechSeconds.set(result.speechSeconds);
          setDraft(result.document);
          results(result.words, Math.round(media.duration * 1000));
          status("");
        } finally {
          client.cancel();
        }
      } catch (failure) {
        if (!signal.aborted) {
          const reason = failure instanceof Error ? failure.message.replace(/\s+/g, " ").trim() : "";
          status("Speech scan unavailable" + (reason ? ": " + reason.slice(0, 140) : "") + " Retry in Captions.");
        }
      } finally {
        if (speechJob.current === controller) speechJob.current = null;
      }
    }, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
      if (speechJob.current === controller) speechJob.current = null;
    };
  }, [source, autoSpeech, workflow]);
  function cancelWaveform() {
    waveformJob.current?.abort();
    waveformJob.current = null;
    setWaveformProgress(null);
  }
  async function showWaveform(automatic = false) {
    if (
      !source ||
      (busy && !automatic) ||
      waveformJob.current ||
      !source.media.audioTracks
    )
      return;
    if (audioEnvelope.current) {
      setWaveform(audioEnvelope.current);
      return;
    }
    const abort = new AbortController();
    waveformJob.current = abort;
    setWaveformProgress(0);
    try {
      const envelope = await scanStudioEnvelope(
        source.file,
        source.media.duration,
        abort.signal,
        (value) => {
          if (waveformJob.current === abort) setWaveformProgress(value);
        },
        source.media.selectedAudioTrack,
      );
      abort.signal.throwIfAborted();
      audioEnvelope.current = envelope;
      setWaveform(envelope);
      if (workflow === "captions") {
        const found = detectPauses(envelope, 10, durationMs, -40, 500, 80);
        setPauses(found);
        setScanNote(found.length ? "" : "No clear pauses found. Adjust sensitivity in Audio.");
      }
    } catch (failure) {
      if (!abort.signal.aborted) {
        const reason = failure instanceof Error ? failure.message : "";
        setScanNote(/threshold|too many pauses/i.test(reason)
          ? "No clear pauses found. Adjust sensitivity in Audio."
          : "Pause scan could not read this audio. Try Scan for pauses in Audio.");
      }
    } finally {
      if (waveformJob.current === abort) {
        waveformJob.current = null;
        setWaveformProgress(null);
      }
    }
  }

  return {
    sourceWords,
    setSourceWords,
    scanNote,
    setScanNote,
    waveform,
    setWaveform,
    waveformProgress,
    setWaveformProgress,
    waveformJob,
    audioEnvelope,
    showWaveform,
    cancelWaveform,
    speechJob,
    stopSpeech,
    results,
  };
}
