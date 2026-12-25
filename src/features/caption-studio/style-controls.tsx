"use client";
import { PricingLink } from "@/components/site/pricing-link";

import { memo, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DownloadButton } from "@/components/tools/download-button";
import { STUDIO_PRESETS, autoCaptionSize, parseStudioStyle, studioFontStack, type StudioStyle } from "./studio-core";
import { STUDIO_ANIMATIONS, STUDIO_ANIMATION_GROUPS } from "./studio-motion";
import styles from "./studio.module.css";
import gallery from "./style-presets.module.css";
import "./style-fonts.module.css";
import ui from "./workbench.module.css";
import type { CaptionAccess } from "../membership/caption-policy";
import { Icon } from "@/components/ui/icon";
import { Pipette } from "lucide-react";
type NumericKey = { [K in keyof StudioStyle]-?: StudioStyle[K] extends number ? K : never }[keyof StudioStyle];
const PRESET_BADGES: Record<string, string> = { Spotlight: "POPULAR", "Word Fill": "VIBRANT", "Read Along": "NEW" };
const PRESET_NOTES: Record<string, string> = {
  "Spotlight": "Cyan spoken word, bold stroke", "Word Fill": "Vibrant filled spoken word", "Read Along": "Calm read-along highlight",
  "Luxury Editorial": "Quiet luxury, italic accent", "Modern SaaS Glass": "Dark glass, blue keyword", "Podcast Pill": "Yellow pill spoken word", "Kinetic Hook": "Huge caps, orange keyword", "Hormozi Neon": "Bold caps, neon green word", "Documentary Cinema": "Serif cinema title", "Creator Handwritten": "Purple marker keyword", "Minimal Cyber": "Mono, cyan tech highlight", "Retro VHS": "Yellow VHS caps", "Breaking News": "White news strip, red word", "3D Comic Pop": "Comic pink 3D shadow", "Karaoke Gradient": "Orange to pink gradient", "Apple Notes": "Clean white notes card", "Luxury Gold Serif": "Gold serif caps", "Sticker Cutout": "White sticker outline", "Subtle Lyric": "Soft lyric captions", "TikTok": "White box, pink keyword", "Instagram Reels": "Purple pill keyword", "YouTube Shorts": "Bold caps, yellow keyword", "Facebook Reels": "Navy bar, yellow word", "LinkedIn": "Professional navy card", "X": "Clean bold, blue keyword", "Snapchat": "Black translucent bar", "Pinterest": "Aesthetic serif italic", "YouTube Long-form": "Classic subtitle box", "Spotify Podcast": "Podcast green accent", "Threads": "Dark glass pill", "WhatsApp Status": "Dark teal status bar", "Podcast Clip": "Poppins, purple pill word", "Documentary Cinzel": "Cinzel-style serif caps", "Finance B2B": "Mono, teal finance highlight", "Fitness Hype": "Anton caps, lime keyword", "Real Estate": "Cormorant-style gold serif", "E-commerce UGC": "Rubik, yellow pill word", "Gaming": "Cyber cyan frame glow", "Coaching": "Glass card, blue keyword", "TikTok Proxima": "Bold white, cyan keyword", "Instagram Serif": "Cream serif italic", "YouTube Poppins": "Poppins, red pill keyword", "Facebook Jakarta": "Navy glass, blue accent",
};

