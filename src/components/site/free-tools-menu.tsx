"use client";
import { useMemo, useRef, useState } from "react";
import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import { ToolIcon } from "@/components/ui/icon-tile";
import { tools, type Tool } from "@/lib/tools";
import { audioToTextTool, autoCaptionTool } from "@/lib/ai-tools";
import { menuNames } from "@/lib/discovery";
import { NavigationMenu } from "./navigation-menu";
import styles from "./free-tools-menu.module.css";

// The homepage "All tools" directory lists 29 tools in four groups. The
// tools registry holds 27 of them in production (Auto Caption only joins it
// once released) and does not list Audio to Text at all, so the directory is
// built from the registry plus the two AI tools, grouped by href in exactly
// the homepage order: Subtitle tools 16, Video tools 7, AI & Audio 4,
// Images & more 2. The reference design said 27 tools in Video 9 /
// Subtitles & Timing 7 / Format Conversion 10 / Image 1; those counts came
// from the old registry groups and are replaced by the real directory.
const groupOrder = [
  { id: "subtitle", label: "Subtitle tools", icon: "subtitle", hrefs: ["/tools/srt-editor", "/srt-timing-adjuster", "/srt-merger", "/srt-splitter", "/subtitle-sync-fixer", "/subtitle-overlap-fixer", "/srt-to-vtt", "/vtt-to-srt", "/srt-to-txt", "/ass-to-srt", "/srt-to-ass", "/sbv-to-srt", "/srt-to-sbv", "/srt-to-mp4", "/tools/srt-to-json", "/tools/vtt-to-txt"] },
  { id: "video", label: "Video tools", icon: "video", hrefs: ["/video-compressor", "/video-cropper", "/compress-video-to-10mb", "/tools/compress-mp4", "/reduce-video-file-size", "/compress-video-for-whatsapp", "/tools/mov-compressor"] },
  { id: "ai-audio", label: "AI & Audio", icon: "audio", hrefs: ["/free-audio-to-text-converter-online", "/tools/ai-eye-contact", "/auto-caption-generator", "/tools/lyrics-to-captions"] },
  { id: "images-more", label: "Images & more", icon: "image", hrefs: ["/tools/compress-image-to-20kb", "/free-green-screen-remover"] },
] as const;
type GroupId = (typeof groupOrder)[number]["id"];
type TabId = "all" | GroupId;

// The reference design's popular grid, in its order, with the site's real
// menu names (Adjust SRT Timing, Merge SRT, Split SRT) and registry
// descriptions.
const popularHrefs = ["/video-compressor", "/tools/compress-mp4", "/tools/ai-eye-contact", "/tools/lyrics-to-captions", "/video-cropper", "/reduce-video-file-size", "/srt-timing-adjuster", "/srt-to-vtt", "/free-green-screen-remover", "/compress-video-for-whatsapp", "/srt-merger", "/srt-to-txt", "/compress-video-to-10mb", "/tools/mov-compressor", "/srt-splitter", "/tools/compress-image-to-20kb"] as const;

const displayNames: Record<string, string> = { "/free-audio-to-text-converter-online": "Audio to Text" };

type DirectoryTool = { title: string; description: string; href: string; icon: Tool["icon"]; group: GroupId };

function buildDirectory(): DirectoryTool[] {
  const byHref = new Map([...tools, audioToTextTool, autoCaptionTool].map(tool => [tool.href, tool]));
  return groupOrder.flatMap(group => group.hrefs.flatMap(href => {
    const tool = byHref.get(href);
    if (!tool) return [];
    return [{ title: displayNames[href] ?? menuNames[href] ?? tool.title, description: tool.description, href: tool.href, icon: tool.icon, group: group.id }];
  }));
}

