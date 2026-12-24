import { ASR_SAMPLE_RATE, mixIntoMono } from "../local-asr/asr-core.ts";

export function pcmWave(samples: Float32Array): Blob {
  if (!samples.length) throw new Error("No audio samples to encode.");
  const buffer = new ArrayBuffer(44 + samples.length * 2), view = new DataView(buffer);
  function text(offset: number, value: string) { for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i)); }
  text(0, "RIFF"); view.setUint32(4, buffer.byteLength - 8, true); text(8, "WAVE"); text(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, ASR_SAMPLE_RATE, true); view.setUint32(28, ASR_SAMPLE_RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) { if (!Number.isFinite(samples[i])) throw new Error("The audio contains invalid samples."); const value = Math.max(-1, Math.min(1, samples[i])); view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true); }
  return new Blob([buffer], { type: "audio/wav" });
}

/** Decode audio buffers, never video frames or the complete compressed file. */
export async function extractStudioSamples(file: File, duration: number, signal: AbortSignal, _maxSeconds?: number, trackIndex = 0): Promise<Float32Array> {
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("This video has no readable duration.");
  signal.throwIfAborted();
  const { Input, BlobSource, ALL_FORMATS, AudioBufferSink } = await import("mediabunny");
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const abort = () => input.dispose(); signal.addEventListener("abort", abort, { once: true });
  try {
    const track = (await input.getAudioTracks())[trackIndex] ?? await input.getPrimaryAudioTrack();
    if (!track || !await track.canDecode()) throw new Error("This video has no supported audio track.");
    const samples = new Float32Array(Math.ceil(duration * ASR_SAMPLE_RATE)); let decoded = 0;
    for await (const item of new AudioBufferSink(track).buffers()) {
      signal.throwIfAborted();
      if (!Number.isFinite(item.timestamp) || item.timestamp + item.duration > duration + .15) throw new Error("The audio exceeds the video's timeline.");
      mixIntoMono(samples, Array.from({ length: item.buffer.numberOfChannels }, (_, i) => item.buffer.getChannelData(i)), item.buffer.sampleRate, item.timestamp);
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
    const allTracks = await input.getAudioTracks(), tracks = allTracks[trackIndex] ? [allTracks[trackIndex]] : allTracks.slice(0,1), result = new Float32Array(Math.ceil(duration*100));
    if (!tracks.length) throw new Error("This video has no audio track to scan.");
    for (let trackId=0; trackId<tracks.length; trackId++) {
      let totals: Float64Array[] = [], counts = new Uint32Array(result.length), seen = false;
      for await (const { buffer, timestamp } of new AudioBufferSink(tracks[trackId]).buffers()) {
        signal.throwIfAborted();
        seen=true;
        if (!totals.length) totals=Array.from({length:buffer.numberOfChannels},()=>new Float64Array(result.length));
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
    const track = (await input.getAudioTracks())[trackIndex] ?? await input.getPrimaryAudioTrack();
    if (!track || !await track.canDecode()) throw new Error("This video has no supported audio track.");
    for await (const item of new AudioBufferSink(track).buffers()) {
      signal.throwIfAborted();
      if (!Number.isFinite(item.timestamp)) throw new Error("The audio timeline is unreadable.");
      decoded = true;
      await flush(item.timestamp);
      const planes = Array.from({ length: item.buffer.numberOfChannels }, (_, i) => item.buffer.getChannelData(i));
      const rate = item.buffer.sampleRate;
      let frame = 0;
      while (frame < item.buffer.length) {
        const at = item.timestamp + frame / rate;
        if (at >= chunkStart + chunkSeconds) { await flush(at); continue; }
        const framesLeft = Math.min(item.buffer.length - frame, Math.ceil((chunkStart + chunkSeconds - at) * rate));
        mixIntoMono(current, planes.map(plane => plane.subarray(frame, frame + framesLeft)), rate, at - chunkStart);
        frame += framesLeft;
      }
    }
    signal.throwIfAborted();
    if (!decoded) throw new Error("No readable audio was found.");
    await flush(duration);
    const tailSeconds = Math.min(chunkSeconds, duration - chunkStart);
    if (tailSeconds > 0.05) {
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
