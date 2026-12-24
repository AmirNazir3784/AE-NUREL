import type { VideoFraming } from "./studio-framing";
import { trackRegion } from "./object-track";
import skin from "./appearance.module.css";
import { useEffect, useRef, useState } from "react";
import { replacement, type Finish, type Mask } from "./social-effects";
import type { SequenceView } from "./studio-sequence";
import css from "./guide.module.css";
export function Finishing({
  file,
  shape,
  framing,
  pause,
  fx,
  view,
  time,
  change,
  mode,
  disabled,
  seek,
}: {
  file: File;
  shape: number;
  framing: VideoFraming;
  pause: () => void;
  fx: Finish;
  view: SequenceView;
  time: number;
  change: (fx: Finish) => void;
  mode: "layers" | "cuts";
  disabled: boolean;
  seek: (s: number) => void;
}) {
  const [message, report] = useState(""),
    [loading, setLoading] = useState(false);
  const live = useRef({ view, fx, disabled });
  live.current = { view, fx, disabled };
  const m = fx.mask,
    slot = view.slots.find(
      (s) => time >= s.output && time < s.output + s.end - s.start,
    );
  const [tracking, progress] = useState<number | null>(null);
  const controller = useRef<AbortController | null>(null);
  // Tracking only depends on the mask box/timing, the cuts, the framing and
  // any replacement picture. Editing strength, type, shape, feather or the
  // transition mid-track must not silently abort it.
  const trackKey = m
    ? JSON.stringify([
        view.kept,
        view.duration,
        framing,
        m.start,
        m.end,
        m.x,
        m.y,
        m.w,
        m.h,
        fx.insert?.name,
        fx.insert?.start,
        fx.insert?.end,
        fx.look,
        fx.clips,
      ])
    : "";
  const trackedKey = useRef(trackKey);
  useEffect(() => {
    if (trackedKey.current !== trackKey) {
      trackedKey.current = trackKey;
      controller.current?.abort();
    }
  }, [trackKey]);
  useEffect(() => () => controller.current?.abort(), []);
  function update(patch: Partial<Mask>) {
    if (!m) return;
    const next = { ...m, ...patch };
    if (
      Object.keys(patch).some((k) => !["strength", "mode", "shape", "feather"].includes(k))
    ) {
      next.path = undefined;
      next.signature = undefined;
      next.lost = undefined;
    }
    next.w = Math.min(100, Math.max(4, next.w));
    next.h = Math.min(100, Math.max(4, next.h));
    next.x = Math.max(0, Math.min(next.x, 100 - next.w));
    next.y = Math.max(0, Math.min(next.y, 100 - next.h));
    next.toX = Math.max(0, Math.min(next.toX, 100 - next.w));
    next.toY = Math.max(0, Math.min(next.toY, 100 - next.h));
    change({ ...fx, mask: next });
  }
  async function run() {
    if (!m) return;
    pause();
    seek(m.start / 1000);
    report("");
    progress(0);
    const job = new AbortController();
    controller.current = job;
    try {
      const result = await trackRegion(
        file,
        view,
        fx,
        framing,
        shape,
        job.signal,
        progress,
      );
      const now = live.current,
        current = now.fx.mask;
      if (!job.signal.aborted && !now.disabled && current)
        // Merge into the latest edit so strength/type/transition changes
        // made while tracking are kept, not overwritten by the snapshot.
        change({ ...now.fx, mask: { ...current, ...result } });
    } catch (e) {
      if (!job.signal.aborted)
        report(
          e instanceof Error &&
            /^(Select|Try|Choose|Track |Could not follow)/.test(e.message)
            ? e.message
            : "Tracking stopped. Review the mask or choose a shorter section.",
        );
    } finally {
      progress(null);
    }
  }
  async function replace(file?: File) {
    if (!file || !slot) return;
    report("");
    setLoading(true);
    try {
      const insert = await replacement(
        file,
        slot.output,
        slot.output + slot.end - slot.start,
      );
      if (
        live.current.view !== view ||
        live.current.fx.insert !== fx.insert ||
        live.current.disabled
      ) {
        insert.dispose();
        report("The edit changed. Choose your clip again.");
        return;
      }
      // A blur/transition edit in the other panel while the clip opened
      // does not move this slot; keep it instead of rejecting the clip.
      change({ ...live.current.fx, insert });
    } catch {
      report("Choose a playable video or a PNG, JPEG or WebP image.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <fieldset className={css.form} disabled={disabled || loading}>
      {mode === "cuts" ? (
        <>
          <h3>Transitions between clips</h3>
          <p>
            {view.slots.length < 2
              ? "Split a clip first."
              : view.slots.length -
                1 +
                (view.slots.length === 2 ? " cut" : " cuts")}
          </p>
          <div className={css.transitionTray} role="group" aria-label="Transitions">
            <span className={css.transitionHead}>TRANSITIONS</span>
            <div className={css.transitionGrid}>
              {([["dissolve","Fade to White"],["zoom","Smooth Zoom"],["push","Push Right"],["fade-black","Fade to Black"],["glitch","Glitch Wipe"]] as const).map(([id,label]) => (
                <button key={id} type="button" className={css.transitionCard} data-kind={id}
                  aria-pressed={!!fx.fade && (fx.transition ?? "fade-black") === id}
                  onClick={() => change({ ...fx, fade: fx.fade || 400, transition: id, tone: id === "dissolve" ? "White" : "Black" })}>
                  <span className={css.transitionThumb} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
              <button type="button" className={css.transitionCard} data-kind="none" aria-pressed={!fx.fade}
                onClick={() => change({ ...fx, fade: 0, transition: undefined })}>
                <span className={css.transitionThumb} aria-hidden="true" />
                <span>None</span>
              </button>
            </div>
          </div>
          {!!fx.fade && (
            <label>
              Duration {(fx.fade / 1000).toFixed(1)} s
              <input
                type="range"
                min="200"
                max="2000"
                step="100"
                value={fx.fade}
                onChange={(e) => change({ ...fx, fade: +e.target.value })}
              />
            </label>
          )}
          <h4 className={css.groupHead}>Replace picture</h4>
          <p>Swap the picture for the current clip. This is separate from transitions; original sound stays.</p>
          <details>
            <summary data-setting="replace">Choose replacement clip or image</summary>
            <p>
              {slot
                ? "Clip " +
                  (slot.output / 1000).toFixed(2) +
                  " – " +
                  ((slot.output + slot.end - slot.start) / 1000).toFixed(2) +
                  " s"
                : "Move into a clip first."}{" "}
              Split at both ends to replace a shorter section. Original sound
              stays.
            </p>
            <input
              aria-label="Replace clip"
              type="file"
              accept="video/*,image/png,image/jpeg,image/webp"
              disabled={!slot}
              onChange={(e) => {
                void replace(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            {loading && <p role="status">Opening clip…</p>}
            {message && <p role="alert">{message}</p>}
            {fx.insert && (
              <>
                <p>
                  {fx.insert.name} from {(fx.insert.start / 1000).toFixed(2)} to{" "}
                  {(fx.insert.end / 1000).toFixed(2)} s. A short clip holds its
                  last frame.
                </p>
                <button onClick={() => change({ ...fx, insert: undefined })}>
                  Restore picture
                </button>
              </>
            )}
          </details>
        </>
      ) : (
        <>
          <h3>Face &amp; object blur</h3>
          {!m ? (
            <>
              <p>Pause where the blur should start.</p>
              <button
                data-cta
                disabled={time >= view.duration}
                onClick={() => {
                  pause();
                  change({
                    ...fx,
                    mask: {
                      start: Math.floor(time),
                      end: view.duration,
                      x: 35,
                      y: 30,
                      w: 30,
                      h: 30,
                      toX: 35,
                      toY: 30,
                      mode: "Blur",
                      strength: 45,
                      feather: 20,
                    },
                  });
                }}
              >
                Add blur here
              </button>
            </>
          ) : (
            <>
              <h4 className={css.groupHead}>Blur Properties</h4>
              <label>
                Type
                <select
                  aria-label="Blur type"
                  value={m.mode}
                  onChange={(e) => update({ mode: e.target.value as Mask["mode"] })}
                >
                  <option value="Blur">Gaussian</option>
                  <option value="Pixelate">Pixelate</option>
                  <option value="Cover">Cover</option>
                </select>
              </label>
              {m.path && <p role="status">[Face Blur - Tracked]</p>}
              {!m.path && (
                <p>
                  Drag the box over your subject. Use the corner to resize it.
                </p>
              )}
              {m.path && (
                <p role="status">
                  {m.lost != null
                    ? "Lost at " +
                      (m.lost / 1000).toFixed(2) +
                      " s. The remaining masked interval has a solid full-frame cover."
                    : "Motion applied. Review the whole path before sharing."}
                </p>
              )}
              {m.path && (
                <button
                  onClick={() => {
                    update({
                      path: undefined,
                      lost: undefined,
                      signature: undefined,
                    });
                    seek(m.start / 1000);
                  }}
                >
                  Reset tracking
                </button>
              )}
              <h4 className={css.groupHead}>Tracking</h4>
              {tracking === null ? (
                <button data-cta onClick={run}>
                  {m.path ? "Track again" : "Track face or object"}
                </button>
              ) : (
                <>
                  <progress value={tracking} max="100" />
                  <button onClick={() => controller.current?.abort()}>
                    Cancel tracking ({tracking}%)
                  </button>
                </>
              )}
              {message && <p role="alert">{message}</p>}
              <h4 className={css.groupHead}>Appearance</h4>
              <label>
                Shape
                <select
                  aria-label="Shape"
                  value={m.shape ?? "Rectangle"}
                  onChange={(e) =>
                    update({ shape: e.target.value as Mask["shape"] })
                  }
                >
                  <option>Rectangle</option>
                  <option>Oval</option>
                </select>
              </label>
              {m.mode !== "Cover" && (
                <>
                  <label>
                    Strength {m.strength ?? 45}%
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={m.strength ?? 45}
                      onChange={(e) => update({ strength: +e.target.value })}
                    />
                  </label>
                  <label>
                    Feather {m.feather ?? 20}%
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={m.feather ?? 20}
                      onChange={(e) => update({ feather: +e.target.value })}
                    />
                  </label>
                </>
              )}
              <h4 className={css.groupHead}>Timing</h4>
              <div className={skin.bar}>
                <button
                  disabled={time >= m.end}
                  onClick={() => update({ start: Math.floor(time) })}
                >
                  Start here
                </button>
                <button
                  disabled={time <= m.start}
                  onClick={() => update({ end: Math.ceil(time) })}
                >
                  End here
                </button>
              </div>
              <button onClick={() => seek(m.start / 1000)}>
                Review {(m.start / 1000).toFixed(2)} –{" "}
                {(m.end / 1000).toFixed(2)} s
              </button>
              <details>
                <summary>Size and manual motion</summary>
                {(["w", "h", "x", "y", "toX", "toY"] as const).map((k, i) => (
                  <label key={k}>
                    {
                      [
                        "Width",
                        "Height",
                        "Start left",
                        "Start top",
                        "End left",
                        "End top",
                      ][i]
                    }{" "}
                    {m[k]}%
                    <input
                      type="range"
                      min={i < 2 ? 4 : 0}
                      max={i < 2 ? 100 : 100 - (i % 2 ? m.h : m.w)}
                      value={m[k]}
                      onChange={(e) => update({ [k]: +e.target.value })}
                    />
                  </label>
                ))}
              </details>
              <p>
                Tracking follows the selected pixels. Check fast movement and
                obstructions. Use Cover for sensitive details.
              </p>
              <button onClick={() => change({ ...fx, mask: undefined })}>
                Remove mask
              </button>
            </>
          )}
        </>
      )}
      {(m || fx.insert) && <p>Check blur and replacement timing after cuts.</p>}
    </fieldset>
  );
}
