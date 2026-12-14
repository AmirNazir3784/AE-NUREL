import Link from "@/components/site/page-link";
import { ToolIcon } from "@/components/ui/icon-tile";
import type { ProductIconName } from "@/lib/icons";
import styles from "./lower-homepage.module.css";

// The real 30 tools, with the exact names, one-line descriptions and links
// from the All Tools tabs (src/components/home/all-tools-tabs.tsx). No
// invented content: every card opens the tool it names.
type ToolHighlight = {
  title: string;
  description: string;
  href: string;
  icon: ProductIconName;
};

const tools: ToolHighlight[] = [
  { title: "SRT Editor", description: "Subtitle editor, edit text and timing.", href: "/srt-editor-online", icon: "srt-editor" },
  { title: "SRT Timing Adjuster", description: "Subtitle timing adjuster, shift every subtitle at once.", href: "/srt-timing-adjuster", icon: "srt-timing" },
  { title: "SRT Merger", description: "Combine SRT files into one file.", href: "/srt-merger", icon: "srt-merge" },
  { title: "SRT Splitter", description: "Split SRT files into smaller parts.", href: "/srt-splitter", icon: "srt-split" },
  { title: "Subtitle Sync Fixer", description: "Subtitle sync fixer, fix subtitles out of sync.", href: "/subtitle-sync-fixer", icon: "subtitle-sync" },
  { title: "Subtitle Overlap Fixer", description: "Subtitle overlap fixer, fix lines that overlap.", href: "/subtitle-overlap-fixer", icon: "subtitle-overlap" },
  { title: "SRT to VTT", description: "SRT converter, SRT file to WebVTT.", href: "/srt-to-vtt", icon: "srt-to-vtt" },
  { title: "VTT to SRT", description: "SRT converter, WebVTT file back to SRT.", href: "/vtt-to-srt", icon: "vtt-to-srt" },
  { title: "SRT to TXT", description: "SRT to TXT, subtitles to plain text.", href: "/srt-to-txt", icon: "srt-to-txt" },
  { title: "ASS to SRT", description: "SRT converter, ASS/SSA subtitles to SRT.", href: "/ass-to-srt", icon: "ass-to-srt" },
  { title: "SRT to ASS", description: "SRT converter, SRT subtitles to ASS format.", href: "/srt-to-ass", icon: "srt-to-ass" },
  { title: "SBV to SRT", description: "SBV to SRT, YouTube captions to SRT.", href: "/sbv-to-srt", icon: "vtt-to-srt" },
  { title: "SRT to SBV", description: "SRT converter, SRT subtitles to YouTube SBV.", href: "/srt-to-sbv", icon: "srt-to-vtt" },
  { title: "SRT to MP4", description: "SRT to MP4, burn subtitles into video.", href: "/srt-to-mp4", icon: "video" },
  { title: "SRT to JSON", description: "SRT converter, subtitles into JSON data.", href: "/srt-to-json", icon: "srt-to-json" },
  { title: "VTT to TXT", description: "Convert VTT to TXT, VTT to plain text.", href: "/vtt-to-txt", icon: "srt-to-txt" },
  { title: "Video Compressor", description: "Video compressor online free, shrink any video.", href: "/video-compressor", icon: "video" },
  { title: "Video Cropper", description: "MP4 cropper, crop and resize any video.", href: "/video-cropper", icon: "video" },
  { title: "Compress Video to 10MB", description: "Compress video to 10mb, easy sharing.", href: "/compress-video-to-10mb", icon: "video" },
  { title: "Compress MP4", description: "Compress video 10 mb, reduce any MP4 file.", href: "/compress-mp4", icon: "video" },
  { title: "Reduce Video File Size", description: "Compress video to 10 mb, make videos smaller.", href: "/reduce-video-file-size", icon: "video" },
  { title: "Compress Video for WhatsApp", description: "Compress video for whatsapp, size it right.", href: "/compress-video-for-whatsapp", icon: "video" },
  { title: "MOV Compressor", description: "Compress MOV file, MOV files made smaller.", href: "/mov-compressor", icon: "video" },
  { title: "Audio to Text", description: "Audio to text, transcribe any recording.", href: "/free-audio-to-text-converter-online", icon: "subtitle" },
  { title: "AI Eye Contact", description: "AI eye contact, look at the camera.", href: "/ai-eye-contact", icon: "video" },
  { title: "Auto Caption Generator", description: "Auto caption generator, styled video captions.", href: "/auto-caption-generator", icon: "video" },
  { title: "Podcast to Captions", description: "Turn podcast audio into timed captions.", href: "/podcast-to-captions", icon: "subtitle" },
  { title: "Lyrics to Captions", description: "Extract lyrics from video, timed captions.", href: "/lyrics-to-captions", icon: "subtitle" },
  { title: "Compress Image to 20KB", description: "Photo size reducer 20 kb, shrink any image.", href: "/compress-image-to-20kb", icon: "image" },
  { title: "Green Screen Remover", description: "Green screen remover, remove green-screen background.", href: "/free-green-screen-remover", icon: "video" },
];

function ToolHighlightCard({ tool, hidden }: { tool: ToolHighlight; hidden?: boolean }) {
  return <Link href={tool.href} className={styles.highlightCard} aria-hidden={hidden || undefined} tabIndex={hidden ? -1 : undefined}>
    <ToolIcon name={tool.icon} />
    <span className={styles.highlightBody}>
      <span className={styles.highlightName}>{tool.title}</span>
      <span className={styles.highlightDesc}>{tool.description}</span>
    </span>
    <span className={styles.highlightArrow} aria-hidden="true">→</span>
  </Link>;
}

export function ToolHighlightStrip() {
  return <section className={styles.highlightsSection} aria-labelledby="home-highlights-heading">
    <header className={styles.highlightsHead}>
      <span className={styles.eyebrow}>Free tools</span>
      <h2 id="home-highlights-heading" className={styles.highlightsTitle}>One tool for every editing job</h2>
      <p className={styles.highlightsLead}>All 30 free tools, right in your browser. No account, no install — click a card to open it.</p>
    </header>
    <div className={styles.highlightsScroller}>
      {/* The card list is rendered twice so the marquee can loop seamlessly:
          the track translates 0 to -50%, exactly one copy of the list. The
          second copy is hidden from screen readers and from keyboard tabbing. */}
      <div className={styles.highlightsTrack}>
        {tools.map(tool => <ToolHighlightCard key={tool.href} tool={tool} />)}
        {tools.map(tool => <ToolHighlightCard key={`repeat-${tool.href}`} tool={tool} hidden />)}
      </div>
    </div>
  </section>;
}
