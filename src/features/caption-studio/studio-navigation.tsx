"use client";
import { useRef, type ReactNode } from "react";
import {
  ScanLine,
  AudioLines,
  Subtitles,
  Film,
  Layers,
  PanelLeft,
  ChevronDown,
  Download,
  Smartphone,
  Video,
} from "lucide-react";
import {
  useStudioStore,
  useDomain,
  type InspectorGroup,
  type InspectorTool,
} from "./studio-store";
import css from "./studio-navigation.module.css";
import skin from "./appearance.module.css";
import g from "./guide.module.css";
type Go = (
  section: InspectorGroup,
  tool?: InspectorTool,
  mode?: "silence" | "filler" | "manual",
) => void;
export function Rail({
  go,
  manual,
  showGuide,
  burn,
}: {
  go: Go;
  manual: () => void;
  showGuide: () => void;
  burn: boolean;
}) {
  const tabs = useStudioStore().activeToolTab;
  const [section] = useDomain(tabs.section),
    [tool] = useDomain(tabs.tool),
    [guide] = useDomain(tabs.guide),
    [closed] = useDomain(tabs.collapsed);
  const active = closed
    ? ""
    : guide
      ? "guide"
      : tool === "cleanup"
        ? "audio"
        : tool === "visuals" || section === "cuts"
          ? "layers"
          : section === "publish"
            ? "style"
            : section;
  return (
    <nav aria-label="Editing categories" className={g.rail + " " + css.rail}>
      {!burn && (
        <button aria-pressed={active === "guide"} onClick={showGuide}>
          <ScanLine />
          Guide
        </button>
      )}
      {(
        [
          ["style", Subtitles, "Captions"],
          ["video", Film, "Video"],
          ["audio", AudioLines, "Audio"],
          ["layers", Layers, "Overlays"],
        ] as const
      ).map(([key, I, name]) =>
        burn && key !== "style" ? null : (
          <button
            key={key}
            aria-pressed={active === key}
            title={key === "layers" ? "Overlays and transitions" : name}
            onClick={() => go(key)}
          >
            <I />
            {name}
          </button>
        ),
      )}
      <button onClick={() => (closed ? go(section, tool) : manual())}>
        <PanelLeft />
        {closed ? "Open" : "Hide"}
      </button>
    </nav>
  );
}
export function DrawerTabs({ go, burn }: { go: Go; burn: boolean }) {
  const tabs = useStudioStore().activeToolTab;
  const [section] = useDomain(tabs.section),
    [tool] = useDomain(tabs.tool),
    [style, setStyle] = useDomain(tabs.styles);
  const overlay =
    tool === "visuals" || section === "layers" || section === "cuts";
  if (!overlay && section !== "style" && section !== "publish") return null;
  return (
    <div className={skin.tabs}>
      {overlay ? (
        <>
          <button
            aria-pressed={tool === "visuals"}
            onClick={() => go("video", "visuals")}
          >
            Images
          </button>
          <button
            aria-pressed={section === "layers"}
            onClick={() => go("layers")}
          >
            Blur
          </button>
          <button aria-pressed={section === "cuts"} onClick={() => go("cuts")}>
            Transitions
          </button>
        </>
      ) : (
        <>
          <button
            aria-pressed={section === "style" && !style}
            onClick={() => go("style")}
          >
            Transcript
          </button>
          <button
            aria-pressed={section === "style" && style}
            onClick={() => {
              go("style");
              setStyle(true);
            }}
          >
            Styles
          </button>
          {!burn && (
            <button
              aria-pressed={section === "publish"}
              onClick={() => go("publish", "translate")}
            >
              Translate
            </button>
          )}
        </>
      )}
    </div>
  );
}
export function ExportMenu({
  files,
  open,
  social,
  disabled,
  burn,
}: {
  files: ReactNode;
  open: () => void;
  social: () => void;
  disabled: boolean;
  burn: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  function close() {
    panel.current?.hidePopover();
  }
  return (
    <div className={css.export}>
      <button
        type="button"
        className="button button-primary"
        popoverTarget="studio-downloads"
        aria-label="Export"
      >
        Export <ChevronDown size={14} />
      </button>
      <div
        ref={panel}
        popover="auto"
        id="studio-downloads"
        className={css.pop}
        aria-label="Export options"
      >
        <button
          onClick={() => {
            close();
            open();
          }}
        >
          <Video size={18} />
          Video <small>MP4 or WebM</small>
        </button>
        {!burn && (
          <button
            disabled={disabled}
            onClick={() => {
              close();
              social();
            }}
          >
            <Smartphone size={18} />
            Reels & Shorts <small>9:16 · 1080p60</small>
          </button>
        )}
        {files || <p>Add captions to download SRT, VTT or TXT.</p>}
      </div>
    </div>
  );
}
