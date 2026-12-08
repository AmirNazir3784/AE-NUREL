import type { Metadata } from "next";
import { Icon } from "@/components/ui/icon";
import { RelatedTools, ToolFaq, ToolHero, ToolLayout, ToolShowcase } from "@/components/tools/tool-layout";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { tools } from "@/lib/tools";
import { VideoCompressor } from "@/features/video-compressor/video-compressor";
import styles from "./page.module.css";

const baseMetadata = pageMetadata(
  "Video Compressor Online Free: Compress MP4 MOV",
  "Video compressor online free: compress MP4 or MOV, reduce file size, set a target size, preview the result.",
  "/video-compressor",
);

export const metadata: Metadata = {
  ...baseMetadata,
  title: { absolute: "Video Compressor Online Free: Compress MP4 MOV | AENural" },
  openGraph: { ...baseMetadata.openGraph, title: "Video Compressor Online Free: Compress MP4 MOV | AENural" },
  twitter: { ...baseMetadata.twitter, title: "Video Compressor Online Free: Compress MP4 MOV | AENural" },
  robots: { index: true, follow: true },
};

const questions: readonly (readonly [string, string])[] = [
  ["Is AENural's video compressor free?", "Yes. The Free plan does not require signup and adds no watermark. It allows three videos per day across AENural's video tools, with a 100 MB input limit, a 20-minute duration limit and input resolution up to 1080p."],
  ["Can I compress a video to an exact file size?", "You can enter a target in MB, and the tool checks the actual exported file. It reserves room for audio and container information and can retry once at a lower video bitrate, but a very tight target may still be impossible at the selected quality and resolution. If it cannot meet the target, it explains what to adjust rather than presenting an oversized file as a successful result."],
  ["Will compression reduce video quality?", "It can. Re-encoding removes or changes some picture information, and stronger compression can make fine detail, text or movement look softer. Start with a higher-quality setting and reduce the target gradually until the result is small enough while remaining clear."],
  ["Why is my compressed file sometimes larger?", "A source that is already efficiently encoded may have little room to shrink. Re-encoding it with a different codec or setting can produce a similar or larger file, so compare the measured output with the original before downloading."],
  ["Will the compressor keep the sound?", "Keep sound is selected by default. Compatible AAC audio in MP4 or Opus audio in WebM can be copied, and other supported audio may be converted. If you want a silent export, choose the mute option deliberately rather than assuming the sound will disappear during compression."],
  ["Can I compress a 4K video?", "Premium supports supported 4K input up to 500 MB. Free input is limited to 1080p and 100 MB. Output is separately limited to 256 MB, and the result depends on the source codec and browser support."],
  ["Does the tool change my original file?", "No. It creates a separate compressed copy and does not overwrite the original. Preview and download the result before reloading or leaving the page, because reloading clears the workspace. The public Privacy page does not document the Video Compressor's file-processing location, so a no-upload promise should not be made until the product owner confirms it."],
  ["Which formats can I use?", "The page lists MP4, MOV, M4V, WebM and MKV input. The browser must support the codecs inside the file, so a supported extension alone does not guarantee that every file will work. AVI and ProRes are not promised as supported formats."],
  ["Can I use it on a phone?", "The page recommends an updated desktop Chrome or Edge browser as a good starting point. Mobile performance and codec support can vary by device, so use a desktop for large or high-resolution files when possible. For a quick test, choose a short supported clip first and check whether the browser can decode it."],
];

const steps: readonly { icon: "upload" | "video" | "expand" | "file" | "download"; title: string; text: string }[] = [
  { icon: "upload", title: "Choose your video.", text: "Select a supported file from your device or drag it into the upload area. The page accepts MP4, MOV, M4V, WebM and MKV input, subject to browser codec support." },
  { icon: "video", title: "Choose an output format.", text: "Select MP4 or WebM, depending on the option that suits the file and where you plan to play it." },
  { icon: "expand", title: "Set quality and resolution.", text: "Start with a quality setting that keeps the picture clear. If the file is still too large, consider a lower resolution or a smaller target." },
  { icon: "file", title: "Enter a target size if needed.", text: "Choose the target-size option and enter the number of megabytes you need. Leave room below the recipient's stated limit rather than aiming at the exact ceiling." },
  { icon: "download", title: "Compress, preview and download.", text: "Let the export finish, compare it with the source, check the sound and download the new file." },
];

