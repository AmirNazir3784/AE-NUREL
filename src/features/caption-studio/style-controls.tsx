"use client";
import { PricingLink } from "@/components/site/pricing-link";

import { useId, useRef, useState, type CSSProperties } from "react";
import { DownloadButton } from "@/components/tools/download-button";
import { STUDIO_FONTS, STUDIO_PRESETS, parseStudioStyle, type StudioStyle } from "./studio-core";
import { STUDIO_ANIMATIONS } from "./studio-motion";
import styles from "./studio.module.css";
import gallery from "./style-presets.module.css";
import ui from "./workbench.module.css";
import { InspectorDetail, ToolHeading, ToolRow } from "./inspector-ui";
import type { CaptionAccess } from "../membership/caption-policy";
import { Icon } from "@/components/ui/icon";
type NumericKey = { [K in keyof StudioStyle]: StudioStyle[K] extends number ? K : never }[keyof StudioStyle];
const PRESETS_PER_PAGE = 6;
const FEATURED_PRESETS = ["Clean", "Bold", "Outline", "Highlight", "Pop", "Creator"];
const PRESET_ORDER = [
  ...FEATURED_PRESETS.flatMap(name => STUDIO_PRESETS.find(preset => preset.preset === name) ?? []),
  ...STUDIO_PRESETS.filter(preset => !FEATURED_PRESETS.includes(preset.preset)),
];
const PRESET_NOTES: Record<string, string> = {
  Clean: "Everyday subtitles", Bold: "Big type for short videos", Outline: "Contrast on bright footage",
  Highlight: "Blue backing on busy scenes", Pop: "Butter-yellow badge", Creator: "Amber spoken-word highlight",
  Documentary: "Warm serif for narration", Podcast: "Compact for talking heads", Pulse: "Mint spoken-word highlight",
  "Film Title": "Centered opening cards", Broadcast: "Classic news strip", "Viral Bold": "Tall, compact uppercase",
  Editorial: "Quiet serif subtitles", "Modern Clean": "Low-profile dark backing",
};

type ColorKey = "color" | "highlight" | "outlineColor" | "shadowColor" | "wordColor" | "wordBackgroundColor";

