import type { ComponentType } from "react";
import AudioToTextArticle, { articleIntroduction, AudioWorkflowVisual } from "./convert-audio-to-text-online-free";
import SubtitleSyncArticle, { articleIntroduction as subtitleSyncIntroduction } from "./fix-subtitles-out-of-sync";
import SubtitleFormatsArticle, { articleIntroduction as subtitleFormatsIntroduction } from "./srt-vs-vtt-subtitle-formats";
import { batchDrafts } from "./batch-drafts";
import { EditorialDraftBody } from "@/components/blog/editorial-draft";
import styles from "@/components/blog/blog.module.css";

// Blog 01 (rewritten Dec 28, 2026): hero visual in the new site look —
// dark navy panel, glowing outline, caption pills, black/white action.
function AfterEffectsCaptionsVisual() {
  return <div className={styles.articleVisual}>
    <span className={styles.articleVisualTag}>AI Caption Generator Studio</span>
    <div className={styles.articleVisualCaptions} aria-hidden="true">
      <span>Create</span>{" "}<span className={styles.articleVisualActive}>animated</span>{" "}<span>captions</span>
    </div>
    <ol className={styles.articleVisualSteps}>
      <li>Upload</li>{" "}<li>Generate</li><li>Style</li>{" "}<li>Export</li>
    </ol>
    <a className={styles.articleVisualAction} href="/auto-caption-generator">Open Caption Studio →</a>
  </div>;
}
const afterEffectsCaptions = batchDrafts.find(article => article.slug === "after-effects-caption-text-animators")!;

// Blog 02 (rewritten Dec 28, 2026): same new-look hero visual, for the
// Subtitle Translator workflow — timing stays, language changes.
function AfterEffectsSubtitlesVisual() {
  return <div className={styles.articleVisual}>
    <span className={styles.articleVisualTag}>Subtitle Translator</span>
    <div className={styles.articleVisualCaptions} aria-hidden="true">
      <span>Welcome</span>{" "}<span className={styles.articleVisualActive}>→</span>{" "}<span>Bienvenidos</span>
    </div>
    <ol className={styles.articleVisualSteps}>
      <li>Upload SRT</li>{" "}<li>Translate</li><li>Review</li>{" "}<li>Download</li>
    </ol>
    <a className={styles.articleVisualAction} href="/subtitle-translator-online-free">Open Subtitle Translator →</a>
  </div>;
}
const afterEffectsSubtitles = batchDrafts.find(article => article.slug === "after-effects-subtitles-srt-workflow")!;


// Blog 03 (rewritten Dec 28, 2026): same new-look hero visual, for the
// Gemini-powered Caption Studio alternative to CapCut auto captions.
function CapCutCaptionsVisual() {
  return <div className={styles.articleVisual}>
    <span className={styles.articleVisualTag}>Gemini AI Caption Studio</span>
    <div className={styles.articleVisualCaptions} aria-hidden="true">
      <span>Auto</span>{" "}<span className={styles.articleVisualActive}>captions</span>{" "}<span>your way</span>
    </div>
    <ol className={styles.articleVisualSteps}>
      <li>Upload</li>{" "}<li>Generate</li><li>Style</li>{" "}<li>Export</li>
    </ol>
    <a className={styles.articleVisualAction} href="/auto-caption-generator">Open Caption Studio →</a>
  </div>;
}
const capCutCaptions = batchDrafts.find(article => article.slug === "capcut-auto-captions-review")!;


// Blog 04 (rewritten Dec 29, 2026): same new-look hero visual, for the
// one-minute free caption software test in Caption Studio.
function FreeCaptionSoftwareVisual() {
  return <div className={styles.articleVisual}>
    <span className={styles.articleVisualTag}>Free Caption Software Test</span>
    <div className={styles.articleVisualCaptions} aria-hidden="true">
      <span>Test</span>{" "}<span className={styles.articleVisualActive}>one-minute</span>{" "}<span>clip</span>
    </div>
    <ol className={styles.articleVisualSteps}>
      <li>Upload</li>{" "}<li>Generate</li><li>Review</li>{" "}<li>Export</li>
    </ol>
    <a className={styles.articleVisualAction} href="/auto-caption-generator">Open Caption Studio →</a>
  </div>;
}
const freeCaptionSoftware = batchDrafts.find(article => article.slug === "choose-free-caption-software")!;

// Blog 05 (rewritten Dec 29, 2026): same new-look hero visual, for fixing
// subtitle drift before importing the SRT into DaVinci Resolve.
function DaVinciResolveImportVisual() {
  return <div className={styles.articleVisual}>
    <span className={styles.articleVisualTag}>Subtitle Sync Fixer</span>
    <div className={styles.articleVisualCaptions} aria-hidden="true">
      <span>Fix</span>{" "}<span className={styles.articleVisualActive}>subtitle drift</span>{" "}<span>first</span>
    </div>
    <ol className={styles.articleVisualSteps}>
      <li>Upload SRT</li>{" "}<li>Set references</li><li>Fix sync</li>{" "}<li>Import</li>
    </ol>
    <a className={styles.articleVisualAction} href="/subtitle-sync-fixer">Open Subtitle Sync Fixer →</a>
  </div>;
}
const daVinciResolveImport = batchDrafts.find(article => article.slug === "davinci-resolve-import-srt")!;

