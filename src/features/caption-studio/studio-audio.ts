import { ASR_SAMPLE_RATE, mixIntoMono } from "../local-asr/asr-core.ts";

export function pcmWave(samples: Float32Array): Blob {
  if (!samples.length) throw new Error("No audio samples to encode.");
  const buffer = new ArrayBuffer(44 + samples.length * 2), view = new DataView(buffer);
  function text(offset: number, value: string) { for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i)); }
  text(0, "RIFF"); view.setUint32(4, buffer.byteLength - 8, true); text(8, "WAVE"); text(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, ASR_SAMPLE_RATE, true); view.setUint32(28, ASR_SAMPLE_RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) { if (!Number.isFinite(samples[i])) throw new Error("The audio contains invalid samples."); const value = Math.max(-1, Math.min(1, samples[i])); view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true); }
  return new Blob([buffer], { type: "audio/wav" });
}

/** mixIntoMono only accepts mono/stereo at 8–48 kHz. Downmix multichannel
 * (centre dialogue included, LFE dropped) and resample out-of-range rates
 * instead of failing transcription/silence scans on 5.1 or 96 kHz sources. */
function planesForAsr(planes: Float32Array[], rate: number): { planes: Float32Array[]; rate: number } {
  if (!planes.length || !Number.isFinite(rate) || rate <= 0) throw new Error("The audio timeline is unreadable.");
  if (!planes[0].length || planes.length <= 2 && rate >= 8000 && rate <= 48000) return { planes, rate };
  const weights = planes.map((_, c) => c < 2 ? 1 : c === 2 ? Math.SQRT2 : c === 3 ? 0 : Math.SQRT1_2);
  const normalizer = Math.max(1, weights.reduce((a, b) => a + b, 0) / 2);
  const length = planes[0].length, mono = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    let value = 0;
    for (let c = 0; c < planes.length; c++) value += weights[c] * planes[c][i];
    mono[i] = Math.max(-1, Math.min(1, value / normalizer));
  }
  const targetRate = Math.min(48000, Math.max(8000, rate));
  if (targetRate === rate) return { planes: [mono], rate };
  const resampled = new Float32Array(Math.max(1, Math.round(length * targetRate / rate)));
  for (let i = 0; i < resampled.length; i++) {
    const source = i * rate / targetRate, lo = Math.min(length - 1, Math.floor(source)), hi = Math.min(length - 1, lo + 1);
    resampled[i] = mono[lo] + (mono[hi] - mono[lo]) * (source - lo);
  }
  return { planes: [resampled], rate: targetRate };
}
function bufferPlanes(buffer: AudioBuffer): Float32Array[] {
  return Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
}

/** Decode audio buffers, never video frames or the complete compressed file. */
export async function extractStudioSamples(file: File, duration: number, signal: AbortSignal, maxSeconds?: number, trackIndex = 0): Promise<Float32Array> {
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("This video has no readable duration.");
  const limit = maxSeconds !== undefined && Number.isFinite(maxSeconds) && maxSeconds > 0
    ? Math.min(duration, maxSeconds) : duration;
  signal.throwIfAborted();
  const { Input, BlobSource, ALL_FORMATS, AudioBufferSink } = await import("mediabunny");
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const abort = () => input.dispose(); signal.addEventListener("abort", abort, { once: true });
  try {
    // Fail closed on a stale track index instead of silently transcribing a
    // different track than the one selected/exported.
    const track = (await input.getAudioTracks())[trackIndex];
    if (!track || !await track.canDecode()) throw new Error("This video has no supported audio track.");
    const samples = new Float32Array(Math.ceil(limit * ASR_SAMPLE_RATE)); let decoded = 0;
    for await (const item of new AudioBufferSink(track).buffers()) {
      signal.throwIfAborted();
      if (!Number.isFinite(item.timestamp)) throw new Error("The audio timeline is unreadable.");
      // Audio commonly ends slightly after the video duration; clip to the
      // timeline instead of failing the whole extraction.
      if (item.timestamp >= limit || item.timestamp + item.duration <= 0) continue;
      const { planes, rate } = planesForAsr(bufferPlanes(item.buffer), item.buffer.sampleRate);
      mixIntoMono(samples, planes, rate, item.timestamp);
      decoded += item.buffer.length;
    }
    signal.throwIfAborted(); if (!decoded) throw new Error("No readable audio was found.");
    return samples;
  } finally { signal.removeEventListener("abort", abort); input.dispose(); }
}

export async function extractStudioAudio(file: File, duration: number, signal: AbortSignal, trackIndex = 0): Promise<Blob> {
  return pcmWave(await extractStudioSamples(file, duration, signal, undefined, trackIndex));
}

/** Loudest-channel RMS per 10 ms window. Unlike mono summing this does not
 * mistake phase-inverted stereo for silence. The source never leaves the browser. */
