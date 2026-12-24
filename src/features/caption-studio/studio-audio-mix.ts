/** Local PCM processing. Index music by the edited output sample clock, never
 * by wall-clock or input timestamps; the same mix works across cut boundaries. */
export type StudioMusic = { buffer: AudioBuffer; name: string };
export type StudioAudioSettings = {
  fadeIn?: number;
  fadeOut?: number;
  seconds?: number;
  silent?: boolean;
  replace?: boolean;
  duck?: boolean;
  fade?: number;
  music: StudioMusic | null;
  musicVolume: number;
  loopMusic: boolean;
  noiseReduction: number;
  levelLoudness: boolean;
};
export const DEFAULT_STUDIO_AUDIO: StudioAudioSettings = {
  music: null,
  musicVolume: 0.18,
  loopMusic: true,
  noiseReduction: 0,
  levelLoudness: false,
};
export function hasStudioAudioEdits(settings: StudioAudioSettings) {
  return (
    !!(
      settings.silent ||
      (settings.fadeIn ?? 0) > 0 ||
      (settings.fadeOut ?? 0) > 0
    ) ||
    !!(settings.music && (settings.replace || settings.musicVolume > 0)) ||
    settings.noiseReduction > 0 ||
    settings.levelLoudness
  );
}
const nonNegative = (value: number | undefined) =>
  value !== undefined && Number.isFinite(value) && value > 0 ? value : 0;
type AudioLayout = { rate: number; channels: number; primary: boolean };
const clamp = (x: number, min: number, max: number) =>
  Math.min(max, Math.max(min, x));

function musicSample(channel: Float32Array, frame: number, wrap: boolean) {
  if (frame < 0 || frame >= channel.length) return 0;
  const base = Math.floor(frame),
    next = base + 1 < channel.length ? base + 1 : wrap ? 0 : base;
  return channel[base] + (frame - base) * (channel[next] - channel[base]);
}

/** Channel linked controls preserve the stereo image. The compressor seeks
 * consistent short-term level within a bounded gain range; this is not LUFS
 * normalization, source separation, or an AI voice restoration model. */
