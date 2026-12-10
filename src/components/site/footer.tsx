import Link from "@/components/site/page-link";
import { PricingLink } from "@/components/site/pricing-link";
import { accountPreviewAvailable } from "@/lib/account-preview";
import { Brand } from "./brand";
// Footer (AI design image, Dec 10, 2026): a single white rounded card on
// the pale page background — brand column + 5 link columns in one row,
// with the copyright bar inside the card. The subtitle tools are split
// into SUBTITLE EDITORS and SUBTITLE CONVERTERS, video + audio are merged
// into VIDEO & AUDIO TOOLS, and images + guides into IMAGES & GUIDES.
// Every existing link and its destination and order are preserved.
// Social icons: no social profile URLs exist anywhere in the codebase,
// so the icons are decorative (no hrefs) — never invent URLs.
// The "NEW" pill, the "System fully operational" pill and the Help Center
// pill are design elements from the AI image; the Help Center pill links
// to /help, the site's real help page. "Plans & pricing" and "Account
// workspace" stay conditional on accountPreviewAvailable(), as before.
export function Footer() {
  return (
    <footer className="aen-footer">
      <div className="aen-wrap">
        <div className="aen-footer-card">
          <div className="aen-footer-top">
            <div className="aen-footer-brand">
              <Link href="/" className="aen-brand" aria-label="AENural home">
                <Brand />
              </Link>
              <p>Tools for people who edit. Home to Source Window and free online utilities.</p>
              <div className="aen-footer-social" aria-hidden="true">
                <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.3 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L1 2h6.5l4.4 5.9L18.9 2Zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20Z" /></svg></span>
                <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg></span>
                <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885 1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.319 13.58.709 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.079.079 0 0 0 .084-.026c.463-.63.875-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.873-.892.077.077 0 0 1-.007-.13c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.007.13 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.078.078 0 0 0 .032-.055c.5-5.177-.838-9.674-3.548-13.66a.061.061 0 0 0-.032-.029ZM8.02 15.331c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.211 0 2.176 1.095 2.157 2.419 0 1.333-.956 2.419-2.157 2.419Zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.419 0 1.333-.946 2.419-2.157 2.419Z" /></svg></span>
                <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg></span>
              </div>
              <span className="aen-footer-status"><i aria-hidden="true" />System fully operational</span>
            </div>
            <nav aria-label="Footer products and company">
              <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></svg>Products &amp; Company</h2>
              <Link href="/source-window">Source Window <span className="aen-footer-new">NEW</span></Link>
              <Link href="/tools">All tools</Link>
              {accountPreviewAvailable() && <PricingLink href="/pricing">Plans &amp; pricing</PricingLink>}
              <Link href="/about">About AENural</Link>
              {accountPreviewAvailable() && <Link href="/account">Account workspace</Link>}
              <Link href="/privacy">Privacy</Link>
              <Link href="/help">File &amp; download help</Link>
              <Link href="/#faq">Common questions</Link>
            </nav>
            <nav aria-label="Footer subtitle editors">
              <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /><path d="M13 20h7" /></svg>Subtitle Editors</h2>
              <Link href="/srt-editor-online">SRT Editor</Link>
              <Link href="/srt-timing-adjuster">SRT Timing Adjuster</Link>
              <Link href="/srt-merger">SRT Merger</Link>
              <Link href="/srt-splitter">SRT Splitter</Link>
              <Link href="/subtitle-sync-fixer">Subtitle Sync Fixer</Link>
              <Link href="/subtitle-overlap-fixer">Subtitle Overlap Fixer</Link>
            </nav>
            <nav aria-label="Footer subtitle converters">
              <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h13M13 3l4 4-4 4M20 17H7M11 21l-4-4 4-4" /></svg>Subtitle Converters</h2>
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
            <nav aria-label="Footer video and audio tools">
              <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12h2l2-7 4 14 4-14 4 14 2-7h2" /></svg>Video &amp; Audio Tools</h2>
              <Link href="/video-compressor">Video Compressor</Link>
              <Link href="/video-cropper">Video Cropper</Link>
              <Link href="/compress-video-to-10mb">Compress Video to 10MB</Link>
              <Link href="/tools/compress-mp4">Compress MP4</Link>
              <Link href="/reduce-video-file-size">Reduce Video File Size</Link>
              <Link href="/compress-video-for-whatsapp">Compress Video for WhatsApp</Link>
              <Link href="/tools/mov-compressor">MOV Compressor</Link>
              <Link href="/free-audio-to-text-converter-online">Audio to Text</Link>
              <Link href="/tools/ai-eye-contact">AI Eye Contact</Link>
              <Link href="/auto-caption-generator">Auto Caption Generator</Link>
              <Link href="/tools/lyrics-to-captions">Lyrics to Captions</Link>
            </nav>
            <nav aria-label="Footer images and guides">
              <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 7h8M8 11h8M8 15h5" /></svg>Images &amp; Guides</h2>
              <Link href="/tools/compress-image-to-20kb">Compress Image to 20KB</Link>
              <Link href="/free-green-screen-remover">Green Screen Remover</Link>
              <Link href="/blog/srt-vs-vtt-subtitle-formats">SRT vs VTT subtitle formats</Link>
              <Link href="/blog/fix-subtitles-out-of-sync">Fix subtitles out of sync</Link>
              <Link href="/blog/convert-audio-to-text-online-free">Convert audio to text online free</Link>
              <Link href="/help" className="aen-footer-help">Need help? Visit Help Center <span aria-hidden="true">→</span></Link>
            </nav>
          </div>
          <div className="aen-footer-bottom">
            <span>© 2026 AENural. All rights reserved.</span>
            <span>Think. Build. Motion.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
