import Link from "@/components/site/page-link";
import { PricingLink } from "@/components/site/pricing-link";
import { accountPreviewAvailable } from "@/lib/account-preview";
import { Brand } from "./brand";
export function Footer() {
  return (
    <footer className="aen-footer">
      <div className="aen-wrap">
        <div className="aen-footer-top">
          <div className="aen-footer-brand">
            <Link href="/" className="aen-brand" aria-label="AENural home">
              <Brand />
            </Link>
            <p>Tools for people who edit. Home to Source Window and free online utilities.</p>
            <p className="aen-footer-copyright">© 2026 AENural. All rights reserved.</p>
          </div>
          <nav aria-label="Footer quick links">
            <h2>Quick Links</h2>
            <h3>Products</h3>
            <Link href="/source-window">Source Window</Link>
            <Link href="/tools">All tools</Link>
            {accountPreviewAvailable() && <PricingLink href="/pricing">Plans &amp; pricing</PricingLink>}
            <h3>Company</h3>
            <Link href="/about">About AENural</Link>
            {accountPreviewAvailable() && <Link href="/account">Account workspace</Link>}
            <Link href="/privacy">Privacy</Link>
            <h3>Support</h3>
            <Link href="/help">File &amp; download help</Link>
            <Link href="/#faq">Common questions</Link>
          </nav>
          <nav aria-label="Footer products">
            <h2>Products</h2>
            <Link href="/source-window">Source Window</Link>
            <Link href="/auto-caption-generator">Auto Caption Generator</Link>
            <Link href="/free-audio-to-text-converter-online">Audio to Text</Link>
            <Link href="/tools/ai-eye-contact">AI Eye Contact</Link>
          </nav>
        </div>
        <div className="aen-footer-links">
          <nav aria-label="Footer free subtitle tools">
            <h2>Free Subtitle Tools</h2>
            <Link href="/srt-editor-online">SRT Editor</Link>
            <Link href="/srt-timing-adjuster">SRT Timing Adjuster</Link>
            <Link href="/srt-merger">SRT Merger</Link>
            <Link href="/srt-splitter">SRT Splitter</Link>
            <Link href="/subtitle-sync-fixer">Subtitle Sync Fixer</Link>
            <Link href="/subtitle-overlap-fixer">Subtitle Overlap Fixer</Link>
            <Link href="/srt-to-vtt">SRT to VTT</Link>
            <Link href="/vtt-to-srt">VTT to SRT</Link>
            <Link href="/srt-to-txt">SRT to TXT</Link>
            <Link href="/ass-to-srt">ASS to SRT</Link>
            <Link href="/srt-to-ass">SRT to ASS</Link>
            <Link href="/sbv-to-srt">SBV to SRT</Link>
            <Link href="/srt-to-sbv">SRT to SBV</Link>
            <Link href="/srt-to-mp4">SRT to MP4</Link>
            <Link href="/tools/srt-to-json">SRT to JSON</Link>
            <Link href="/tools/vtt-to-txt">VTT to TXT</Link>
          </nav>
          <nav aria-label="Footer free video tools">
            <h2>Free Video Tools</h2>
            <Link href="/video-compressor">Video Compressor</Link>
            <Link href="/video-cropper">Video Cropper</Link>
            <Link href="/compress-video-to-10mb">Compress Video to 10MB</Link>
            <Link href="/tools/compress-mp4">Compress MP4</Link>
            <Link href="/reduce-video-file-size">Reduce Video File Size</Link>
            <Link href="/compress-video-for-whatsapp">Compress Video for WhatsApp</Link>
            <Link href="/tools/mov-compressor">MOV Compressor</Link>
          </nav>
          <nav aria-label="Footer AI and audio tools">
            <h2>AI &amp; Audio</h2>
            <Link href="/free-audio-to-text-converter-online">Audio to Text</Link>
            <Link href="/tools/ai-eye-contact">AI Eye Contact</Link>
            <Link href="/auto-caption-generator">Auto Caption Generator</Link>
            <Link href="/tools/lyrics-to-captions">Lyrics to Captions</Link>
          </nav>
          <nav aria-label="Footer image tools">
            <h2>Images &amp; more</h2>
            <Link href="/tools/compress-image-to-20kb">Compress Image to 20KB</Link>
            <Link href="/free-green-screen-remover">Green Screen Remover</Link>
          </nav>
          <nav aria-label="Footer guides">
            <h2>Guides</h2>
            <Link href="/blog/srt-vs-vtt-subtitle-formats">SRT vs VTT subtitle formats</Link>
            <Link href="/blog/fix-subtitles-out-of-sync">Fix subtitles out of sync</Link>
            <Link href="/blog/convert-audio-to-text-online-free">Convert audio to text online free</Link>
          </nav>
        </div>
        <div className="aen-footer-bottom">
          <span>© 2026 AENural. All rights reserved.</span>
          <span>Think. Build. Motion.</span>
        </div>
      </div>
    </footer>
  );
}