export function createStudioAudioProcessor(
  settings: StudioAudioSettings,
  layout: AudioLayout,
) {
  const { rate, channels, primary } = layout;
  if (
    !Number.isFinite(rate) ||
    rate <= 0 ||
    !Number.isInteger(channels) ||
    channels < 1 ||
    channels > 32
  )
    throw new Error("Unsupported audio track layout.");
  const amount = clamp(settings.noiseReduction || 0, 0, 1),
    volume = clamp(settings.musicVolume || 0, 0, 1);
  const music = primary && volume > 0 ? settings.music?.buffer : undefined;
  const musicChannels = music
    ? Array.from({ length: Math.min(2, music.numberOfChannels) }, (_, i) =>
        music.getChannelData(i),
      )
    : [];
  const musicDuration = music?.length ?? 0,
    musicStep = music ? music.sampleRate / rate : 0;
  const fadeFrames = music
    ? Math.min(
        Math.floor(music.sampleRate * 0.025),
        Math.floor(musicDuration / 8),
      )
    : 0;
  const loop = settings.loopMusic;
  const loopLength = musicDuration - fadeFrames;
  const lowCoefficient = Math.exp((-2 * Math.PI * (48 + 24 * amount)) / rate);
  const follow = (ms: number) => 1 - Math.exp(-1000 / (rate * ms));
  const attack = follow(8),
    release = follow(85),
    gateAttack = follow(5),
    gateRelease = follow(95);
  const fastGain = follow(35),
    slowGain = follow(400);
  const threshold = 10 ** ((-52 + 20 * amount) / 20),
    minimumGate = 10 ** (-(14 + 20 * amount) / 20);
  // State belongs to one source track, including channel history.
  const priorInput = new Float32Array(channels),
    priorFiltered = new Float32Array(channels);
  let rmsSq = 0,
    duckRmsSq = 0,
    gate = 1,
    gain = 1;
  const musicFade = nonNegative(settings.fade),
    fadeInSeconds = nonNegative(settings.fadeIn),
    fadeOutSeconds = nonNegative(settings.fadeOut),
    totalSeconds =
      settings.seconds !== undefined &&
      Number.isFinite(settings.seconds) &&
      settings.seconds > 0
        ? settings.seconds
        : undefined;
  const work = new Float32Array(channels);

  function backingAt(index: number, frames: number) {
    if (!music || musicDuration <= 0) return 0;
    const point = frames * musicStep;
    if (!loop && point >= musicDuration) return 0;
    let position = point;
    if (loop && point >= musicDuration)
      position =
        fadeFrames + ((point - musicDuration) % Math.max(1, loopLength));
    const channel = musicChannels[index] ?? musicChannels[0];
    let value = musicSample(channel, position, false);
    if (fadeFrames > 0 && position >= musicDuration - fadeFrames) {
      const fade = (position - (musicDuration - fadeFrames)) / fadeFrames;
      value =
        (1 - fade) * value +
        (loop
          ? fade *
            musicSample(channel, position - (musicDuration - fadeFrames), false)
          : 0);
    }
    const fadeIn = fadeFrames > 0 ? Math.min(1, point / fadeFrames) : 1;
    // "Music fade" fades in at the start and out at whichever ends first:
    // the music itself (when not looping) or the edited video. Looping or
    // longer-than-video music previously never faded out at the video end.
    const edge = musicFade
      ? Math.max(
          0,
          Math.min(
            1,
            point / music.sampleRate / musicFade,
            loop
              ? 1
              : (musicDuration - point) / music.sampleRate / musicFade,
            totalSeconds === undefined
              ? 1
              : (totalSeconds - frames / rate) / musicFade,
          ),
        )
      : 1;
    return value * volume * fadeIn * edge;
  }
  function render(
    planes: Float32Array[],
    outputStartFrame: number,
    sourceMask?: Float32Array,
  ) {
    if (
      planes.length !== channels ||
      !planes.length ||
      planes.some((channel) => channel.length !== planes[0].length)
    )
      throw new Error("Audio layout changed during processing.");
    if (settings.replace && settings.music && !music) {
      for (const plane of planes) plane.fill(0);
      return;
    }
    if (settings.silent && !music) {
      for (const p of planes) p.fill(0);
      return;
    }
    if (
      !fadeInSeconds &&
      !fadeOutSeconds &&
      !amount &&
      !settings.levelLoudness &&
      !music
    ) {
      if (sourceMask)
        for (const plane of planes)
          for (let i = 0; i < plane.length; i++) plane[i] *= sourceMask[i];
      return;
    }
    for (let i = 0; i < planes[0].length; i++) {
      let sum = 0;
      for (let c = 0; c < channels; c++) {
        let sample = planes[c][i];
        if (amount) {
          const filtered =
            lowCoefficient * (priorFiltered[c] + sample - priorInput[c]);
          priorInput[c] = sample;
          priorFiltered[c] = filtered;
          sample = sample + (filtered - sample) * Math.min(1, amount * 2);
        }
        work[c] = sample;
        sum += sample * sample;
      }
      const energy = sum / channels;
      rmsSq += (energy - rmsSq) * (energy > rmsSq ? attack : release);
      const rms = Math.sqrt(Math.max(0, rmsSq));
      // Ducking must react to speech the listener can actually hear: not to
      // audio muted by the A1/silent toggle, replaced by music, or masked
      // out by a cut/gap (sourceMask).
      const maskValue = sourceMask?.[i] ?? 1,
        audible =
          settings.silent || (settings.replace && settings.music)
            ? 0
            : Number.isFinite(maskValue)
              ? maskValue
              : 0,
        duckEnergy = energy * audible * audible;
      duckRmsSq +=
        (duckEnergy - duckRmsSq) * (duckEnergy > duckRmsSq ? attack : release);
      const duckRms = Math.sqrt(Math.max(0, duckRmsSq));
      if (amount) {
        const openness = clamp(
          (rms - threshold * 0.5) / (threshold * 1.5),
          0,
          1,
        );
        const target =
          minimumGate +
          (1 - minimumGate) * openness * openness * (3 - 2 * openness);
        gate += (target - gate) * (target > gate ? gateAttack : gateRelease);
      }
      if (settings.levelLoudness) {
        const openness = clamp((rms - 0.008) / 0.035, 0, 1);
        // Do not raise silent/quiet noise; cap boosts and gently reduce loud sections.
        const wanted =
          1 + openness * (clamp(0.125 / Math.max(rms, 0.001), 0.32, 2.65) - 1);
        gain += (wanted - gain) * (wanted < gain ? fastGain : slowGain);
      }
      let left = 0,
        right = 0;
      if (music) {
        left = backingAt(0, outputStartFrame + i);
        right =
          musicChannels.length > 1 ? backingAt(1, outputStartFrame + i) : left;
      }
      for (let c = 0; c < channels; c++) {
        const bed =
          channels === 1
            ? (left + right) * 0.5
            : c === 0
              ? left
              : c === 1
                ? right
                : 0;
        const t = (outputStartFrame + i) / rate;
        const edge = Math.max(
          0,
          Math.min(
            1,
            fadeInSeconds ? t / fadeInSeconds : 1,
            fadeOutSeconds
              ? ((totalSeconds ?? Infinity) - t) / fadeOutSeconds
              : 1,
          ),
        );
        const original =
          settings.silent || (settings.replace && settings.music)
            ? 0
            : work[c] * edge * gate * gain * audible;
        const mixed =
            original +
            bed *
              (settings.duck && !settings.replace
                ? 1 - 0.78 * clamp((duckRms - 0.008) / 0.045, 0, 1)
                : 1),
          max = 0.93;
        const amplitude = Math.abs(mixed);
        const limited =
          amplitude <= max
            ? mixed
            : Math.sign(mixed) *
              (max + (1 - max) * Math.tanh((amplitude - max) / (1 - max)));
        planes[c][i] = limited;
      }
    }
  }
  function process(
    buffer: AudioBuffer,
    outputStartFrame: number,
    sourceMask?: Float32Array,
  ) {
    if (buffer.sampleRate !== rate)
      throw new Error("Audio sample rate changed during processing.");
    render(
      Array.from({ length: buffer.numberOfChannels }, (_, c) =>
        buffer.getChannelData(c),
      ),
      outputStartFrame,
      sourceMask,
    );
    return buffer;
  }
  function empty(length: number, outputStartFrame: number) {
    return process(
      new AudioBuffer({ length, numberOfChannels: channels, sampleRate: rate }),
      outputStartFrame,
    );
  }
  return { render, process, empty };
}
