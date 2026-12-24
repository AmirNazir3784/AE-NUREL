"use client";
import { useEffect, useRef, useState, useEffectEvent } from "react";
import type { TimedText } from "../local-asr/asr-core";
import type { StudioMedia } from "./studio-core";
import { detectFillers, detectPauses, FILLERS } from "./studio-cleanup";
import { scanStudioEnvelope } from "./studio-audio";
import { useStudioStore } from "./studio-store";
export function useUploadAnalysis(
  source: { file: File; media: StudioMedia } | null,
  workflow: "captions" | "burn",
  busy: boolean,
) {
  const smart = useStudioStore().smartInsightsState;
  const setPauses = smart.pauses.set,
    setFillers = smart.fillers.set;
  const durationMs = Math.round((source?.media.duration ?? 0) * 1000);
  const [sourceWords, setSourceWords] = useState<readonly TimedText[]>([]);
  const audioEnvelope = useRef<Float32Array | null>(null);
  const [waveform, setWaveform] = useState<Float32Array | null>(null);
  const [waveformProgress, setWaveformProgress] = useState<number | null>(null);
  const waveformJob = useRef<AbortController | null>(null);
  const [scanNote, setScanNote] = useState("");
  const start = useEffectEvent(() => {
    void showWaveform(true);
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
  function results(words: TimedText[], duration: number) {
    setSourceWords(words);
    try {
      setFillers(detectFillers(words, FILLERS, duration));
    } catch {
      setFillers(null);
    }
  }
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
    results,
  };
}
