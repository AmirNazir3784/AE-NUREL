import { useEffect, useRef, useState } from "react";
import { extractStudioSamples, pcmWave } from "./studio-audio";
import css from "./guide.module.css";
import frameCss from "./framing.module.css";
import type { Finish } from "./social-effects";

export function SourceTools({
  file,
  duration,
  audio = false,
  disabled,
  split,
  seek,
  onClipMaker,
}: {
  file: File;
  duration: number;
  audio?: boolean;
  disabled: boolean;
  split?: (at: number[]) => void;
  seek?: (ms: number) => void;
  onClipMaker?: () => void;
}) {
  const [progress, update] = useState<number | null>(null),
    [error, report] = useState(""),
    [points, set] = useState<number[] | null>(null);
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  async function run() {
    const c = new AbortController();
    job.current = c;
    update(0);
    report("");
    try {
      if (audio) {
        const samples = await extractStudioSamples(file, duration, c.signal);
        c.signal.throwIfAborted();
        const a = document.createElement("a");
        a.download = file.name.replace(/\.[^.]+$/, "") + "-voice.wav";
        a.href = URL.createObjectURL(pcmWave(samples));
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        return;
      }
      const { Input, BlobSource, ALL_FORMATS, CanvasSink } =
        await import("mediabunny");
      c.signal.throwIfAborted();
      const input = new Input({
        formats: ALL_FORMATS,
        source: new BlobSource(file),
      });
      c.signal.addEventListener("abort", () => input.dispose(), { once: true });
      try {
        const video = await input.getPrimaryVideoTrack();
        if (!video) throw Error();
        const sink = new CanvasSink(video, {
          width: 32,
          height: 18,
          fit: "fill",
          poolSize: 1,
        });
        const count = Math.ceil(duration * 5),
          times = Array.from({ length: count }, (_, i) => i / 5);
        let prev: Uint8ClampedArray | undefined,
          i = 0;
        const cuts: number[] = [];
        for await (const f of sink.canvasesAtTimestamps(times)) {
          c.signal.throwIfAborted();
          const at = times[i++] * 1000;
          if (!f) continue;
          const data = f.canvas
            .getContext("2d")!
            .getImageData(0, 0, 32, 18).data;
          if (prev) {
            let diff = 0;
            for (let j = 0; j < data.length; j++)
              if (j % 4 !== 3) diff += Math.abs(prev[j] - data[j]);
            if (
              diff / (32 * 18 * 3) > 46 &&
              at - (cuts.at(-1) ?? 0) >= 500 &&
              duration * 1000 - at >= 200 &&
              cuts.length < 200
            )
              cuts.push(at);
          }
          prev = data;
          update(Math.floor((i / count) * 100));
        }
        c.signal.throwIfAborted();
        set(cuts);
      } finally {
        input.dispose();
      }
    } catch {
      if (!c.signal.aborted)
        report(
          audio
            ? "Could not read this audio. Try another clip."
            : "Could not check scenes. Split at the playhead instead.",
        );
    } finally {
      if (job.current === c) {
        job.current = null;
        update(null);
      }
    }
  }
  if (duration > 120)
    return (
      <div className={frameCss.panel}>
        <div className={frameCss.head}>
          <strong className={frameCss.headTitle}>
            {audio ? "Original audio" : "Scene detection"}
          </strong>
          <span className={frameCss.badge}>&gt; 2 min video</span>
        </div>
        <div className={frameCss.noteCard}>
          <p>
            {audio
              ? "Trim under 2 min in Clip maker to extract its voice."
              : "Trim under 2 min in Clip maker to auto-detect cuts."}
          </p>
          {onClipMaker && (
            <button
              type="button"
              className={frameCss.clipLink}
              disabled={disabled}
              onClick={onClipMaker}
            >
              Clip maker <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </div>
    );
  return (
    <div className={`${css.form} ${frameCss.panel}`}>
      <div className={frameCss.head}>
        <strong className={frameCss.headTitle}>
          {audio ? "Original audio" : "Scene detection"}
        </strong>
      </div>
      <p className={frameCss.helper}>
        {audio
          ? "Download the source voice as a mono WAV file."
          : "Find likely cuts automatically, then split the timeline at them."}
      </p>
      {progress === null ? (
        <button
          data-setting={audio ? "extract" : "scenes"}
          disabled={disabled}
          onClick={() => void run()}
        >
          {audio ? "Extract original audio (mono WAV)" : "Find scene changes"}
        </button>
      ) : (
        <button onClick={() => job.current?.abort()}>
          {audio ? "Reading audio" : progress + "% scanned"} / Cancel
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {points && (
        <>
          <p>
            {points.length} possible scene changes. Samples every 0.2 s. Check
            each before splitting.
          </p>
          {!!points.length && (
            <button disabled={disabled} onClick={() => split?.(points)}>
              Split at all matches
            </button>
          )}
          <div>
            {points.map((ms) => (
              <button disabled={disabled} key={ms} onClick={() => seek?.(ms)}>
                {(ms / 1000).toFixed(1)} s
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function Grade({
  value,
  change,
  disabled,
}: {
  value: Finish;
  change: (x: Finish) => void;
  disabled: boolean;
}) {
  const look = value.look ?? {
    zoom: 100,
    endZoom: 100,
    x: 50,
    y: 50,
    brightness: 100,
    contrast: 100,
    saturate: 100,
    flip: false,
  };
  const patch = (x: Partial<typeof look>) =>
    change({ ...value, look: { ...look, ...x } });
  const [color, setColor] = useState(false);
  return (
    <fieldset className={`${css.form} ${frameCss.panel}`} disabled={disabled}>
      <div className={frameCss.head}>
        <strong className={frameCss.headTitle}>Motion &amp; color</strong>
        <button
          type="button"
          className={frameCss.resetLink}
          disabled={!value.look}
          onClick={() => change({ ...value, look: undefined })}
        >
          Reset
        </button>
      </div>
      <div className={frameCss.tabs} role="group" aria-label="Motion or color">
        {["Motion", "Color"].map((name, i) => (
          <button
            key={name}
            data-setting={name}
            type="button"
            aria-pressed={color === !!i}
            onClick={() => setColor(!!i)}
          >
            {name}
          </button>
        ))}
      </div>
      {(
        [
          "zoom",
          "endZoom",
          "x",
          "y",
          "brightness",
          "contrast",
          "saturate",
        ] as const
      ).map(
        (k, i) =>
          color === i >= 4 && (
            <label key={k} className={frameCss.sliderRow}>
              <span className={frameCss.sliderHead}>
                <span>
                  {
                    [
                      "Start zoom",
                      "End zoom",
                      "Horizontal focus",
                      "Vertical focus",
                      "Brightness",
                      "Contrast",
                      "Saturation",
                    ][i]
                  }
                </span>
                <span className={frameCss.valuePill}>{look[k]}%</span>
              </span>
              <input
                type="range"
                min={i < 2 ? 100 : i === 4 || i === 5 ? 30 : 0}
                max={i < 2 ? 250 : i < 4 ? 100 : 200}
                value={look[k]}
                onChange={(e) => patch({ [k]: +e.target.value })}
              />
            </label>
          ),
      )}
      {!color && (
        <>
          <label className={frameCss.sliderRow}>
            <span className={frameCss.sliderHead}>
              <span>Opacity</span>
              <span className={frameCss.valuePill}>{look.opacity ?? 100}%</span>
            </span>
            <input
              type="range"
              min="0"
              max="100"
              value={look.opacity ?? 100}
              onChange={(e) => patch({ opacity: +e.target.value })}
            />
          </label>
          <button
            aria-pressed={look.flip}
            onClick={() => patch({ flip: !look.flip })}
          >
            {look.flip ? "Unflip" : "Flip horizontally"}
          </button>
        </>
      )}
    </fieldset>
  );
}