export function FreeToolsMenu({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const directory = useMemo(() => buildDirectory(), []);
  const total = directory.length;
  const popular = useMemo(() => popularHrefs.map(href => directory.find(tool => tool.href === href)!).filter(Boolean), [directory]);
  const tabs = useMemo(() => [
    { id: "all" as TabId, label: "All", icon: null, count: total },
    ...groupOrder.map(group => ({ id: group.id as TabId, label: group.label, icon: group.icon, count: group.hrefs.length })),
  ], [total]);
  const [activeTab, setActiveTab] = useState<TabId>("all");
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = tabs.findIndex(tab => tab.id === activeTab);
  const active = tabs[activeIndex] ?? tabs[0];
  const needle = query.trim().toLowerCase();
  const visible = useMemo(() => {
    if (needle) return directory.filter(tool => `${tool.title} ${tool.description} ${tool.group}`.toLowerCase().includes(needle));
    if (activeTab === "all") return popular;
    return directory.filter(tool => tool.group === activeTab);
  }, [directory, popular, needle, activeTab]);
  const heading = needle ? "Search results" : activeTab === "all" ? "Popular tools" : active.label;

  function selectTab(index: number) {
    const next = tabs[(index + tabs.length) % tabs.length];
    setActiveTab(next.id);
    tabRefs.current[(index + tabs.length) % tabs.length]?.focus();
  }
  function onTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight") { event.preventDefault(); selectTab(index + 1); }
    else if (event.key === "ArrowLeft") { event.preventDefault(); selectTab(index - 1); }
    else if (event.key === "Home") { event.preventDefault(); selectTab(0); }
    else if (event.key === "End") { event.preventDefault(); selectTab(tabs.length - 1); }
  }
  function menuKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); searchRef.current?.focus(); }
  }
  function searchKeys(event: React.KeyboardEvent<HTMLInputElement>) {
    // Home/End move the caret in the search box; the menu's own Home/End
    // handler (jump to first/last link) must not steal them.
    if (event.key === "Home" || event.key === "End") event.stopPropagation();
  }

  return <NavigationMenu label="Free Tools" className={`aen-free-menu ${styles.menu}`}>
    <div onKeyDown={menuKeys}>
      <div className={styles.search}>
        <Icon name="search" size={18} />
        <input ref={searchRef} type="search" placeholder={`Search ${total} free browser tools...`} aria-label="Search free tools" autoComplete="off" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={searchKeys} />
        <kbd>⌘K</kbd>
      </div>
      <div className={styles.tabs} role="tablist" aria-label="Tool categories">
        {tabs.map((tab, index) => {
          const selected = tab.id === active.id;
          return <button
            key={tab.id}
            ref={element => { tabRefs.current[index] = element; }}
            type="button"
            role="tab"
            id={`free-tools-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls="free-tools-panel"
            tabIndex={selected ? 0 : -1}
            className={selected ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={event => onTabKeyDown(event, index)}
          >
            {tab.icon ? <Icon name={tab.icon} size={15} /> : null}{tab.label} ({tab.count})
          </button>;
        })}
      </div>
      <div className={styles.panel} role="tabpanel" id="free-tools-panel" aria-labelledby={`free-tools-tab-${active.id}`}>
        <p className={styles.gridLabel}>{heading}</p>
        {needle ? <p className={styles.count} role="status">Showing {visible.length} of {total} tools</p> : null}
        {visible.length ? (
          <div className={styles.grid}>
            {visible.map(tool => <Link key={tool.href} href={tool.href} className={styles.tool} onClick={onNavigate} aria-current={pathname === tool.href ? "page" : undefined}>
              <ToolIcon name={tool.icon} compact />
              <span className={styles.toolText}><b>{tool.title}</b><small>{tool.description}</small></span>
            </Link>)}
          </div>
        ) : (
          <p className={styles.empty}>No free tool matches “{query.trim()}”. Try a shorter word, like “srt”, “compress” or “caption”.</p>
        )}
      </div>
      <div className={`aen-mega-footer ${styles.footer}`}>
        <Link href="/tools" onClick={onNavigate}>Browse all {total} free tools<Icon name="arrow" size={17} /></Link>
        <span><Icon name="check" size={14} />100% Free · Runs in Browser · No sign-in required</span>
      </div>
    </div>
  </NavigationMenu>;
}
