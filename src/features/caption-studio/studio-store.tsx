"use client";
import {
  createContext,
  useState,
  useContext,
  useSyncExternalStore,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { SequenceEdit } from "./studio-sequence";
import type { Cut } from "./studio-cleanup";
import type { EditorDocument } from "@/lib/subtitle-editor";

export type InspectorGroup =
  "style" | "audio" | "video" | "layers" | "cuts" | "export" | "publish";
export type InspectorTool =
  | ""
  | "cleanup"
  | "visuals"
  | "clip"
  | "music"
  | "speakers"
  | "translate"
  | "chapters";
export type SelectedElement = {
  type: "video" | "audio" | "mask";
  id: number;
} | null;
export type DetectedInsights = {
  silencesCount: number | null;
  fillerWordsCount: number | null;
  isHorizontal: boolean;
  detectedLanguage: string | null;
  speechSeconds: number | null;
};
export function createDomain<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    set(next: SetStateAction<T>) {
      const updated =
        typeof next === "function" ? (next as (p: T) => T)(value) : next;
      if (Object.is(updated, value)) return;
      value = updated;
      listeners.forEach((fn) => fn());
    },
  };
}
export function createStudioStore() {
  return {
    timelineState: {
      seconds: createDomain(0),
      sequence: createDomain<SequenceEdit | null>(null),
      tracks: createDomain<Record<string, boolean>>({}),
      zoom: createDomain(1),
      dock: createDomain(false),
    },
    selectionState: {
      selectedElement: createDomain<SelectedElement>(null),
      caption: createDomain(""),
      image: createDomain(""),
    },
    smartInsightsState: {
      pauses: createDomain<Cut[] | null>(null),
      fillers: createDomain<Cut[] | null>(null),
      draft: createDomain<EditorDocument | null>(null),
      speech: createDomain(""),
      language: createDomain<string | null>(null),
      speechSeconds: createDomain<number | null>(null),
      horizontal: createDomain(false),
    },
    activeToolTab: {
      section: createDomain<InspectorGroup>("style"),
      tool: createDomain<InspectorTool>(""),
      guide: createDomain(false),
      collapsed: createDomain(false),
      styles: createDomain(true),
    },
  };
}
type Store = ReturnType<typeof createStudioStore>;
const StudioContext = createContext<Store | null>(null);
export function StudioProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createStudioStore);
  return (
    <StudioContext.Provider value={store}>{children}</StudioContext.Provider>
  );
}
export function useStudioStore() {
  const store = useContext(StudioContext);
  if (!store) throw Error("Missing studio provider");
  return store;
}
export function useDomain<T>(domain: ReturnType<typeof createDomain<T>>) {
  return [
    useSyncExternalStore(domain.subscribe, domain.get, domain.get),
    domain.set,
  ] as const;
}
export function useDetectedInsights(): DetectedInsights {
  const state = useStudioStore().smartInsightsState;
  const [pauses] = useDomain(state.pauses),
    [fillers] = useDomain(state.fillers),
    [detectedLanguage] = useDomain(state.language),
    [speechSeconds] = useDomain(state.speechSeconds),
    [isHorizontal] = useDomain(state.horizontal);
  return {
    silencesCount: pauses?.length ?? null,
    fillerWordsCount: fillers?.length ?? null,
    isHorizontal,
    detectedLanguage,
    speechSeconds,
  };
}
export function Clock({
  children,
}: {
  children: (seconds: number) => ReactNode;
}) {
  const [time] = useDomain(useStudioStore().timelineState.seconds);
  return <>{children(time)}</>;
}
export function Interval({
  start,
  end,
  children,
}: {
  start: number | null;
  end: number | null;
  children: (active: boolean) => ReactNode;
}) {
  const seconds = useStudioStore().timelineState.seconds;
  const active = () =>
    start != null &&
    end != null &&
    seconds.get() * 1000 >= start &&
    seconds.get() * 1000 < end;
  return (
    <>{children(useSyncExternalStore(seconds.subscribe, active, active))}</>
  );
}