export function StyleControls({ style, disabled, access, wordTimingAvailable = false, onChange, onPreset, onError }: { style: StudioStyle; disabled: boolean; access?:CaptionAccess; wordTimingAvailable?: boolean; onChange: (value: Partial<StudioStyle>) => void; onPreset: (value: StudioStyle) => void; onError: (message: string) => void }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [panel, setPanel] = useState<"customize" | "typography" | "appearance" | "words" | "position" | "save">("customize");
  const [presetCount, setPresetCount] = useState(PRESETS_PER_PAGE);
  const galleryId = useId();
  const focusArea = useRef<HTMLDivElement>(null);
  function show(next: typeof panel) {
    setPanel(next);
    requestAnimationFrame(() => focusArea.current?.focus({ preventScroll: true }));
  }
  const advancedLocked = !!access && !access.advanced;
  const sampleStyle: CSSProperties = {
    "--sample-x": `${Math.max(9, Math.min(91, style.x))}%`,
    "--sample-y": `${Math.max(15, Math.min(85, style.y))}%`,
    "--sample-rotation": `${style.rotation}deg`,
    "--sample-width": `${style.maxWidth}%`,
    fontFamily: style.font === "Inter" ? "var(--font-platform, Inter), sans-serif"
      : style.font === "Sora" ? "var(--font-heading, Sora), sans-serif" : `"${style.font}", sans-serif`,
    fontSize: `clamp(11px, ${style.size * 1.16}cqi, 32px)`,
    fontWeight: style.weight, fontStyle: style.italic ? "italic" : undefined,
    color: style.color, opacity: style.opacity,
    lineHeight: style.lineHeight, textAlign: style.align,
    letterSpacing: `${style.letterSpacing / 100}em`, wordSpacing: `${style.wordSpacing / 100}em`,
    textTransform: style.textCase === "original" ? undefined : style.textCase === "upper" ? "uppercase" : "lowercase",
    textDecoration: [style.underline ? "underline" : "", style.strikethrough ? "line-through" : ""].filter(Boolean).join(" "),
    textShadow: style.shadow ? `${style.shadowX / 4}px ${style.shadowY / 4}px ${style.shadowBlur / 4}px ${style.shadowColor}${Math.round(style.shadowOpacity * 255).toString(16).padStart(2, "0")}` : undefined,
    WebkitTextStroke: style.outline ? `${style.outline / 6}px ${style.outlineColor}` : undefined,
    paintOrder: "stroke fill",
  } as CSSProperties;
  const sample = <figure className={gallery.sample}>
    <figcaption className={gallery.sampleHeader}><span><i aria-hidden="true" />Style preview</span><b title={style.preset}>{style.preset}</b></figcaption>
    <div className={gallery.sampleScene}>
      <span className={gallery.safeFrame} aria-hidden="true" />
      <span className={gallery.sampleCaption} style={sampleStyle}>
        <span className={gallery.sampleText} style={style.background ? {
          backgroundColor: `${style.highlight}${Math.round(style.backgroundOpacity * 255).toString(16).padStart(2, "0")}`,
          borderRadius: style.radius / 3, padding: `${style.paddingY / 7}px ${style.paddingX / 6}px`,
        } : undefined}>
          Your caption <span className={gallery.spoken} style={style.wordHighlight && wordTimingAvailable ? {
            color: style.wordColor,
            backgroundColor: style.wordBackground ? `${style.wordBackgroundColor}${Math.round(style.wordBackgroundOpacity * 255).toString(16).padStart(2, "0")}` : undefined,
          } : undefined}>goes here</span>
        </span>
      </span>
    </div>
    <small>{style.wordHighlight && !wordTimingAvailable ? "Generate captions with word timing to preview spoken-word highlights." : "Sample text · preview actual captions on your video."}</small>
  </figure>;
  const toggle = (label: string, key: "background" | "shadow" | "wordHighlight" | "wordBackground" | "italic" | "underline" | "strikethrough" | "fit", blocked = false) => <label className={ui.switchLabel}><span>{label}</span><input type="checkbox" checked={style[key]} disabled={blocked} onChange={e => onChange({ [key]: e.target.checked })} /></label>;
  function slider(label: string, key: NumericKey, min: number, max: number, step = 1, unit = "", ratio = false) {
    return <label className={ui.rangeControl}><span>{label}<output>{ratio ? Math.round(style[key] * 100) : style[key]}{unit}</output></span><input type="range" min={min} max={max} step={step} value={style[key]} onChange={event => onChange({ [key]: Number(event.target.value) })} /></label>;
  }
  function color(label: string, key: ColorKey) { return <label>{label}<span className={ui.colorWell}><input type="color" value={style[key]} onChange={event => onChange({ [key]: event.target.value, ...(key === "highlight" ? { background: true } : key === "wordColor" ? { wordHighlight: true } : {}) })} /><code>{style[key].toUpperCase()}</code></span></label>; }
  function choice(label: string, key: keyof StudioStyle, options: readonly (readonly [string,string])[]) { return <label>{label}<select disabled={key==="animation"&&!!access&&!access.advanced} value={String(style[key])} onChange={event => onChange({ [key]: event.target.value })}>{options.map(([value,text]) => <option key={value} value={value} disabled={key==="font"&&!!access&&!access.premium&&!["Inter","Sora","Arial"].includes(value)}>{text}{key==="font"&&!!access&&!access.premium&&!["Inter","Sora","Arial"].includes(value)?" · Premium":""}</option>)}</select></label>; }
  const visiblePresets = PRESET_ORDER.slice(0, presetCount);
  function presetButton(preset: StudioStyle) {
    const locked = !!access?.presets && !access.presets.includes(preset.preset);
    const hasWordSample = preset.wordHighlight && wordTimingAvailable;
    const specimenStyle: CSSProperties = {
      fontFamily: preset.font === "Inter" ? "var(--font-platform, Inter), sans-serif" : preset.font === "Sora" ? "var(--font-heading, Sora), sans-serif" : preset.font,
      fontSize: Math.max(10, Math.min(17, preset.size * 2.35)), fontWeight: preset.weight,
      fontStyle: preset.italic ? "italic" : undefined, color: preset.color, opacity: preset.opacity,
      letterSpacing: preset.letterSpacing ? `${preset.letterSpacing / 100}em` : undefined,
      lineHeight: preset.lineHeight, textTransform: preset.textCase === "original" ? undefined : preset.textCase === "upper" ? "uppercase" : "lowercase",
      textDecoration: [preset.underline ? "underline" : "", preset.strikethrough ? "line-through" : ""].filter(Boolean).join(" "),
      WebkitTextStroke: preset.outline ? `${preset.outline / 6}px ${preset.outlineColor}` : undefined, paintOrder: "stroke fill",
      textShadow: preset.shadow ? `${preset.shadowX / 6}px ${preset.shadowY / 5}px ${preset.shadowBlur / 5}px ${preset.shadowColor}${Math.round(preset.shadowOpacity * 255).toString(16).padStart(2, "0")}` : undefined,
      backgroundColor: preset.background ? `${preset.highlight}${Math.round(preset.backgroundOpacity * 255).toString(16).padStart(2, "0")}` : undefined,
      borderRadius: preset.radius / 5, padding: preset.background ? `${preset.paddingY / 7}px ${preset.paddingX / 6}px` : undefined,
    };
    const hint = preset.wordHighlight && !wordTimingAvailable ? "Word highlight needs timing" : PRESET_NOTES[preset.preset];
    return <button aria-label={preset.preset + (locked ? " · Premium, locked" : "")} type="button" key={preset.preset}
      aria-pressed={style.preset === preset.preset} disabled={disabled || locked}
      title={locked ? "Included with the Source Window package" : undefined} className={gallery.card} onClick={() => onPreset(preset)}>
      <span className={gallery.stage} data-position={preset.position} aria-hidden="true">
        <span className={gallery.specimen} style={specimenStyle}>Make it <span className={gallery.spoken} style={hasWordSample ? { color: preset.wordColor, backgroundColor: preset.wordBackground ? `${preset.wordBackgroundColor}${Math.round(preset.wordBackgroundOpacity * 255).toString(16).padStart(2, "0")}` : undefined } : undefined}>yours</span></span>
      </span>
      <span className={gallery.details}><strong>{preset.preset}</strong>{hint && <small>{hint}</small>}</span>
      {locked && <span className={gallery.lock} aria-hidden="true"><Icon name="lock" size={10} /> Premium</span>}
    </button>;
  }
  const titles = { typography: "Typography and lines", appearance: "Color, outline and shadow", words: "Word highlighting", position: "Precise position", save: "Save or load your style" };
  return <div ref={focusArea} tabIndex={-1} className={ui.styleWorkspace}>
    {panel === "customize" ? <>
      <section className={gallery.presetPanel} aria-label="Caption presets">
        <div className={gallery.heading}><h3>Caption presets</h3><span>{visiblePresets.length} of {PRESET_ORDER.length}</span></div>
        <div id={galleryId} className={gallery.gallery}>{visiblePresets.map(presetButton)}</div>
        <button type="button" className={gallery.more} aria-controls={galleryId}
          onClick={() => setPresetCount(count => count >= PRESET_ORDER.length ? PRESETS_PER_PAGE : Math.min(PRESET_ORDER.length, count + PRESETS_PER_PAGE))}>
          {visiblePresets.length < PRESET_ORDER.length ? "Load more presets" : "Show fewer presets"}
        </button>
        <span className={gallery.srOnly} role="status">{visiblePresets.length} of {PRESET_ORDER.length} caption presets shown.</span>
        {access && !access.premium && <p className={styles.note}>Five starter styles are included free. <PricingLink href="/pricing#plans">Unlock all styles and advanced controls with the Source Window package.</PricingLink></p>}
      </section>
      <ToolHeading title="Customize captions" description="Changes apply to all captions." />
      {sample}
      <fieldset className={ui.toolFields} aria-label="Common caption settings" disabled={disabled}>
        <div className={ui.labeledControl}><span>Position</span><div className={ui.segment} role="group" aria-label="Caption position">{(["bottom", "middle", "top"] as const).map(position => <button key={position} type="button" aria-pressed={style.position === position} onClick={() => onChange({ position })}>{position}</button>)}</div></div>
        <div className={ui.fieldPair}>{choice("Font", "font", STUDIO_FONTS.map(font => [font,font] as const))}{choice("Animation", "animation", STUDIO_ANIMATIONS)}</div>
        {slider("Text size", "size", 2.5, 12, .1, "%")}
        {style.animation !== "none" && slider("Animation duration", "motionDuration", 80, 1000, 20, "ms")}
        {toggle("Caption background", "background")}
      </fieldset>
      <div className={ui.toolList}>
        <ToolRow title="Typography and lines" description="Weight, spacing and line wrap" icon="subtitle" onClick={() => show("typography")} />
        <ToolRow title="Color, outline and shadow" description="Contrast and readability" icon="eye" onClick={() => show("appearance")} />
        <ToolRow title="Word highlighting" description={wordTimingAvailable ? "Highlight speech as it plays" : "Needs generated word timing"} icon="spark" onClick={() => show("words")} />
        <ToolRow title="Precise position" description="Offsets and alignment" icon="crop" onClick={() => show("position")} />
        <ToolRow title="Save or load style" description="Reuse your settings" icon="file" onClick={() => show("save")} />
      </div>
    </> : <InspectorDetail title={titles[panel]} label="Style" onBack={() => show("customize")}>
      {panel === "save" ? <><div className={styles.actions}><DownloadButton label="Save style" filename="aenural-caption-style.json" content={() => JSON.stringify({ version: 1, style }, null, 2)} disabled={disabled} variant="secondary" onDownloaded={() => {}} onError={onError} /><button type="button" className="button button-secondary" disabled={disabled} onClick={() => fileInput.current?.click()}>Load style</button><input ref={fileInput} type="file" accept=".json" className="sr-only" aria-label="Load caption style" disabled={disabled} onChange={async event => { const file = event.target.files?.[0]; event.target.value = ""; if (!file) return; try { if (file.size > 32_768) throw new Error("Choose a style file smaller than 32 KiB."); onPreset(parseStudioStyle(await file.text())); } catch (error) { onError(error instanceof Error ? error.message : "This style could not be loaded."); } }} /></div></> : <>
        {(panel === "appearance" || panel === "typography" || panel === "position") && sample}
        {advancedLocked && <p className={ui.microcopy}>Advanced controls require the Source Window package.</p>}
        <fieldset className={ui.toolFields} aria-label={titles[panel]} disabled={disabled}>
          {panel === "appearance" && <>
            <div className={ui.fieldPair}>{color("Text color", "color")}{color("Background color", "highlight")}</div>
            {toggle("Caption background", "background")}
          </>}
        </fieldset>
        <fieldset className={ui.toolFields} aria-label="Advanced caption controls" disabled={disabled || advancedLocked}>
          {panel === "typography" && <>        <p className={styles.note}>Inter, Sora and five open-license fonts are built in. Other fonts use your device.</p>
        {slider("Font weight", "weight", 100, 900, 100)}
        {toggle("Italic", "italic")}{toggle("Underline", "underline")}{toggle("Strikethrough", "strikethrough")}
        {choice("Alignment", "align", [["left","Left"],["center","Center"],["right","Right"]])}
        {choice("Letter case", "textCase", [["original","Original"],["upper","UPPERCASE"],["lower","lowercase"]])}
        {slider("Letter spacing", "letterSpacing", -2, 12, .5, "%")}{slider("Word spacing", "wordSpacing", -2, 20, .5, "%")}
        {slider("Line spacing", "lineHeight", 1, 1.8, .05)}{slider("Caption width", "maxWidth", 40, 94, 1, "%")}{slider("Maximum lines", "maxLines", 1, 4)}
        <label className={styles.inline}><input type="checkbox" checked={style.fit} onChange={event => onChange({ fit: event.target.checked })} />Auto-fit long captions</label><p className={styles.note}>Fits long captions automatically without changing their words.</p>
</>}
          {panel === "appearance" && <>
            {slider("Caption opacity", "opacity", .1, 1, .05, "%", true)}
            {style.background && <>{slider("Background opacity", "backgroundOpacity", .05, 1, .05, "%", true)}
              {slider("Horizontal padding", "paddingX", 0, 100, 5, "%")}{slider("Vertical padding", "paddingY", 0, 100, 5, "%")}{slider("Corner radius", "radius", 0, 100, 5, "%")}</>}
            {slider("Outline width", "outline", 0, 20, 1, "%")}{style.outline > 0 && color("Outline color", "outlineColor")}
            {toggle("Text shadow", "shadow")}
            {style.shadow && <>{color("Shadow color", "shadowColor")}{slider("Shadow opacity", "shadowOpacity", 0, 1, .05, "%", true)}{slider("Blur or glow", "shadowBlur", 0, 100, 5, "%")}{slider("Shadow horizontal", "shadowX", -50, 50, 1, "%")}{slider("Shadow vertical", "shadowY", -50, 50, 1, "%")}</>}
          </>}
          {panel === "words" && <>
            {toggle("Highlight spoken words", "wordHighlight", !wordTimingAvailable)}
            {wordTimingAvailable && style.wordHighlight ? <>
              {color("Active word color", "wordColor")}{toggle("Background behind the active word", "wordBackground")}
              {style.wordBackground && <>{color("Active word background", "wordBackgroundColor")}{slider("Active word background opacity", "wordBackgroundOpacity", 0, 1, .05, "%", true)}</>}
              <p className={ui.microcopy}>Editing text or timing pauses word highlighting on that cue.</p>
            </> : !wordTimingAvailable && <p className={ui.microcopy}>Generate captions for word timing. Imported SRT or VTT files do not contain it.</p>}
          </>}
          {panel === "position" && <>
            {slider("Horizontal position", "x", 0, 100, 1, "%")}{slider("Vertical position", "y", 0, 100, 1, "%")}{slider("Rotation", "rotation", -20, 20, 1, "°")}
            <button type="button" className="button button-secondary" onClick={() => onChange({ x: 50, align: "center" })}>Center horizontally</button>
          </>}
        </fieldset>
      </>}
    </InspectorDetail>}
  </div>;
}
