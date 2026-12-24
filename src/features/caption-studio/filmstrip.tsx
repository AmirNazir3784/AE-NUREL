import { useEffect, useRef, useState } from "react";
import { projectToSource, type SequenceView } from "./studio-sequence";
import skin from "./appearance.module.css";

// Decode small source previews once. Reordering and zoom only remap the canvas.
export function Filmstrip({
  file,
  view,
  width,
  duration,
}: {
  file: File;
  view: SequenceView;
  width: number;
  duration: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [frames, setFrames] = useState<HTMLCanvasElement[]>([]);
  useEffect(() => {
    let closed = false,
      dispose = () => {};
    async function read() {
      const { Input, BlobSource, ALL_FORMATS, CanvasSink } =
        await import("mediabunny");
      if (closed) return;
      const input = new Input({
        source: new BlobSource(file),
        formats: ALL_FORMATS,
      });
      dispose = () => input.dispose();
      try {
        const track = await input.getPrimaryVideoTrack();
        if (!track || closed) return;
        const n = Math.min(48, Math.max(12, Math.ceil(duration / 500)));
        const sink = new CanvasSink(track, {
          width: 128,
          height: 72,
          fit: "cover",
          poolSize: 1,
        });
        const list: HTMLCanvasElement[] = [];
        for await (const f of sink.canvasesAtTimestamps(
          Array.from(
            { length: n },
            (_, i) => (duration * (i + 0.5)) / n / 1000,
          ),
        )) {
          if (closed) return;
          const c = document.createElement("canvas");
          c.width = 128;
          c.height = 72;
          if (f) c.getContext("2d")?.drawImage(f.canvas, 0, 0);
          list.push(c);
          if (list.length === n) setFrames(list);
        }
      } finally {
        dispose();
      }
    }
    void read().catch(() => {});
    return () => {
      closed = true;
      dispose();
    };
  }, [file, duration]);
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !frames.length) return;
    const count = Math.max(1, Math.ceil(width / 74)),
      step = canvas.width / count;
    for (let i = 0; i < count; i++) {
      const source = projectToSource(view, ((i + 0.5) * view.duration) / count);
      const image =
        frames[
          Math.min(
            frames.length - 1,
            Math.floor((source / duration) * frames.length),
          )
        ];
      if (image)
        ctx.drawImage(image, Math.round(i * step), 0, Math.ceil(step), 72);
    }
  }, [view, frames, width, duration]);
  return (
    <canvas
      className={skin.film}
      data-ready={!!frames.length}
      ref={ref}
      width={Math.min(8192, Math.ceil(width * 1.5))}
      height={72}
      aria-hidden
    />
  );
}