type SampleSeg = readonly [string, string?];
const PRESET_SAMPLES: Record<string, { label: string; deco?: string; lines: readonly (readonly SampleSeg[])[] }> = {
  "Spotlight": { label: "SPOTLIGHT", lines: [[["this ", "hl"], ["word shines"]], [["on your video"]]] },
  "Word Fill": { label: "WORD FILL", lines: [[["MAKE IT ", ], ["POP", "hl"]], [["EVERY TIME"]]] },
  "Read Along": { label: "READ ALONG", lines: [[["Read along with "], ["every", "hl"]], [["spoken word"]]] },
  "Luxury Editorial": { label: "01. LUXURY EDITORIAL", lines: [[["we build "], ["systems", "serif-i"]], [["that scale"]]] },
  "Modern SaaS Glass": { label: "02. MODERN SAAS GLASS", lines: [[["Design your"]], [["workflow", "hl"], [" faster"]]] },
  "Podcast Pill": { label: "03. PODCAST PILL", lines: [[["Never miss a"]], [["single", "hl"], [" detail"]]] },
  "Kinetic Hook": { label: "04. KINETIC HOOK", lines: [[["STOP"]], [["SCROLLING", "hl"]], [["NOW"]]] },
  "Hormozi Neon": { label: "05. HORMOZI NEON", lines: [[["MAKE EVERY"]], [["SECOND", "hl"], [" COUNT"]]] },
  "Documentary Cinema": { label: "06. DOCUMENTARY CINEMA", lines: [[["THE UNTOLD"]], [["STORY BEGINS"]]] },
  "Creator Handwritten": { label: "07. CREATOR HANDWRITTEN", lines: [[["Here is the ", "", ], ["\u21aa", "arrow"]], [["secret", "hl"], [" trick"]]] },
  "Minimal Cyber": { label: "08. MINIMAL CYBER", lines: [[["[01] "], ["AUTOMATE", "hl"]], [["YOUR GROWTH"]]] },
  "Retro VHS": { label: "09. RETRO VHS", deco: "play", lines: [[["THIS CHANGED"]], [["EVERYTHING"]]] },
  "Breaking News": { label: "10. BREAKING NEWS", deco: "live", lines: [[["MARKET SHIFT EXPLAINED"]]] },
  "3D Comic Pop": { label: "11. 3D COMIC POP", lines: [[["WAIT FOR"]], [["THE ENDING!"]]] },
  "Karaoke Gradient": { label: "12. KARAOKE GRADIENT", lines: [[["Watch how", "grad"]], [["this works"]]] },
  "Apple Notes": { label: "13. APPLE NOTES", deco: "notes", lines: [[["3 rules I wish I"]], [["knew sooner"]]] },
  "Luxury Gold Serif": { label: "14. LUXURY GOLD SERIF", lines: [[["ELEVATE"]], [["YOUR BRAND"]]] },
  "Sticker Cutout": { label: "15. STICKER CUTOUT", lines: [[["THIS IS"]], [["CRAZY!", "hl"]]] },
  "Subtle Lyric": { label: "16. SUBTLE LYRIC", lines: [[["Keep moving forward"]], [["every single day", "muted"]]] },
  "TikTok": { label: "TIKTOK \u2022 TIKTOK SANS", lines: [[["How to grow fast"]], [["in 2026"]]] },
  "Instagram Reels": { label: "INSTAGRAM REELS \u2022 INTER", lines: [[["build a "], ["brand", "hl"]], [["people trust"]]] },
  "YouTube Shorts": { label: "YOUTUBE SHORTS \u2022 ROBOTO", lines: [[["THIS ONE "], ["MISTAKE", "hl"]], [["COSTS YOU"]]] },
  "Facebook Reels": { label: "FACEBOOK REELS \u2022 HELVETICA", deco: "top-yellow", lines: [[["Watch this before"]], [["you post"]]] },
  "TikTok Proxima": { label: "TIKTOK \u2022 PROXIMA NOVA", lines: [[["Stop scrolling"]], [["if you "], ["edit", "hl"]]] },
  "Instagram Serif": { label: "INSTAGRAM \u2022 SF PRO + SERIF", lines: [[["the secret to"]], [["effortless growth", "serif-i"]]] },
  "YouTube Poppins": { label: "YOUTUBE SHORTS \u2022 POPPINS", lines: [[["3 Tricks To"]], [["Double", "hl"], [" Views"]]] },
  "Facebook Jakarta": { label: "FACEBOOK \u2022 PLUS JAKARTA SANS", deco: "left-blue", lines: [[["Here is what"]], [["nobody tells you"]]] },
  "LinkedIn": { label: "LINKEDIN \u2022 SEGOE UI / INTER", deco: "bottom-blue", lines: [[["3 lessons from"]], [["scaling a team"]]] },
  "X": { label: "X (TWITTER) \u2022 CHIRP / SF PRO", lines: [[["Nobody is talking"]], [["about this "], ["shift", "hl"]]] },
  "Snapchat": { label: "SNAPCHAT SPOTLIGHT \u2022 AVENIR NEXT", lines: [[["Wait until you see"]], [["what happens next"]]] },
  "Pinterest": { label: "PINTEREST IDEA PIN \u2022 PLAYFAIR + DM SANS", lines: [[["aesthetic", "serif-i"]], [["WORKSPACE SETUP", "small"]]] },
  "YouTube Long-form": { label: "YOUTUBE LONG-FORM \u2022 16:9", lines: [[["The exact framework behind viral growth", "small"]]] },
  "Spotify Podcast": { label: "SPOTIFY VIDEO PODCAST \u2022 16:9", deco: "dot", lines: [[["Building something people love"]], [["takes years of patience", "muted"]]] },
  "Threads": { label: "THREADS \u2022 4:5 FEED", lines: [[["honestly, most creators"]], [["overthink this part"]]] },
  "WhatsApp Status": { label: "WHATSAPP STATUS \u2022 9:16 FULL", deco: "top-green", lines: [[["Quick update before"]], [["tomorrow's launch \u{1F680}"]]] },
  "Podcast Clip": { label: "PODCAST CLIP \u2022 POPPINS PILL", lines: [[["Here is what"]], [["nobody", "hl"], [" tells you"]]] },
  "Documentary Cinzel": { label: "DOCUMENTARY \u2022 CINZEL SERIF", lines: [[["THE HIDDEN"]], [["TRUTH REVEALED"]]] },
  "Finance B2B": { label: "FINANCE & B2B \u2022 GEIST MONO", lines: [[["[01] "], ["COMPOUNDING", "hl"]], [["BEATS TIMING"]]] },
  "Fitness Hype": { label: "FITNESS & HYPE \u2022 ANTON CAPS", lines: [[["NO "], ["EXCUSES", "hl"]], [["TODAY"]]] },
  "Real Estate": { label: "REAL ESTATE \u2022 CORMORANT + SANS", lines: [[["$4.5M Modern Villa"]], [["BEVERLY HILLS \u2022 TOUR", "small"]]] },
  "E-commerce UGC": { label: "E-COMMERCE UGC \u2022 RUBIK BOLD", lines: [[["Stop "], ["wasting", "hl"], [" money"]], [["on cheap gear"]]] },
  "Gaming": { label: "GAMING & STREAM \u2022 RAJDHANI CYBER", deco: "frame", lines: [[["CLUTCHING THE"]], [["FINAL ROUND!"]]] },
  "Coaching": { label: "COACHING & COURSES \u2022 PLUS JAKARTA", lines: [[["Step 1: "], ["Master", "hl"]], [["your offer first"]]] },
};
type ColorKey = "color" | "highlight" | "outlineColor" | "shadowColor" | "wordColor" | "wordBackgroundColor" | "templateColor" | "gradientColor";