// Blog 06 (rewritten Dec 29, 2026): same new-look hero visual, for turning
// one exported SRT into VTT and TXT deliverables without re-rendering.
function DaVinciResolveExportVisual() {
  return <div className={styles.articleVisual}>
    <span className={styles.articleVisualTag}>SRT to VTT Converter</span>
    <div className={styles.articleVisualCaptions} aria-hidden="true">
      <span>One SRT</span>{" "}<span className={styles.articleVisualActive}>→</span>{" "}<span>VTT + TXT</span>
    </div>
    <ol className={styles.articleVisualSteps}>
      <li>Export SRT</li>{" "}<li>Convert</li><li>Review</li>{" "}<li>Deliver</li>
    </ol>
    <a className={styles.articleVisualAction} href="/srt-to-vtt">Open SRT to VTT Converter →</a>
  </div>;
}
const daVinciResolveExport = batchDrafts.find(article => article.slug === "davinci-resolve-subtitle-export")!;

// Blog 07 (rewritten Dec 29, 2026): same new-look hero visual, for fixing
// line breaks and reading speed before styling subtitles in Resolve.
function DaVinciResolveStyleVisual() {
  return <div className={styles.articleVisual}>
    <span className={styles.articleVisualTag}>Subtitle Editor</span>
    <div className={styles.articleVisualCaptions} aria-hidden="true">
      <span>Readable</span>{" "}<span className={styles.articleVisualActive}>subtitle</span>{" "}<span>styles</span>
    </div>
    <ol className={styles.articleVisualSteps}>
      <li>Upload SRT</li>{" "}<li>Fix breaks</li><li>Check speed</li>{" "}<li>Style</li>
    </ol>
    <a className={styles.articleVisualAction} href="/srt-editor-online">Open Subtitle Editor →</a>
  </div>;
}
const daVinciResolveStyle = batchDrafts.find(article => article.slug === "davinci-resolve-subtitle-track-style")!;

// Register each reviewed local content module once; routes and layouts stay shared.
export const articleContent: Readonly<Record<string, { introduction: string; Body: ComponentType; Visual?: ComponentType }>> = {
  ...Object.fromEntries(batchDrafts.map(article => [`draft-${article.slug}`, {
    introduction: article.introduction,
    Body: function DraftBody() { return <EditorialDraftBody article={article} />; },
  }])),
  "draft-after-effects-caption-text-animators": { introduction: afterEffectsCaptions.introduction, Body: function AfterEffectsCaptionsBody() { return <EditorialDraftBody article={afterEffectsCaptions} />; }, Visual: AfterEffectsCaptionsVisual },
  "draft-after-effects-subtitles-srt-workflow": { introduction: afterEffectsSubtitles.introduction, Body: function AfterEffectsSubtitlesBody() { return <EditorialDraftBody article={afterEffectsSubtitles} />; }, Visual: AfterEffectsSubtitlesVisual },
  "draft-capcut-auto-captions-review": { introduction: capCutCaptions.introduction, Body: function CapCutCaptionsBody() { return <EditorialDraftBody article={capCutCaptions} />; }, Visual: CapCutCaptionsVisual },
  "draft-choose-free-caption-software": { introduction: freeCaptionSoftware.introduction, Body: function FreeCaptionSoftwareBody() { return <EditorialDraftBody article={freeCaptionSoftware} />; }, Visual: FreeCaptionSoftwareVisual },
  "draft-davinci-resolve-import-srt": { introduction: daVinciResolveImport.introduction, Body: function DaVinciResolveImportBody() { return <EditorialDraftBody article={daVinciResolveImport} />; }, Visual: DaVinciResolveImportVisual },
  "draft-davinci-resolve-subtitle-export": { introduction: daVinciResolveExport.introduction, Body: function DaVinciResolveExportBody() { return <EditorialDraftBody article={daVinciResolveExport} />; }, Visual: DaVinciResolveExportVisual },
  "draft-davinci-resolve-subtitle-track-style": { introduction: daVinciResolveStyle.introduction, Body: function DaVinciResolveStyleBody() { return <EditorialDraftBody article={daVinciResolveStyle} />; }, Visual: DaVinciResolveStyleVisual },
  "audio-to-text-guide": { introduction: articleIntroduction, Body: AudioToTextArticle, Visual: AudioWorkflowVisual },
  "subtitle-sync-guide": { introduction: subtitleSyncIntroduction, Body: SubtitleSyncArticle },
  "subtitle-formats-guide": { introduction: subtitleFormatsIntroduction, Body: SubtitleFormatsArticle },
};
