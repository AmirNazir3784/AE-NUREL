"use client";
import {
  AudioLines,
  Subtitles,
  Film,
  Layers,
  PanelLeft,
  PanelBottom,
  Upload,
  Keyboard,
  CircleHelp,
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
  burn,
  onShortcuts,
}: {
  go: Go;
  manual: () => void;
  burn: boolean;
  onShortcuts?: () => void;
}) {
  const store = useStudioStore();
  const tabs = store.activeToolTab;
  const [dock, setDock] = useDomain(store.timelineState.dock);
  const [section] = useDomain(tabs.section),
    [tool] = useDomain(tabs.tool),
    [closed] = useDomain(tabs.collapsed);
  const active = closed
    ? ""
    : tool === "cleanup"
        ? "audio"
        : tool === "visuals" || section === "cuts"
          ? "layers"
          : section === "publish"
            ? "style"
            : section;
  return (
    <nav aria-label="Editing categories" className={g.rail + " " + css.rail}>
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
      <button
        type="button"
        aria-pressed={dock}
        title={dock ? "Hide timeline" : "Show timeline"}
        onClick={() => setDock(!dock)}
      >
        <PanelBottom />
        Timeline
      </button>
      {!burn && onShortcuts && (
        <button onClick={onShortcuts} title="Keyboard shortcuts and tool search (Ctrl K)">
          <Keyboard />
          Shortcuts
        </button>
      )}
      <button onClick={() => (closed ? go(section, tool) : manual())}>
        <PanelLeft />
        {closed ? "Open" : "Hide"}
      </button>
      <a href="/help" title="Help">
        <CircleHelp />
        Help
      </a>
    </nav>
  );
}
export function DrawerTabs({ go, burn }: { go: Go; burn: boolean }) {
  const store = useStudioStore();
  const tabs = store.activeToolTab;
  const [dock, setDock] = useDomain(store.timelineState.dock);
  const [section] = useDomain(tabs.section),
    [tool] = useDomain(tabs.tool),
    [style] = useDomain(tabs.styles); void style;
  const overlay =
    tool === "visuals" || section === "layers" || section === "cuts";
  if (!overlay) return null;
  return (
    <div className={skin.tabs}>
      {overlay ? (
        <>
          <button
            aria-pressed={tool === "visuals"}
            title="Images and emoji popups"
            onClick={() => go("video", "visuals")}
          >
            Images
          </button>
          <button
            aria-pressed={section === "layers"}
            title="Face and object blur"
            onClick={() => go("layers")}
          >
            Blur
          </button>
          <button
            aria-pressed={section === "cuts"}
            title="Transitions and replace picture"
            onClick={() => go("cuts")}
          >
            Transitions
          </button>
        </>
      ) : null}
    </div>
  );
}
export function ExportButton({ open }: { open: () => void }) {
  return (
    <div className={css.export}>
      <button
        type="button"
        className="button button-primary"
        aria-label="Export"
        onClick={open}
      >
        <Upload size={15} /> Export
      </button>
    </div>
  );
}
