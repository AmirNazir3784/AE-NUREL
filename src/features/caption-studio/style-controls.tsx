"use client";
import { PricingLink } from "@/components/site/pricing-link";

import { useRef, useState, type CSSProperties } from "react";
import { DownloadButton } from "@/components/tools/download-button";
import { STUDIO_FONTS, STUDIO_PRESETS, parseStudioStyle, type StudioStyle } from "./studio-core";
import { STUDIO_ANIMATIONS } from "./studio-motion";
import styles from "./studio.module.css";
import ui from "./workbench.module.css";
import { InspectorDetail, ToolHeading, ToolRow } from "./inspector-ui";
import type { CaptionAccess } from "../membership/caption-policy";
import { Icon } from "@/components/ui/icon";
type NumericKey = { [K in keyof StudioStyle]: StudioStyle[K] extends number ? K : never }[keyof StudioStyle];
type ColorKey = "color" | "highlight" | "outlineColor" | "shadowColor" | "wordColor" | "wordBackgroundColor";

export function StyleControls({ style, disabled, access, wordTimingAvailable = false, onChange, onPreset, onError }: { style: StudioStyle; disabled: boolean; access?:CaptionAccess; wordTimingAvailable?: boolean; onChange: (value: Partial<StudioStyle>) => void; onPreset: (value: StudioStyle) => void; onError: (message: string) => void }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [panel, setPanel] = useState<"templates" | "customize" | "typography" | "appearance" | "words" | "position" | "save">("customize");
  const focusArea = useRef<HTMLDivElement>(null);
  function show(next: typeof panel) {
    setPanel(next);
    requestAnimationFrame(() => focusArea.current?.focus({ preventScroll: true }));
  }
  const advancedLocked = !!access && !access.advanced;
  const sampleStyle: CSSProperties = { fontFamily: style.font, fontWeight: style.weight, fontStyle: style.italic ? "italic" : undefined, color: style.color, textTransform: style.textCase === "original" ? undefined : style.textCase === "upper" ? "uppercase" : "lowercase", textDecoration: [style.underline ? "underline" : "", style.strikethrough ? "line-through" : ""].filter(Boolean).join(" "), opacity: style.opacity, backgroundColor: style.background ? `${style.highlight}${Math.round(style.backgroundOpacity * 255).toString(16).padStart(2, "0")}` : "transparent", borderRadius: Math.min(12, style.radius / 3), textShadow: style.shadow ? `0 2px ${Math.max(1, style.shadowBlur / 7)}px ${style.shadowColor}` : undefined, WebkitTextStroke: style.outline ? `${style.outline / 10}px ${style.outlineColor}` : undefined, fontSize: `${Math.min(25, Math.max(12, style.size * 3))}px` };
  const sample = <div className={ui.styleSample} data-position={style.position}><small>Style sample</small><b style={sampleStyle}>Your caption here</b></div>;
  const toggle = (label: string, key: "background" | "shadow" | "wordHighlight" | "wordBackground" | "italic" | "underline" | "strikethrough" | "fit", blocked = false) => <label className={ui.switchLabel}><span>{label}</span><input type="checkbox" checked={style[key]} disabled={blocked} onChange={e => onChange({ [key]: e.target.checked })} /></label>;
  function slider(label: string, key: NumericKey, min: number, max: number, step = 1, unit = "", ratio = false) {
    return <label className={ui.rangeControl}><span>{label}<output>{ratio ? Math.round(style[key] * 100) : style[key]}{unit}</output></span><input type="range" min={min} max={max} step={step} value={style[key]} onChange={event => onChange({ [key]: Number(event.target.value) })} /></label>;
  }
  function color(label: string, key: ColorKey) { return <label>{label}<span className={ui.colorWell}><input type="color" value={style[key]} onChange={event => onChange({ [key]: event.target.value, ...(key === "highlight" ? { background: true } : key === "wordColor" ? { wordHighlight: true } : {}) })} /><code>{style[key].toUpperCase()}</code></span></label>; }
  function choice(label: string, key: keyof StudioStyle, options: readonly (readonly [string,string])[]) { return <label>{label}<select disabled={key==="animation"&&!!access&&!access.advanced} value={String(style[key])} onChange={event => onChange({ [key]: event.target.value })}>{options.map(([value,text]) => <option key={value} value={value} disabled={key==="font"&&!!access&&!access.premium&&!["Inter","Sora","Arial"].includes(value)}>{text}{key==="font"&&!!access&&!access.premium&&!["Inter","Sora","Arial"].includes(value)?" · Premium":""}</option>)}</select></label>; }
  function presetButton(preset: StudioStyle) { const locked=!!access?.presets&&!access.presets.includes(preset.preset);return <button aria-label={preset.preset+(locked?" · Premium, locked":"")} type="button" key={preset.preset} aria-pressed={style.preset === preset.preset} disabled={disabled||!!access?.presets&&!access.presets.includes(preset.preset)} title={access?.presets&&!access.presets.includes(preset.preset)?"Included with the Source Window package":undefined} className={styles.preset} onClick={() => onPreset(preset)}><span style={{ fontFamily: ["Inter", "Sora"].includes(preset.font) ? `var(--font-${preset.font === "Sora" ? "heading" : "platform"})` : preset.font, fontWeight: preset.weight, color: preset.color, textShadow: preset.shadow ? `0 1px ${preset.shadowBlur / 10}px ${preset.shadowColor}` : "none", WebkitTextStroke: preset.outline ? `${preset.outline / 10}px ${preset.outlineColor}` : undefined, fontStyle: preset.italic ? "italic" : "normal", textDecoration: preset.underline ? "underline" : preset.strikethrough ? "line-through" : undefined, textTransform: preset.textCase === "upper" ? "uppercase" : preset.textCase === "lower" ? "lowercase" : undefined }}><b style={{ background: preset.background ? preset.highlight : undefined, borderRadius: preset.radius / 5, padding: preset.background ? "3px 6px" : undefined }}>Make it yours</b></span><small>{preset.preset}{locked&&<span className={styles.presetLock}><Icon name="lock" size={12}/> Premium</span>}</small></button>; }
  const titles = { templates: "Caption styles", typography: "Typography and lines", appearance: "Color, outline and shadow", words: "Word highlighting", position: "Precise position", save: "Save or load your style" };
  return <div ref={focusArea} tabIndex={-1} className={ui.styleWorkspace}>
    {panel === "customize" ? <>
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
        <ToolRow title="Browse presets" icon="grid" onClick={() => show("templates")} />
      </div>
    </> : <InspectorDetail title={titles[panel]} label="Style" onBack={() => show("customize")}>
      {panel === "templates" ? <>
    {access&&!access.premium&&<p id="style-package" className={styles.note}>Five starter styles are included free. <PricingLink href="/pricing#plans">Unlock all styles and advanced controls with the Source Window package.</PricingLink></p>}<div className={styles.presets}>{STUDIO_PRESETS.map(presetButton)}</div>
</> : panel === "save" ? <><div className={styles.actions}><DownloadButton label="Save style" filename="aenural-caption-style.json" content={() => JSON.stringify({ version: 1, style }, null, 2)} disabled={disabled} variant="secondary" onDownloaded={() => {}} onError={onError} /><button type="button" className="button button-secondary" disabled={disabled} onClick={() => fileInput.current?.click()}>Load style</button><input ref={fileInput} type="file" accept=".json" className="sr-only" aria-label="Load caption style" disabled={disabled} onChange={async event => { const file = event.target.files?.[0]; event.target.value = ""; if (!file) return; try { if (file.size > 32_768) throw new Error("Choose a style file smaller than 32 KiB."); onPreset(parseStudioStyle(await file.text())); } catch (error) { onError(error instanceof Error ? error.message : "This style could not be loaded."); } }} /></div></> : <>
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
