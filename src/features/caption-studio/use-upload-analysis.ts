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
  const [scanNote, setScanNote] = useState("");
  const start = useEffectEvent(() => {
    void showWaveform(true);
  });
  useEffect(() => {
    smart.horizontal.set(!!source && source.media.width > source.media.height);
    smart.language.set(null);
    smart.speechSeconds.set(null);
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
                    ? "Checking speech…"
                    : p.stage === "detecting"
                      ? "Listening for speech…"
                      : "Preparing speech…",
              );
            },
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
      } catch {
        if (!signal.aborted)
          status("Speech scan unavailable. Retry in Captions.");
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
      );
      abort.signal.throwIfAborted();
      audioEnvelope.current = envelope;
      setWaveform(envelope);
      if (workflow === "captions")
        setPauses(detectPauses(envelope, 10, durationMs, -40, 500, 80));
    } catch {
      if (!abort.signal.aborted)
        setScanNote("No clear pauses. Adjust sensitivity in Audio.");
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