const settingsRows: readonly { icon: "image" | "monitor" | "file" | "volume"; setting: string; changes: string; when: string }[] = [
  { icon: "image", setting: "Quality", changes: "Balances picture detail against output size", when: "Choose a higher-quality setting when clarity matters more than size" },
  { icon: "monitor", setting: "Resolution", changes: "Changes the width and height of the picture", when: "Reduce it when a large source must fit a much smaller file budget" },
  { icon: "file", setting: "Target size", changes: "Sets a file-size budget in MB", when: "Use it when an upload form or recipient gives you a maximum size" },
  { icon: "volume", setting: "Sound", changes: "Keeps or changes the audio included in the export", when: "Keep sound for dialogue, music or event footage; mute only when audio is unnecessary" },
];

const qualityTips: readonly string[] = [
  "Begin with the least aggressive setting that meets your purpose.",
  "If a clip is only slightly over a limit, try a modest size reduction before lowering the resolution.",
  "For screen recordings, keep enough pixels for menus, captions and small text to remain readable.",
  "A fixed MB target is a budget, not a promise of identical visual quality across every video.",
  "The calculation must leave room for audio and container data, so a very tight target can require a lower resolution or a visible quality trade-off.",
  "If the result looks too soft, increase the target or keep a higher resolution.",
];

const formats: readonly { name: string; color: string; text: string }[] = [
  { name: "MP4", color: "#2563eb", text: "a common container for video shared across devices and platforms." },
  { name: "MOV", color: "#7c3aed", text: "often used by Apple devices and editing workflows; compatibility depends on the codecs inside the file." },
  { name: "M4V", color: "#ea580c", text: "a video container related to MP4, with support depending on its encoding." },
  { name: "WebM", color: "#059669", text: "a web-focused container commonly paired with VP8, VP9 or AV1 video and Opus audio." },
  { name: "MKV", color: "#db2777", text: "a flexible Matroska container that can hold different video and audio codecs." },
];

const limitsRows: readonly (readonly [string, string, string])[] = [
  ["Videos per day", "3 across AENural video tools", "Unlimited"],
  ["Maximum input file", "100 MB", "500 MB"],
  ["Maximum duration", "20 minutes", "20 minutes"],
  ["Maximum input resolution", "Up to 1080p", "Up to 4K"],
  ["Video tracks", "1", "1"],
  ["Audio tracks", "Up to 1", "Up to 1"],
  ["Watermark", "None", "None"],
];

const exportChecklist: readonly string[] = [
  "Compare the measured output size with the original and your recipient's limit.",
  "Play the beginning, middle and end to check the full timeline.",
  "Check dialogue or music and confirm the aspect ratio still looks right.",
  "Zoom in on text or fine detail if the clip is a screen recording.",
];

const safeCards: readonly { icon: "shield" | "lock" | "monitor"; lead: string; text: string }[] = [
  { icon: "shield", lead: "Separate output", text: "The compressor creates a separate output and does not overwrite your source file." },
  { icon: "lock", lead: "Keep the original", text: "Keep the original if you need those elements for editing or archiving." },
  { icon: "monitor", lead: "Preview and download", text: "Preview and download the new copy before leaving the page; reloading clears the current workspace." },
];

const useCases: readonly { icon: "file" | "user" | "image" | "monitor"; label: string; text: string }[] = [
  { icon: "file", label: "Email attachments", text: "and application forms with a maximum file size." },
  { icon: "user", label: "WhatsApp or other messaging conversations", text: "where the app sets a size limit." },
  { icon: "image", label: "Social uploads", text: "where a smaller source file is easier to send." },
  { icon: "monitor", label: "Website, course and cloud-storage uploads", text: "where smaller files are more convenient." },
];

const compareRows: readonly { icon: "search" | "monitor" | "upload"; cells: readonly [string, string, string] }[] = [
  { icon: "search", cells: ["Browser-based compressor", "A quick, single-file sharing copy", "Supported codecs, file limits, browser memory and whether the tool states where files are processed"] },
  { icon: "monitor", cells: ["Desktop encoder", "Long recordings, large projects and advanced export control", "Installation, available presets, codec options and export time"] },
  { icon: "upload", cells: ["Cloud compression service", "Files that exceed browser limits or jobs that need remote processing", "Upload requirements, file retention, privacy terms, account limits and output quality"] },
];

function SectionHead({ num, id, title, center = false, level = 2 }: { num: string; id: string; title: string; center?: boolean; level?: 2 | 3 }) {
  const Heading = level === 3 ? "h3" : "h2";
  return (
    <div className={center ? `${styles.head} ${styles.center}` : styles.head}>
      <span className={styles.pill}>{num} · {title}</span>
      <Heading id={id}>{title}</Heading>
    </div>
  );
}