export async function scanStudioEnvelope(file: File, duration: number, signal: AbortSignal, progress: (value: number)=>void, trackIndex = 0): Promise<Float32Array> {
  signal.throwIfAborted();
  const { Input, BlobSource, ALL_FORMATS, AudioBufferSink } = await import("mediabunny");
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const abort = () => input.dispose();
  signal.addEventListener("abort", abort, { once: true });
  try {
    const allTracks = await input.getAudioTracks(), tracks = allTracks[trackIndex] ? [allTracks[trackIndex]] : [], result = new Float32Array(Math.ceil(duration*100));
    if (!tracks.length) throw new Error("This video has no audio track to scan.");
    for (let trackId=0; trackId<tracks.length; trackId++) {
      let totals: Float64Array[] = [], counts = new Uint32Array(result.length), seen = false;
      for await (const { buffer, timestamp } of new AudioBufferSink(tracks[trackId]).buffers()) {
        signal.throwIfAborted();
        seen=true;
        if (!totals.length) totals=Array.from({length:buffer.numberOfChannels},()=>new Float64Array(result.length));
        if (buffer.numberOfChannels!==totals.length || !Number.isFinite(timestamp)) throw new Error("The audio changes track layout during the scan.");
        const planes=totals.map((_,i)=>buffer.getChannelData(i));
        for (let i=0;i<buffer.length;i++) {
          const frame=Math.floor((timestamp+i/buffer.sampleRate)*100+1e-7);
          if (frame<0 || frame>=result.length) continue;
          counts[frame]++;
          for (let ch=0; ch<planes.length; ch++) totals[ch][frame] += planes[ch][i]**2;
        }
        progress(Math.min(99,Math.floor((trackId+Math.max(0,Math.min(1,(timestamp+buffer.duration)/duration)))/tracks.length*100)));
      }
      if (!seen) throw new Error("No readable audio was found.");
      for (const plane of totals) for (let frame=0;frame<result.length;frame++) if (counts[frame]) result[frame]=Math.max(result[frame],Math.sqrt(plane[frame]/counts[frame]));
    }
    signal.throwIfAborted(); return result;
  } finally { signal.removeEventListener("abort",abort); input.dispose(); }
}

/**
 * Stream decoded audio out in fixed-size WAV pieces. Only one piece (plus the
 * decoder's current buffer) is held in memory, so very long / large videos
 * caption without loading all samples at once. onChunk may be async; pieces
 * are delivered in order.
 */
export async function streamStudioSampleChunks(
  file: File,
  duration: number,
  signal: AbortSignal,
  chunkSeconds: number,
  onChunk: (samples: Float32Array, offsetSeconds: number) => void | Promise<void>,
  trackIndex = 0,
): Promise<number> {
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("This video has no readable duration.");
  if (!Number.isFinite(chunkSeconds) || chunkSeconds <= 0) throw new Error("Choose a positive audio chunk length.");
  signal.throwIfAborted();
  const { Input, BlobSource, ALL_FORMATS, AudioBufferSink } = await import("mediabunny");
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const abort = () => input.dispose(); signal.addEventListener("abort", abort, { once: true });
  const chunkSamples = Math.max(1, Math.round(chunkSeconds * ASR_SAMPLE_RATE));
  let current = new Float32Array(chunkSamples);
  let chunkStart = 0; // seconds
  let chunks = 0, decoded = false;
  async function flush(upToSeconds: number) {
    while (chunkStart + chunkSeconds <= upToSeconds + 1e-6) {
      const piece = current; current = new Float32Array(chunkSamples);
      const offset = chunkStart; chunkStart += chunkSeconds; chunks++;
      await onChunk(piece, offset);
      signal.throwIfAborted();
    }
  }
  try {
    const track = (await input.getAudioTracks())[trackIndex];
    if (!track || !await track.canDecode()) throw new Error("This video has no supported audio track.");
    for await (const item of new AudioBufferSink(track).buffers()) {
      signal.throwIfAborted();
      if (!Number.isFinite(item.timestamp)) throw new Error("The audio timeline is unreadable.");
      decoded = true;
      await flush(item.timestamp);
      const planes = bufferPlanes(item.buffer);
      const rate = item.buffer.sampleRate;
      let frame = 0;
      while (frame < item.buffer.length) {
        const at = item.timestamp + frame / rate;
        if (at >= chunkStart + chunkSeconds) { await flush(at); continue; }
        const framesLeft = Math.min(item.buffer.length - frame, Math.ceil((chunkStart + chunkSeconds - at) * rate));
        const converted = planesForAsr(planes.map(plane => plane.subarray(frame, frame + framesLeft)), rate);
        mixIntoMono(current, converted.planes, converted.rate, at - chunkStart);
        frame += framesLeft;
      }
    }
    signal.throwIfAborted();
    if (!decoded) throw new Error("No readable audio was found.");
    await flush(duration);
    const tailSeconds = Math.min(chunkSeconds, duration - chunkStart);
    // Keep even a short tail: dropping up to 50 ms can clip the last word.
    if (tailSeconds > 1e-6) {
      chunks++;
      await onChunk(current.slice(0, Math.ceil(tailSeconds * ASR_SAMPLE_RATE)), chunkStart);
    }
    return chunks;
  } finally { signal.removeEventListener("abort", abort); input.dispose(); }
}

export async function streamStudioAudioChunks(
  file: File,
  duration: number,
  signal: AbortSignal,
  chunkSeconds: number,
  onChunk: (blob: Blob, offsetSeconds: number) => void | Promise<void>,
  trackIndex = 0,
): Promise<number> {
  return streamStudioSampleChunks(file, duration, signal, chunkSeconds, async (samples, offset) => {
    await onChunk(pcmWave(samples), offset);
  }, trackIndex);
}
