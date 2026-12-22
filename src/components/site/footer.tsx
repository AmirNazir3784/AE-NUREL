import Link from "@/components/site/page-link";
import { PricingLink } from "@/components/site/pricing-link";
import { accountPreviewAvailable } from "@/lib/account-preview";
import { AE_LOGO_DATA_URI } from "./ae-logo";
// Footer (AI design images, Dec 10, 2026; full-width band fix, Dec 10,
// 2026): the footer is a full-bleed band — the pale var(--footer)
// background spans the viewport — with the content contained in the
// standard .aen-wrap container inside it (the Caption-X pattern). The
// centered rounded card from the AI design is gone, but the new column
// arrangement, icons, pills and NEW badge stay. Brand column + 5 link
// columns in one row, with the copyright bar at the bottom. The subtitle
// tools are split into SUBTITLE EDITORS and SUBTITLE CONVERTERS, video +
// audio are merged into VIDEO & AUDIO TOOLS, and images + guides into
// IMAGES & GUIDES. Every existing link and its destination and order are
// preserved. Social icons: no social profile URLs exist anywhere in the
// codebase, so the icons are decorative (no hrefs) — never invent URLs.
// The "NEW" pill and the Help Center pill are design elements from the AI
// image; the Help Center pill links to /help, the site's real help page.
// "Plans & pricing" and "Account workspace" stay conditional on
// accountPreviewAvailable(), as before.
export function Footer() {
  return (
    <footer className="aen-footer">
      <div className="aen-wrap">
        <div className="aen-footer-top">
          <div className="aen-footer-brand">
            <Link href="/" className="aen-brand" aria-label="AENural home">
              <img className="aen-brand-mark" src={AE_LOGO_DATA_URI} alt="" aria-hidden="true" width={44} height={27} /><span className="aen-brand-name">AENural</span>
            </Link>
            <p>Tools for people who edit. Home to Auto Caption Generator for Premiere Pro and free online video tools.</p>
            <div className="aen-footer-social" aria-hidden="true">
              <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg></span>
              <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.261 2.913-.558.788-.306 1.459-.717 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.261-2.148-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z" /></svg></span>
              <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.3 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L1 2h6.5l4.4 5.9L18.9 2Zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20Z" /></svg></span>
              <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12.017 24c6.627 0 11.985-5.365 11.985-11.987C24.002 5.367 18.644.001 12.017.001z" /></svg></span>
              <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg></span>
            </div>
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
            <Link href="/help" className="aen-footer-help">Need help? Visit Help Center <span aria-hidden="true">→</span></Link>
          </nav>
          <nav aria-label="Footer subtitle editors">
            <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /><path d="M13 20h7" /></svg>Subtitle Editors</h2>
            <Link href="/srt-editor-online">SRT Editor</Link>
            <Link href="/srt-timing-adjuster">SRT Timing Adjuster</Link>
            <Link href="/srt-merger">SRT Merger</Link>
            <Link href="/srt-splitter">SRT Splitter</Link>
            <Link href="/subtitle-sync-fixer">Subtitle Sync Fixer</Link>
            <Link href="/subtitle-overlap-fixer">Subtitle Overlap Fixer</Link>
            <Link href="/subtitle-translator-online-free">SRT Translator</Link>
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
            <Link href="/srt-to-json">SRT to JSON</Link>
            <Link href="/vtt-to-txt">VTT to TXT</Link>
          </nav>
          <nav aria-label="Footer video and audio tools">
            <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12h2l2-7 4 14 4-14 4 14 2-7h2" /></svg>Video &amp; Audio Tools</h2>
            <Link href="/auto-caption-generator">Auto Caption Generator</Link>
            <Link href="/free-audio-to-text-converter-online">Audio to Text</Link>
            <Link href="/lyrics-to-captions">Lyrics to Captions</Link>
            <Link href="/podcast-to-captions">Podcast to Captions</Link>
            <Link href="/video-compressor">Video Compressor</Link>
            <Link href="/video-cropper">Video Cropper</Link>
            <Link href="/free-green-screen-remover">Green Screen Remover</Link>
            <Link href="/ai-eye-contact">AI Eye Contact</Link>
            <Link href="/compress-mp4">Compress MP4</Link>
            <Link href="/compress-video-to-10mb">Compress Video to 10MB</Link>
            <Link href="/reduce-video-file-size">Reduce Video File Size</Link>
            <Link href="/compress-video-for-whatsapp">Compress Video for WhatsApp</Link>
            <Link href="/mov-compressor">MOV Compressor</Link>
          </nav>
          <nav aria-label="Footer images and guides">
            <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 7h8M8 11h8M8 15h5" /></svg>Images &amp; Guides</h2>
            <Link href="/compress-image-to-20kb">Compress Image to 20KB</Link>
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