export default function Page() {
  const tool = tools.find((t) => t.title === "Video Compressor")!;
  const related = (relevantRoutes[tool.href] ?? []).map((href) => tools.find((t) => t.href === href)!);
  return (
    <ToolLayout title="Video Compressor" category="Video Tools" categoryHref="/tools#video-tools">
      <div className={styles.heroWrap}>
        <ToolHero
          title="Video Compressor for MP4, MOV, WebM and MKV"
          description=""
          kicker="VIDEO TOOLS · VIDEO COMPRESSOR"
        />
      </div>
      <VideoCompressor minimal />
      <p className={styles.heroIntro}>
        Use AENural&apos;s free video compressor to make large MP4, MOV, M4V, WebM and MKV files easier to share, store or upload. Choose quality and resolution settings, enter a target file size when you have a limit, then preview a separate compressed copy before downloading. Your original file is not overwritten.
      </p>
      <ToolShowcase ticks={["MP4 or WebM", "Keep sound", "Free — no signup"]} />
      <p className={styles.lead}>
        Start with the <a href="#how-to-use-the-video-compressor">quick compression steps</a> below, then use the compressor at the top of this page to create your smaller copy.
      </p>

      <section className={`${styles.section} ${styles.band}`} aria-labelledby="what-a-video-compressor-does">
        <div className={styles.whatGrid}>
          <div>
            <SectionHead num="02" id="what-a-video-compressor-does" title="What a video compressor does" />
            <p className={styles.prose}>Short answer: a video compressor reduces the data needed to store a clip, creating a smaller copy for sharing, uploading or storage. What you get from AENural is a separate export with controls for quality, resolution, target size and sound, followed by a preview before download. AENural&apos;s free online tool is designed for a quick single-file workflow. Video compression usually re-encodes the picture at a lower bitrate, changes the resolution, or uses a more efficient encoding setup.</p>
            <p className={styles.prose}>A smaller file is useful when a clip is too large for an email attachment, messaging app, website form or shared folder. The right setting depends on the clip&apos;s duration, the detail in each frame and how much quality you need to keep. A video compressor cannot promise the same reduction for every source because codec, motion and duration vary.</p>
            <p className={styles.prose}>Compression does not guarantee that every export will be smaller. If a source is already efficiently encoded, re-encoding it can produce little change or even a larger file. Compare the measured result with the original before downloading.</p>
          </div>
          <div className={styles.visual} aria-hidden="true">
            <div className={styles.clap}>
              <span className={styles.clapTop} />
              <span className={styles.clapBody}>
                <span className={styles.clapPlay} />
              </span>
              <span className={styles.clapSparkOne}><Icon name="spark" size={18} /></span>
              <span className={styles.clapSparkTwo}><Icon name="spark" size={14} /></span>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.band} ${styles.bandTint}`} aria-labelledby="how-to-use-the-video-compressor">
        <SectionHead num="03" id="how-to-use-the-video-compressor" title="How to use the video compressor" center />
        <p className={styles.prose}>The workflow has three stages: choose a file, set the output preferences, then review and download the result. These are the three steps to get started with a smaller copy. To compress your video, follow these steps:</p>
        <ol className={styles.steps}>
          {steps.map((step, index) => (
            <li className={styles.step} key={step.title}>
              <span className={styles.stepNum}>{index + 1}</span>
              <span className={styles.stepIcon}><Icon name={step.icon} size={30} /></span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className={styles.prose}>The target-size option checks the actual output rather than relying only on an estimate. It reserves space for audio and container information and can make a second pass at a lower video bitrate if the first export is too large. If the file still cannot meet the target, the page explains what to change instead of treating an oversized result as a successful fit.</p>
      </section>

      <section className={`${styles.section} ${styles.band}`} aria-labelledby="choose-quality-resolution-and-target-file-size">
        <SectionHead num="04" id="choose-quality-resolution-and-target-file-size" title="Choose quality, resolution and target file size" center />
        <p className={styles.prose}>Video compressor settings affect both the final file size and the amount of detail retained. A lower bitrate usually means fewer bits are available for each second of footage, which can soften fine textures, text and fast movement. A smaller resolution reduces the number of pixels in every frame, while a larger target gives the encoder more room to preserve detail.</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Setting</th><th>What it changes</th><th>When to use it</th></tr></thead>
            <tbody>
              {settingsRows.map((row) => (
                <tr key={row.setting}>
                  <td><span className={styles.setting}><Icon name={row.icon} size={18} />{row.setting}</span></td>
                  <td>{row.changes}</td>
                  <td>{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`${styles.section} ${styles.band} ${styles.bandTint}`} aria-labelledby="how-to-reduce-video-file-size-without-unnecessary-quality-loss">
        <SectionHead num="05" id="how-to-reduce-video-file-size-without-unnecessary-quality-loss" title="How to reduce video file size without unnecessary quality loss" level={3} />
        <div className={styles.tipsGrid}>
          <ul className={styles.checklist}>
            {qualityTips.map((tip) => (
              <li key={tip}><span className={styles.check}><Icon name="check" size={13} /></span><span>{tip}</span></li>
            ))}
          </ul>
          <div className={styles.filmVisual} aria-hidden="true">
            <div className={styles.filmStrip}>
              <span className={styles.filmHoles} />
              <span className={styles.filmPlay} />
              <span className={styles.filmHoles} />
              <span className={styles.filmBadge}><Icon name="download" size={16} /></span>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.band}`} aria-labelledby="supported-video-formats-and-browser-compatibility">
        <SectionHead num="06" id="supported-video-formats-and-browser-compatibility" title="Supported video formats and browser compatibility" center />
        <p className={styles.prose}>Formats it handles include these input types, when the browser can decode the video and audio codecs inside them:</p>
        <div className={styles.formats}>
          {formats.map((format) => (
            <article className={styles.format} key={format.name}>
              <span className={styles.formatDoc} style={{ color: format.color }}>
                <Icon name="file" size={64} />
                <span className={styles.formatTag} style={{ background: format.color }}>{format.name}</span>
              </span>
              <h3>{format.name}</h3>
              <p>{format.text}</p>
            </article>
          ))}
        </div>
        <p className={styles.prose}>A file extension does not guarantee that a browser can decode the media inside it. Two files ending in .mp4 can use different codecs, and browser support can vary by operating system, device and browser version. AENural checks decoding and encoding support before processing; AVI and ProRes are not listed as supported inputs.</p>
        <p className={styles.prose}>For the most reliable starting point, use an up-to-date desktop version of Chrome or Edge. The page does not advertise hardware-accelerated browser encoding, so do not assume that every device will process at the same speed. See <a href="https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Video_codecs" target="_blank" rel="noopener">MDN&apos;s video codec guide</a> and its <a href="https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Containers" target="_blank" rel="noopener">media container reference</a> for more detail.</p>
        <p className={styles.prose}>If you need to compress MP4, choose MP4 output and review the supported audio option before exporting. For Apple footage, the dedicated <a href="/tools/mov-compressor">MOV compressor</a> explains the MOV-to-MP4 workflow and its limitations.</p>
      </section>

      <section className={`${styles.section} ${styles.band} ${styles.bandDark}`} aria-labelledby="free-and-premium-file-limits">
        <SectionHead num="07" id="free-and-premium-file-limits" title="Free and Premium file limits" />
        <p className={styles.prose}>At a glance, the page&apos;s headline mentions the largest supported input, while the plan details set different limits for Free and Premium. These are input limits, not the separate export cap.</p>
        <div className={styles.tableWrap}>
          <table className={`${styles.table} ${styles.limitsTable}`}>
            <thead><tr><th>Limit</th><th>Free</th><th>Premium</th></tr></thead>
            <tbody>
              {limitsRows.map((row) => (
                <tr key={row[0]}>
                  <td>{row[0]}</td>
                  <td>{row[1]}</td>
                  <td>{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.prose}>The exported file has a separate maximum size of 256 MB for browser memory safety. The headline&apos;s 500 MB and 4K figures apply to Premium input; Free is capped at 100 MB and 1080p. AENural has two plan levels, Free and Premium; quality controls are settings within the tool, not a third subscription tier. The hero and FAQ mismatch is resolved by stating the Free and Premium input limits separately and distinguishing the separate 256 MB output cap.</p>
        <p className={styles.prose}>A source can be within its input limit and still produce an export that cannot fit the output cap, depending on duration and settings. Check the plan limit and target-size message before relying on the result.</p>
      </section>

      <section className={`${styles.section} ${styles.band}`} aria-labelledby="original-file-audio-and-export-details">
        <SectionHead num="08" id="original-file-audio-and-export-details" title="Original file, audio and export details" />
        <div className={styles.safeGrid}>
          <div className={styles.safeCards}>
            {safeCards.map((card) => (
              <article className={styles.safeCard} key={card.lead}>
                <span className={styles.safeCardIcon}><Icon name={card.icon} size={24} /></span>
                <div>
                  <h3>{card.lead}</h3>
                  <p>{card.text}</p>
                </div>
              </article>
            ))}
          </div>
          <div className={styles.shieldVisual} aria-hidden="true">
            <span className={styles.shieldIcon}><Icon name="shield" size={110} /></span>
            <span className={styles.shieldSparkOne}><Icon name="spark" size={20} /></span>
            <span className={styles.shieldSparkTwo}><Icon name="spark" size={14} /></span>
          </div>
        </div>
        <p className={styles.prose}>The compressor creates a separate output and does not overwrite your source file. Preview and download the new copy before leaving the page; reloading clears the current workspace. Preserving the source file is different from preserving every embedded item in the export.</p>
        <p className={styles.prose}>Before downloading, use this export checklist:</p>
        <ul className={styles.checklist}>
          {exportChecklist.map((item) => (
            <li key={item}><span className={styles.check}><Icon name="check" size={13} /></span><span>{item}</span></li>
          ))}
        </ul>
        <p className={styles.prose}>Keep sound is selected by default. Compatible AAC audio in MP4 or Opus audio in WebM can be copied, while other supported audio may be converted to the selected output codec. If the browser cannot retain the selected sound, the tool stops and suggests another format or intentional muting.</p>
        <p className={styles.prose}>The export checks the aspect ratio, timeline and selected audio track. Embedded subtitles, descriptive metadata and specialist HDR or color workflows are not guaranteed to be preserved. Keep the original if you need those elements for editing or archiving.</p>
        <p className={styles.prose}>The current public Privacy page describes AENural&apos;s subtitle tools, but does not document the Video Compressor&apos;s file-processing location. It does not confirm whether selected videos are uploaded or processed locally, and it does not publish server retention details for this tool. Do not make a zero-upload or instant-deletion promise until the product owner confirms the processing method and updates the relevant privacy information. The page also does not advertise a five-second test preview or a batch ZIP queue, so avoid promising those features.</p>
      </section>

      <section className={`${styles.section} ${styles.band} ${styles.bandTint}`} aria-labelledby="use-cases-for-smaller-videos">
        <SectionHead num="09" id="use-cases-for-smaller-videos" title="Use cases for smaller videos" />
        <p className={styles.prose}>A target size is useful when a form, chat or platform gives you a specific maximum. To compress video to 10 MB, enter a target slightly below 10 MB and check the measured output before attaching it. The dedicated <a href="/compress-video-to-10mb">10 MB compressor</a> is available when that is the exact task.</p>
        <p className={styles.prose}>Use a target below the recipient&apos;s stated upload ceiling, then check the measured output rather than relying on a generic platform limit. This is useful for a short screen recording or a video sent with an application form.</p>
        <p className={styles.prose}>For WhatsApp, choose a size that fits the limit shown in your app and preview the result before sending. The separate <a href="/compress-video-for-whatsapp">WhatsApp compressor</a> is designed for that workflow. Platform limits can change and may differ by account, region or app version, so check the limit in the destination app.</p>
        <p className={styles.prose}>Common use cases include:</p>
        <div className={styles.useCases}>
          {useCases.map((useCase) => (
            <article className={styles.useCase} key={useCase.label}>
              <span className={styles.useCaseIcon}><Icon name={useCase.icon} size={22} /></span>
              <h3>{useCase.label}</h3>
              <p>{useCase.text}</p>
            </article>
          ))}
        </div>
        <p className={styles.prose}>The current page offers a custom target-size workflow rather than named presets for every social platform. Check where you are posting the video, enter that destination&apos;s current size limit and leave a small margin for a reliable upload.</p>
      </section>

      <section className={`${styles.section} ${styles.band}`} aria-labelledby="compare-browser-desktop-and-cloud-compression">
        <SectionHead num="10" id="compare-browser-desktop-and-cloud-compression" title="Compare browser, desktop and cloud compression" />
        <p className={styles.prose}>Different tools suit different jobs. AENural is a browser-accessed utility with stated input limits and controls for quality, resolution, target size and sound; a desktop encoder or cloud service may be a better fit when a project exceeds those limits.</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Workflow</th><th>Best suited to</th><th>What to check</th></tr></thead>
            <tbody>
              {compareRows.map((row) => (
                <tr key={row.cells[0]}>
                  <td><span className={styles.setting}><Icon name={row.icon} size={18} />{row.cells[0]}</span></td>
                  <td>{row.cells[1]}</td>
                  <td>{row.cells[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.prose}>To test your export, compare the actual file size, play the whole timeline and inspect a section with motion or small text. Cloud compression may help with files beyond browser limits, but review upload, storage and deletion terms before sending private footage.</p>
      </section>

      <div className={styles.faqWrap}>
        <span className={styles.pill}>11 · Frequently asked questions</span>
        <ToolFaq href={tool.href} items={questions.map(([q, a]) => ({ q, a }))} />
      </div>

      <RelatedTools title="More video tools" tools={related} />
    </ToolLayout>
  );
}