// Memoised so a colour tick in the detail card does not re-render all
// 43 preset cards; a card only re-renders when its own props change.
const PresetCard = memo(function PresetCard({ preset, selected, disabled, locked, hint, onPreset }: { preset: StudioStyle; selected: boolean; disabled: boolean; locked: boolean; hint?: string; onPreset: (value: StudioStyle) => void }) {
  const sample = PRESET_SAMPLES[preset.preset];
  const specimenStyle: CSSProperties = {
    fontFamily: studioFontStack(preset.font, key => `var(${key}, ${preset.font})`),
    fontSize: Math.max(16, Math.min(27, preset.size * 3.8)), fontWeight: preset.weight,
    fontStyle: preset.italic ? "italic" : undefined, color: preset.color, opacity: preset.opacity,
    letterSpacing: preset.letterSpacing ? `${preset.letterSpacing / 100}em` : undefined,
    lineHeight: preset.lineHeight, textAlign: "center", textTransform: preset.textCase === "original" ? undefined : preset.textCase === "upper" ? "uppercase" : "lowercase",
    textDecoration: [preset.underline ? "underline" : "", preset.strikethrough ? "line-through" : ""].filter(Boolean).join(" "),
    WebkitTextStroke: preset.outline ? `${preset.outline / 6}px ${preset.outlineColor}` : undefined, paintOrder: "stroke fill",
    textShadow: preset.shadow ? `${preset.shadowX / 6}px ${preset.shadowY / 5}px ${preset.shadowBlur / 5}px ${preset.shadowColor}${Math.round(preset.shadowOpacity * 255).toString(16).padStart(2, "0")}` : undefined,
    backgroundColor: preset.background && !preset.gradient ? `${preset.highlight}${Math.round(preset.backgroundOpacity * 255).toString(16).padStart(2, "0")}` : undefined,
    backgroundImage: preset.gradient && preset.background ? `linear-gradient(90deg, ${preset.templateColor}, ${preset.gradientColor})` : undefined,
    borderRadius: preset.radius / 5, padding: preset.background ? `${preset.paddingY / 7}px ${preset.paddingX / 6}px` : undefined,
  };
  return <button aria-label={preset.preset + (locked ? " \u00b7 Premium, locked" : "")} type="button"
    aria-pressed={selected} disabled={disabled || locked}
    title={locked ? "Included with the Source Window package" : preset.preset + (hint ? " \u2014 " + hint : "")} className={gallery.card} onClick={() => onPreset(preset)}>
    <span className={gallery.stage} data-position={preset.position} data-preset={preset.preset} aria-hidden="true">
      <span className={gallery.specimen} data-deco={sample?.deco} style={specimenStyle}>
        {sample?.deco === "play" && <span className={gallery.decoPlay}>PLAY ▶</span>}
        {sample?.deco === "live" && <span className={gallery.decoLive}>LIVE UPDATE</span>}
        {sample?.deco === "notes" && <span className={gallery.decoNotesBar} />}
        {(sample?.lines ?? [[["Make it "], ["yours", "hl"]]]).map((line, i) => (
          <span key={i} className={gallery.specLine}>{line.map(([text, kind], j) => (
            <span key={j} className={kind === "hl" ? gallery.spoken : kind ? gallery["seg-" + kind] : undefined}
              style={kind === "hl" ? { color: preset.wordColor, backgroundColor: preset.wordBackground ? `${preset.wordBackgroundColor}${Math.round(preset.wordBackgroundOpacity * 255).toString(16).padStart(2, "0")}` : undefined } : undefined}>{text}</span>
          ))}</span>
        ))}
      </span>
    </span>
    <span className={gallery.details}><strong>{preset.preset}</strong>{PRESET_BADGES[preset.preset] && <em className={gallery.presetBadge}>{PRESET_BADGES[preset.preset]}</em>}{hint && <small>{hint}</small>}</span>
    {selected && <span className={gallery.selectedCheck} aria-hidden="true">✓</span>}
    {locked && <span className={gallery.lock} aria-hidden="true"><Icon name="lock" size={10} /> Premium</span>}
  </button>;
});

export function StyleControls({ style, disabled, access, wordTimingAvailable = false, frameWidth = 1080, frameHeight = 1920, durationSeconds = 0, section = "all", selectedPresetName, onTiming, onResetTiming, onChange, onPreset, onError, captionText, onCaptionText, onCaptionCommit, pipAspect, pipSize, pipAvailable, onPip }: { style: StudioStyle; disabled: boolean; access?:CaptionAccess; wordTimingAvailable?: boolean; frameWidth?: number; frameHeight?: number; durationSeconds?: number; section?: "all" | "presets" | "customize"; selectedPresetName?: string; onTiming?: () => void; onResetTiming?: () => void; onChange: (value: Partial<StudioStyle>) => void; onPreset: (value: StudioStyle) => void; onError: (message: string) => void; captionText?: string; onCaptionText?: (value: string) => void; onCaptionCommit?: () => void; pipAspect?: string; pipSize?: number; pipAvailable?: boolean; onPip?: (aspect: string, size: number) => void }) {
  const fileInput = useRef<HTMLInputElement>(null);
  // Native colour pickers fire onChange continuously while dragging.
  // Sending every tick to the workspace re-rendered the whole editor and
  // repainted the full-size preview canvas each time, which made the
  // tool lag frame by frame. Keep the swatch/hex live locally and send
  // one debounced update (flushed on blur) to the workspace instead.
  const [colorDraft, setColorDraft] = useState<Partial<Record<ColorKey, string>>>({});
  const colorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingColor = useRef<Partial<StudioStyle> | null>(null);
  function flushColor() {
    if (colorTimer.current) { clearTimeout(colorTimer.current); colorTimer.current = null; }
    if (pendingColor.current) {
      const value = pendingColor.current;
      pendingColor.current = null;
      setColorDraft({});
      onChange(value);
    }
  }
  function scheduleColor(key: ColorKey, value: Partial<StudioStyle>) {
    setColorDraft(previous => ({ ...previous, [key]: value[key] as string }));
    pendingColor.current = { ...pendingColor.current, ...value };
    if (colorTimer.current) clearTimeout(colorTimer.current);
    colorTimer.current = setTimeout(flushColor, 120);
  }
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const lastBlur = useRef(55);
  // Flush a pending colour on unmount (tab switch) instead of losing it.
  useEffect(() => () => {
    if (colorTimer.current) clearTimeout(colorTimer.current);
    if (pendingColor.current) onChangeRef.current(pendingColor.current);
  }, []);
  const [fontOpen, setFontOpen] = useState(true);
  const [paddingOpen, setPaddingOpen] = useState(false);
  const paddingRef = useRef<HTMLDivElement>(null);
  const paddingTriggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!style.background) setPaddingOpen(false);
  }, [style.background]);
  useEffect(() => {
    if (!paddingOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!paddingRef.current?.contains(event.target as Node)) setPaddingOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setPaddingOpen(false);
      paddingTriggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [paddingOpen]);
  const galleryId = useId();
  const advancedLocked = !!access && !access.advanced;
  const toggle = (label: string, key: "background" | "shadow" | "wordHighlight" | "wordBackground" | "italic" | "underline" | "strikethrough" | "fit" | "gradient" | "removePunctuation" | "removeFillerWords" | "closeGaps", blocked = false) => <label className={ui.switchLabel}><span>{label}</span><input type="checkbox" checked={!!style[key]} disabled={blocked} onChange={e => onChange({ [key]: e.target.checked } as Partial<StudioStyle>)} /></label>;
  function slider(label: string, key: NumericKey, min: number, max: number, step = 1, unit = "", ratio = false) {
    return <label className={ui.rangeControl}><span>{label}<output>{ratio ? Math.round(style[key] * 100) : Number(style[key].toFixed(2))}{unit}</output></span><input type="range" min={min} max={max} step={step} value={style[key]} onChange={event => onChange({ [key]: Number(event.target.value) })} /></label>;
  }
  function color(label: string, key: ColorKey) { const value = colorDraft[key] ?? style[key]; return <label>{label}<span className={ui.colorWell}><input type="color" value={value} onChange={event => scheduleColor(key, { [key]: event.target.value, ...(key === "highlight" ? { background: true } : key === "wordColor" ? { wordHighlight: true } : {}) })} onBlur={flushColor} /><code title={value.toUpperCase()}>{value.toUpperCase()}</code></span></label>; }
  function choice(label: string, key: "align" | "textCase", options: readonly (readonly [string,string])[]) { return <label>{label}<select value={style[key]} onChange={event => onChange({ [key]: event.target.value })}>{options.map(([value,text]) => <option key={value} value={value}>{text}</option>)}</select></label>; }
  function fontPicker() {
    const templateFont = style.templateFont ?? STUDIO_PRESETS.find(item => item.preset === style.preset)?.font ?? style.font;
    const templateActive = (style.fontFromTemplate ?? true) && style.font === templateFont;
    const entries: readonly { label: string; font: StudioStyle["font"]; weight: number }[] = [
      { label: "BANGERS", font: "Bangers", weight: 400 },
      { label: "Barlow Condensed", font: "Barlow Condensed", weight: 600 },
      { label: "BEBAS NEUE", font: "Bebas Neue", weight: 400 },
      { label: "Caveat", font: "Caveat", weight: 700 },
      { label: "LUCKIEST GUY", font: "Luckiest Guy", weight: 400 },
      { label: "Montserrat", font: "Montserrat", weight: 800 },
      { label: "Poppins", font: "Poppins", weight: 700 },
      { label: "Shrikhand", font: "Shrikhand", weight: 400 },
    ];
    const specimen = (font: StudioStyle["font"], weight: number): CSSProperties => ({
      fontFamily: entries.some(entry => entry.font === font)
        ? `"AENural Picker ${font}", ${studioFontStack(font, key => `var(${key}, ${font})`)}`
        : studioFontStack(font, key => `var(${key}, ${font})`),
      fontWeight: entries.find(entry => entry.font === font)?.weight ?? weight,
    });
    return <div className={gallery.fontPicker}>
      <div className={gallery.fontHead} data-cx-font-head>
        <span>FONT</span>
        <button type="button" className={gallery.fontToggle} data-cx-font-toggle aria-expanded={fontOpen} disabled={disabled} onClick={() => setFontOpen(open => !open)}>
          {templateActive ? `Template (${templateFont})` : style.font}
          <span aria-hidden="true">{fontOpen ? "\u2303" : "\u2304"}</span>
        </button>
      </div>
      {fontOpen && <div className={gallery.fontGrid} data-cx-font-grid role="group" aria-label="Caption font">
        <button type="button" aria-pressed={templateActive} disabled={disabled}
          className={gallery.fontBtn + (templateActive ? " " + gallery.fontBtnActive : "")}
          data-cx-font-tile
          onClick={() => onChange({ font: templateFont, templateFont, fontFromTemplate: true })}>
          <span data-cx-font-sample style={specimen(templateFont, 600)}>Template ({templateFont})</span>
        </button>
        {entries.map(entry => {
          const active = !templateActive && style.font === entry.font;
          return <button key={entry.font} type="button" aria-pressed={active} disabled={disabled}
            className={gallery.fontBtn + (active ? " " + gallery.fontBtnActive : "")}
            data-cx-font-tile
            onClick={() => onChange({ font: entry.font, weight: entry.weight, templateFont, fontFromTemplate: false })}>
            <span data-cx-font-sample style={specimen(entry.font, entry.weight)}>{entry.label}</span>
          </button>;
        })}
      </div>}
    </div>;
  }
  function segmented<T extends string | number>(label: string, options: readonly { value: T; label: string; active: boolean }[], onPick: (value: T) => void, note?: string) {
    return <div className={gallery.controlBlock} data-cx-control-block>
      <span className={gallery.controlLabel} data-cx-control-label>{label}</span>
      <div className={gallery.segmented} data-cx-segmented role="group" aria-label={label}>
        {options.map(option => <button key={String(option.value)} type="button" aria-pressed={option.active} disabled={disabled}
          className={gallery.segmentBtn + (option.active ? " " + gallery.segmentBtnActive : "")}
          onClick={() => onPick(option.value)}>{option.label}</button>)}
      </div>
      {note && <p className={gallery.controlNote} data-cx-control-note>{note}</p>}
    </div>;
  }
  function effectToggle(label: string, description: string, checked: boolean, onToggle: (checked: boolean) => void) {
    const descriptionId = galleryId + "-effect-" + label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    // A neutral two-column container, NOT a form label. The application's
    // legacy .studio label rules force labels into vertical columns.
    return <div data-cx-effect-row>
      <div data-cx-effect-copy>
        <strong>{label}</strong>
        {description && <small id={descriptionId}>{description}</small>}
      </div>
      <button type="button" role="switch" data-cx-effect-switch
        aria-label={label} aria-checked={checked}
        aria-describedby={description ? descriptionId : undefined}
        disabled={disabled} onClick={() => onToggle(!checked)}>
        <span aria-hidden="true" />
      </button>
    </div>;
  }
  function animationChoice() {
    return <label>Animation<select disabled={advancedLocked} value={style.animation} onChange={e => onChange({animation:e.target.value as StudioStyle["animation"]})}>
      <option value="none">None</option>
      {STUDIO_ANIMATION_GROUPS.map(group => <optgroup key={group.label} label={group.label}>{group.ids.map(id =>
        <option key={id} value={id}>{STUDIO_ANIMATIONS.find(item=>item[0]===id)?.[1] ?? id}</option>)}</optgroup>)}
    </select></label>;
  }
  const visiblePresets = STUDIO_PRESETS;
  const activePresetName = selectedPresetName ?? style.preset;
  const onPresetRef = useRef(onPreset);
  onPresetRef.current = onPreset;
  const galleryCards = useMemo(() => visiblePresets.map(preset => {
    const locked = !!access?.presets && !access.presets.includes(preset.preset);
    const hint = PRESET_NOTES[preset.preset];
    return <PresetCard key={preset.preset} preset={preset} selected={activePresetName === preset.preset} disabled={disabled} locked={locked} hint={hint} onPreset={value => onPresetRef.current(value)} />;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [activePresetName, disabled, access, wordTimingAvailable]);
  // Customize is grouped into collapsed sections (Basics open first) so
  // every setting sits under a clear heading. All controls below are the
  // same controls as before, only regrouped: background/gradient colours
  // moved to Color, entrance blur to Basics (with Animation), and words
  // per caption + text cleanup got their own group.
  function group(title: string, description: string, icon: "subtitle" | "doc" | "eye" | "spark" | "clock" | "crop" | "file", open: boolean, children: ReactNode) {
    return <details className={ui.styleGroup} open={open || undefined}>
      <summary>
        <span className={ui.toolIcon}><Icon name={icon} size={16} /></span>
        <span><strong>{title}</strong><small>{description}</small></span>
        <Icon name="chevron" size={14} />
      </summary>
      <div className={ui.styleGroupBody}>{children}</div>
    </details>;
  }
  return <div className={ui.styleWorkspace} data-cx-style-controls={section !== "presets" || undefined}>
      {section !== "customize" && <section className={gallery.presetPanel} aria-label="Caption presets">
        <div className={gallery.heading}><h3>Caption Styles</h3><span>{visiblePresets.length} presets</span></div>
        <div id={galleryId} className={gallery.gallery}>
          {visiblePresets.map((sel, index) => {
            const isSelected = sel.preset === activePresetName;
            const presetLocked = !!access?.presets && !access.presets.includes(sel.preset);
          const hexRow = (label: string, key: ColorKey, extra?: ReactNode) => { const value = colorDraft[key] ?? style[key]; return <div className={gallery.detailRow}><span>{label}</span><label className={gallery.hexPill}><input type="color" aria-label={label + " colour"} value={value} disabled={disabled} onChange={e => scheduleColor(key, { [key]: e.target.value, ...(key === "wordColor" ? { wordHighlight: true, ...(style.gradient ? { templateColor: e.target.value } : {}) } : key === "highlight" ? { background: true } : key === "outlineColor" && !style.outline ? { outline: 6 } : {}) })} onBlur={flushColor} /><i style={{ background: value }} /><code>{value.toUpperCase()}</code><Pipette size={12} aria-hidden="true" /></label>{extra}</div>; };
          return <div key={sel.preset} className={gallery.presetEntry} data-expanded={isSelected || undefined}>
            {galleryCards[index]}
            {isSelected && !presetLocked && <div className={gallery.detailCard} aria-label={"Selected preset controls: " + sel.preset}>
            {hexRow("Color", "wordColor", <button type="button" className={gallery.gradientBtn} aria-pressed={style.gradient} disabled={disabled} onClick={() => onChange({ gradient: !style.gradient })}><i style={{ background: `linear-gradient(90deg, ${style.templateColor}, ${style.gradientColor})` }} />{style.gradient ? "Gradient on" : "+ Gradient"}</button>)}
            {style.gradient && hexRow("Gradient", "gradientColor")}
            {hexRow("Font", "color")}
            {style.outline > 0 ? hexRow("Stroke", "outlineColor", <button type="button" className={gallery.rowX} aria-label="Remove stroke" disabled={disabled} onClick={() => onChange({ outline: 0 })}>×</button>) : <div className={gallery.detailRow}><span>Stroke</span><button type="button" className={gallery.addBtn} disabled={disabled} onClick={() => onChange({ outline: 6 })}>+</button></div>}
            {style.background ? hexRow("Background", "highlight", <button type="button" className={gallery.rowX} aria-label="Remove background" disabled={disabled} onClick={() => onChange({ background: false })}>×</button>) : <div className={gallery.detailRow}><span>Background</span><button type="button" className={gallery.addBtn} aria-label="Add background" disabled={disabled} onClick={() => onChange({ background: true, paddingY: Math.max(style.paddingY, 26), paddingX: Math.max(style.paddingX, 44) })}>+</button></div>}
            {style.background && <div className={gallery.detailRow}>
              <span>Padding</span>
              <div ref={paddingRef} className={gallery.paddingControl}>
                <button ref={paddingTriggerRef} type="button" className={gallery.paddingBtn} data-cx-padding-trigger aria-haspopup="dialog" aria-expanded={paddingOpen} aria-controls={galleryId + "-padding-popup"} disabled={disabled} onClick={() => setPaddingOpen(open => !open)}>
                  <span>V {Math.round(style.paddingY)}% · H {Math.round(style.paddingX)}%</span>
                  <span aria-hidden="true">⌄</span>
                </button>
                {paddingOpen && <div id={galleryId + "-padding-popup"} className={gallery.paddingPopup} role="dialog" aria-label="Background padding">
                  <div className={gallery.paddingHead}>
                    <strong>Background padding</strong>
                    <button type="button" aria-label="Close padding controls" onClick={() => { setPaddingOpen(false); paddingTriggerRef.current?.focus(); }}>×</button>
                  </div>
                  <label className={gallery.paddingSlider}>
                    <span>Vertical padding <output>{Math.round(style.paddingY)}%</output></span>
                    <input type="range" min={0} max={100} step={1} value={style.paddingY} aria-label="Vertical padding" disabled={disabled} onChange={e => onChange({ paddingY: Number(e.target.value) })} />
                  </label>
                  <label className={gallery.paddingSlider}>
                    <span>Horizontal padding <output>{Math.round(style.paddingX)}%</output></span>
                    <input type="range" min={0} max={100} step={1} value={style.paddingX} aria-label="Horizontal padding" disabled={disabled} onChange={e => onChange({ paddingX: Number(e.target.value) })} />
                  </label>
                </div>}
              </div>
            </div>}
            </div>}
          </div>;
          })}
        </div>
        <span className={gallery.srOnly} role="status">{visiblePresets.length} caption presets shown.</span>
        {access && !access.premium && <p className={styles.note}>Five starter styles are included free. <PricingLink href="/pricing#plans">Unlock all styles and advanced controls with the Source Window package.</PricingLink></p>}
      </section>}
      {section !== "presets" && <>
      <fieldset className={ui.cxPosition} data-cx-position aria-label="Caption position and size" disabled={disabled}>
        <div className={ui.cxPosHead} data-cx-position-label><span>Vertical position</span><small>Tip: drag the caption on the video</small></div>
        <input type="range" min={0} max={100} step={1} value={style.y} aria-label="Vertical position" onChange={e => onChange({ y: Number(e.target.value) })} />
        <div className={ui.segment} data-cx-segmented role="group" aria-label="Vertical position preset">
          {([["top", 12], ["middle", 50], ["bottom", 88]] as const).map(([position, y]) => <button key={position} type="button" aria-pressed={style.position === position} onClick={() => onChange({ position, y })}>{position[0].toUpperCase() + position.slice(1)}</button>)}
        </div>
        <div className={ui.cxPosHead} data-cx-position-label><span>Horizontal position</span></div>
        <input type="range" min={0} max={100} step={1} value={style.x} aria-label="Horizontal position" onChange={e => onChange({ x: Number(e.target.value) })} />
        <div className={ui.segment} data-cx-segmented role="group" aria-label="Horizontal position preset">
          {([["left", 18], ["center", 50], ["right", 82]] as const).map(([align, x]) => <button key={align} type="button" aria-pressed={style.align === align} onClick={() => onChange({ align, x })}>{align[0].toUpperCase() + align.slice(1)}</button>)}
        </div>
        {(() => { const auto = style.sizeAuto !== false; const effective = autoCaptionSize(style, frameWidth, frameHeight, durationSeconds); const pct = Math.round(effective / 6.1 * 100); return <>
          <div className={ui.cxPosHead} data-cx-position-label><span>Caption size</span><output>{pct}%</output></div>
          <input type="range" min={30} max={197} step={1} value={Math.max(30, Math.min(197, pct))} aria-label="Caption size percent" onChange={e => onChange({ size: Math.min(12, Math.max(1.5, 6.1 * Number(e.target.value) / 100)), sizeAuto: false })} />
          {auto && <small className={ui.microcopy}>Auto size for this video — move the slider to set your own.</small>}
        </>; })()}
      </fieldset>
      <fieldset className={ui.cxFontSection} aria-label="Caption font" disabled={disabled}>
        {fontPicker()}
      </fieldset>
      {onTiming && <fieldset className={ui.cxTiming} data-cx-timing aria-label="Caption timing" disabled={disabled}>
        <div className={gallery.controlLabel} data-cx-control-label>Caption timing</div>
        <div className={ui.cxTimingRow}>
          <button type="button" onClick={onTiming}>Open timeline</button>
          {onResetTiming && <button type="button" onClick={onResetTiming}>Reset timing</button>}
        </div>
        <p className={gallery.controlNote} data-cx-control-note>Adjust caption timing on the timeline.</p>
        <div className={gallery.controlLabel} data-cx-control-label>Caption hold</div>
        {effectToggle("Close gaps", "Keep captions visible through short pauses.", style.closeGaps, checked => onChange({ closeGaps: checked }))}
      </fieldset>}
      <fieldset className={ui.cxPrimarySettings} aria-label="Caption grouping and text case" disabled={disabled}>
        {segmented("Words per caption", [
          { value: 0, label: "Auto", active: !style.wordsPerCaptionUserSet },
          ...[1, 2, 3, 4, 5].map(value => ({ value, label: String(value), active: !!style.wordsPerCaptionUserSet && style.wordsPerCaption === value })),
        ], value => value === 0
          ? onChange({ wordsPerCaption: STUDIO_PRESETS.find(item => item.preset === activePresetName)?.wordsPerCaption ?? 5, wordsPerCaptionUserSet: false })
          : onChange({ wordsPerCaption: value as StudioStyle["wordsPerCaption"], wordsPerCaptionUserSet: true }),
          "Regroups captions; manual line-break edits are cleared in preview and export.")}
        {segmented("Words per line", [
          { value: 0, label: "Auto", active: style.wordsPerLine === 0 },
          ...[1, 2, 3, 4].map(value => ({ value, label: String(value), active: style.wordsPerLine === value })),
        ], value => onChange({ wordsPerLine: value as StudioStyle["wordsPerLine"] }),
          "Auto wraps when a line gets too wide.")}
        {segmented("Text case", [
          { value: "original", label: "Original", active: style.textCase === "original" },
          { value: "upper", label: "UPPER", active: style.textCase === "upper" },
          { value: "lower", label: "Lower", active: style.textCase === "lower" },
        ], value => onChange({ textCase: value }))}
      </fieldset>
      <fieldset className={ui.cxEffects} data-cx-effects aria-label="Caption effects" disabled={disabled}>
        {effectToggle("Pop animation", "Animated entrance as each caption appears.", style.animation !== "none", checked => onChange({ animation: checked ? (STUDIO_PRESETS.find(item => item.preset === activePresetName)?.animation !== "none" ? STUDIO_PRESETS.find(item => item.preset === activePresetName)!.animation : "pop") : "none" }))}
        {effectToggle("Blur", "Soft blur as each caption appears.", style.entranceBlur > 0, checked => { if (!checked && style.entranceBlur > 0) lastBlur.current = style.entranceBlur; onChange({ entranceBlur: checked ? lastBlur.current : 0 }); })}
        {effectToggle("Hover drift", "Subtle floating motion.", style.hoverDrift, checked => onChange({ hoverDrift: checked }))}
        {effectToggle("Remove filler words", "Hide um, uh and similar hesitation sounds.", style.removeFillerWords, checked => onChange({ removeFillerWords: checked }))}
        {effectToggle("Remove punctuation", "Hide punctuation on the video.", style.removePunctuation, checked => onChange({ removePunctuation: checked }))}
        {effectToggle("Emojis", "Add a matching emoji to each caption.", style.emojis, checked => onChange({ emojis: checked }))}
        {effectToggle("Random highlights", "Colour words for extra emphasis.", style.randomHighlights, checked => onChange({ randomHighlights: checked, ...(checked ? { wordHighlight: true } : {}) }))}
      </fieldset>
      <div className={ui.cxAdvancedTitle}>Additional AENural controls</div>
      <fieldset className={ui.quickText} aria-label="Font and caption text" disabled={disabled}>
        <div className={ui.quickRow} role="group" aria-label="Text formatting">
          <button type="button" aria-pressed={style.weight >= 700} title="Bold" onClick={() => onChange({ weight: style.weight >= 700 ? 600 : 800 })}><strong>B</strong></button>
          <button type="button" aria-pressed={style.italic} title="Italic" onClick={() => onChange({ italic: !style.italic })}><em>I</em></button>
          <button type="button" aria-pressed={style.underline} title="Underline" onClick={() => onChange({ underline: !style.underline })}><u>U</u></button>
          <span className={ui.quickDivider} aria-hidden="true" />
          {(["left","center","right"] as const).map(align => <button key={align} type="button" aria-pressed={style.align === align} title={"Align " + align} aria-label={"Align " + align} onClick={() => onChange({ align })}>{align === "left" ? "L" : align === "center" ? "C" : "R"}</button>)}
          <label className={ui.quickSpacing}>Spacing
            <input type="range" min={-2} max={12} step={.5} value={style.letterSpacing} aria-label="Letter spacing" onChange={e => onChange({ letterSpacing: Number(e.target.value) })} />
            <output>{style.letterSpacing}</output>
          </label>
        </div>
        {onCaptionText && <label className={ui.quickCaption}>Caption Text
          <textarea rows={2} dir="auto" maxLength={2000} value={captionText ?? ""} placeholder="Select a caption to edit its text" onChange={e => onCaptionText(e.target.value)} onBlur={() => onCaptionCommit?.()} />
        </label>}
        {onPip && <div className={ui.quickPip}>
          <label>PiP Style
            <select aria-label="PiP style" value={pipAspect ?? "9:16"} disabled={!pipAvailable} onChange={e => onPip(e.target.value, pipSize ?? 28)}>
              <option value="9:16">9:16</option><option value="1:1">1:1</option><option value="4:5">4:5</option><option value="16:9">16:9</option>
            </select>
          </label>
          <label className={ui.quickSpacing}>Size
            <input type="range" min={10} max={90} value={pipSize ?? 28} disabled={!pipAvailable} aria-label="PiP size" onChange={e => onPip(pipAspect ?? "9:16", Number(e.target.value))} />
            <output>{pipSize ?? 28}%</output>
          </label>
          {!pipAvailable && <small>Add a PiP image in Overlays to use PiP style.</small>}
        </div>}
      </fieldset>
      {advancedLocked && <p className={ui.microcopy}>Advanced controls require the Source Window package.</p>}
      <div className={ui.styleGroups}>
      {group("Text", "Size, weight and spacing", "subtitle", false,
        <fieldset className={ui.toolFields} aria-label="Text" disabled={disabled || advancedLocked}>
          {(() => { const auto = style.sizeAuto !== false; const effective = autoCaptionSize(style, frameWidth, frameHeight, durationSeconds); return <>
            <label className={ui.rangeControl}><span>Text size{auto ? " (Auto)" : ""}<output>{effective.toFixed(1)}%</output></span><input type="range" min={1.5} max={12} step={.1} value={effective} onChange={event => onChange({ size: Number(event.target.value), sizeAuto: false })} /></label>
            <p className={styles.note}>{auto ? "Auto size fits this video: reels get bigger captions, landscape and long videos get a smaller, clean size. Move the slider to set your own." : "Manual size. "}{!auto && <button type="button" className="button button-secondary" onClick={() => { const factor = autoCaptionSize({ ...style, size: 10, sizeAuto: true }, frameWidth, frameHeight, durationSeconds) / 10 || 1; onChange({ sizeAuto: true, size: Math.min(12, Math.max(1.5, Math.round(style.size / factor * 10) / 10)) }); }}>Reset to Auto size</button>}</p>
          </>; })()}
          {slider("Font weight", "weight", 100, 900, 100)}
          {toggle("Italic", "italic")}{toggle("Underline", "underline")}{toggle("Strikethrough", "strikethrough")}
          {slider("Letter spacing", "letterSpacing", -2, 12, .5, "%")}{slider("Word spacing", "wordSpacing", -2, 20, .5, "%")}
          {slider("Line spacing", "lineHeight", 1, 1.8, .05)}{slider("Caption width", "maxWidth", 40, frameWidth > frameHeight ? 68 : 94, 1, "%")}{slider("Maximum lines", "maxLines", 1, 4)}
          <label className={styles.inline}><input type="checkbox" checked={style.fit} onChange={event => onChange({ fit: event.target.checked })} />Auto-fit long captions</label>
        </fieldset>)}
      {group("Color and highlight", "Text, spoken word, outline, shadow and background", "eye", false, <>
        <fieldset className={ui.toolFields} aria-label="Color and highlight" disabled={disabled || advancedLocked}>
          <div className={ui.fieldPair}>{color("Text color", "color")}{color("Background color", "highlight")}</div>
          {toggle("Caption background", "background")}
          <div className={ui.fieldPair}>{color("Template color", "templateColor")}{color("Gradient color", "gradientColor")}</div>
          {toggle("Gradient", "gradient")}
          {toggle("Highlight spoken words", "wordHighlight")}
          {style.wordHighlight && <>
            {color("Active word color", "wordColor")}{toggle("Background behind the active word", "wordBackground")}
            {style.wordBackground && <>{color("Active word background", "wordBackgroundColor")}{slider("Active word background opacity", "wordBackgroundOpacity", 0, 1, .05, "%", true)}</>}
          </>}
        </fieldset>
        <fieldset className={ui.toolFields} aria-label="Outline, shadow and background" disabled={disabled || advancedLocked}>
          {slider("Caption opacity", "opacity", .1, 1, .05, "%", true)}
          {style.background && <>{slider("Background opacity", "backgroundOpacity", .05, 1, .05, "%", true)}
            {slider("Horizontal padding", "paddingX", 0, 100, 5, "%")}{slider("Vertical padding", "paddingY", 0, 100, 5, "%")}{slider("Corner radius", "radius", 0, 100, 5, "%")}</>}
          {slider("Outline width", "outline", 0, 20, 1, "%")}{style.outline > 0 && color("Outline color", "outlineColor")}
          {toggle("Text shadow", "shadow")}
          {style.shadow && <>{color("Shadow color", "shadowColor")}{slider("Shadow opacity", "shadowOpacity", 0, 1, .05, "%", true)}{slider("Blur or glow", "shadowBlur", 0, 100, 5, "%")}{slider("Shadow horizontal", "shadowX", -50, 50, 1, "%")}{slider("Shadow vertical", "shadowY", -50, 50, 1, "%")}</>}
        </fieldset>
      </>)}
      {group("Position and rotate", "Place, align and rotate the captions", "crop", false,
        <fieldset className={ui.toolFields} aria-label="Position and rotate" disabled={disabled || advancedLocked}>
          <div className={ui.labeledControl}><span>Position</span><div className={ui.segment} role="group" aria-label="Caption position">{(["bottom", "middle", "top"] as const).map(position => <button key={position} type="button" aria-pressed={style.position === position} onClick={() => onChange({ position })}>{position[0].toUpperCase() + position.slice(1)}</button>)}</div></div>
          {choice("Alignment", "align", [["left","Left"],["center","Center"],["right","Right"]])}
          {slider("Rotate text", "rotation", -30, 30, 1, "\u00b0")}
          {style.rotation !== 0 && <button type="button" className="button button-secondary" onClick={() => onChange({ rotation: 0 })}>Reset rotation</button>}
          {slider("Horizontal position", "x", 0, 100, 1, "%")}{slider("Vertical position", "y", 0, 100, 1, "%")}
          <button type="button" className="button button-secondary" onClick={() => onChange({ x: 50, align: "center" })}>Center horizontally</button>
        </fieldset>)}
      {group("Animation details", "Fine-tune animation type and timing", "spark", false,
        <fieldset className={ui.toolFields} aria-label="Animation details" disabled={disabled || advancedLocked}>
          {animationChoice()}
          {(style.animation !== "none" || style.entranceBlur > 0) && slider("Animation duration", "motionDuration", 80, 1000, 20, "ms")}
          {slider("Entrance blur", "entranceBlur", 0, 100, 5, "%")}
        </fieldset>)}
      {!onTiming && group("Caption continuity", "Control gaps between captions", "clock", false,
        <fieldset className={ui.toolFields} aria-label="Caption continuity" disabled={disabled}>
          {toggle("Close gaps between captions", "closeGaps")}
        </fieldset>)}
      {group("Save or load style", "Reuse your settings, or reset them", "file", false, <>
        <div className={styles.actions}><DownloadButton label="Save style" filename="aenural-caption-style.json" content={() => JSON.stringify({ version: 1, style }, null, 2)} disabled={disabled} variant="secondary" onDownloaded={() => {}} onError={onError} /><button type="button" className="button button-secondary" disabled={disabled} onClick={() => fileInput.current?.click()}>Load style</button><input ref={fileInput} type="file" accept=".json,application/json" className="sr-only" aria-label="Load caption style" disabled={disabled} onChange={async event => { const file = event.target.files?.[0]; event.target.value = ""; if (!file) return; try { if (file.size > 32_768) throw new Error("Choose a style file smaller than 32 KiB."); onPreset(parseStudioStyle(await file.text())); } catch (error) { onError(error instanceof Error ? error.message : "This style could not be loaded."); } }} /></div>
        <fieldset className={ui.toolFields} aria-label="Reset style" disabled={disabled || advancedLocked}>
          <button type="button" className="button button-secondary" onClick={() => { const base = STUDIO_PRESETS.find(item => item.preset === activePresetName) ?? STUDIO_PRESETS[0]; onPreset(base); }}>Reset style</button>
        </fieldset>
      </>)}
      </div>
      </>}
  </div>;
}
