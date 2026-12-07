import Link from "@/components/site/page-link";
import { JsonLd } from "@/components/site/json-ld";
import { RelatedTools, ToolLayout } from "@/components/tools/tool-layout";
import { Icon, type IconName } from "@/components/ui/icon";
import { ImageCompressor } from "@/features/image-compressor/image-compressor";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { faqJsonLd, type FaqItem } from "@/lib/structured-data";
import { tools } from "@/lib/tools";
import styles from "@/features/image-compressor/compress-20kb-page.module.css";

const route = "/tools/compress-image-to-20kb";
const pageTitle = "Compress Image to 20KB Online for JPG and PNG | AENural";
const pageDescription = "Compress image to 20KB online for JPG, PNG, photos and signatures. Check size before download.";
const baseMetadata = pageMetadata(pageTitle, pageDescription, "/tools/compress-image-to-20kb");

export const metadata = {
  ...baseMetadata,
  title: { absolute: pageTitle },
  openGraph: { ...baseMetadata.openGraph, title: pageTitle },
  twitter: { ...baseMetadata.twitter, title: pageTitle },
};

const stepIcons: readonly IconName[] = ["upload", "srt-timing", "image", "grid", "download"];

const useCases: { title: string; text: string; icon: IconName; tone: "toneBlue" | "toneTeal" | "tonePurple" | "toneGreen" | "toneOrange" }[] = [
  { title: "Job and recruitment forms:", text: " a portal may ask for a small photo or signature before it accepts an application.", icon: "user", tone: "toneBlue" },
  { title: "Exam and university applications:", text: " registration systems can specify a maximum file size as well as exact pixel dimensions.", icon: "file", tone: "tonePurple" },
  { title: "Passport, visa and identity paperwork:", text: " photo fields may list a required format, background, crop and size range.", icon: "shield", tone: "toneTeal" },
  { title: "Signature and thumbprint uploads:", text: " simple, tightly cropped scans can be easier to fit into a small file-size budget than detailed photographs.", icon: "srt-editor", tone: "toneGreen" },
  { title: "Small profile or document images:", text: " older systems may impose a strict upload ceiling to keep stored files small.", icon: "image", tone: "toneOrange" },
];

const faqs: readonly (FaqItem & { id: string })[] = [
  {
    id: "is-the-output-exactly-20-kb",
    q: "Is the output exactly 20 KB?",
    a: "No. The target is at most 20,000 bytes, so the finished file may be smaller. AENural does not pad a file to reach an exact number of bytes.",
  },
  {
    id: "how-can-i-compress-image-to-20kb",
    q: "How can I compress image to 20KB?",
    a: "Choose an accepted source file, keep the target at 20 KB, review the output format and dimension settings, then check the measured size before downloading.",
  },
  {
    id: "can-i-compress-a-png-to-20-kb",
    q: "Can I compress a PNG to 20 KB?",
    a: "Yes. PNG is an accepted input format, but the available exports are JPEG on the free version and WebP with Premium. If the PNG has a transparent background and you export as JPEG, select a background colour because JPEG does not support transparency.",
  },
  {
    id: "can-i-keep-the-original-width-and-height",
    q: "Can I keep the original width and height?",
    a: "Yes, if the file can meet the selected size at those dimensions. Disable Allow smaller dimensions and set Maximum edge to at least the original longest edge; if the target cannot be reached, the tool stops with guidance instead of changing the dimensions without permission.",
  },
  {
    id: "can-i-use-the-result-as-a-passport-photo-or-signature-image",
    q: "Can I use the result as a passport photo or signature image?",
    a: "You can prepare a photo or signature for a form that asks for a 20 KB maximum, but check the form's full instructions first. The receiving system may also require exact pixels, a particular extension, a minimum file size, a background or a specific crop.",
  },
  {
    id: "does-aenural-support-animated-gif-files",
    q: "Does AENural support animated GIF files?",
    a: "No. The listed inputs are still JPG, PNG, WebP and BMP images. Animated files are rejected so that an animation is not silently reduced to one still frame.",
  },
  {
    id: "does-the-exported-image-keep-exif-or-gps-information",
    q: "Does the exported image keep EXIF or GPS information?",
    a: "No. The exported copy contains re-encoded image pixels rather than the source EXIF or other source metadata. Keep the original if you need those details later.",
  },
  {
    id: "can-i-choose-another-file-size-target",
    q: "Can I choose another file-size target?",
    a: "Yes. The page offers 20 KB, 50 KB, 100 KB and 200 KB presets, as well as a whole-number custom target from 1 to 1,000 KB. Choose the limit that matches the upload instructions.",
  },
  {
    id: "is-jpeg-or-webp-better-for-a-small-photo",
    q: "Is JPEG or WebP better for a small photo?",
    a: "JPEG is the free output option on AENural and is a familiar choice for photo uploads. WebP can provide efficient compression and retain transparency, but AENural lists WebP output as a Premium feature and the receiving form must accept that format.",
  },
];

export default function Page() {
  const related = (relevantRoutes[route] ?? []).map(href => tools.find(tool => tool.href === href)!);

  return (
    <ToolLayout title="Compress Image to 20KB" category="Image Tools" categoryHref="/tools#image-tools" fullWidth>
      <section className={styles.heroSection} aria-labelledby="compress-20kb-heading">
        <div className={styles.wrap}>
          <header className={styles.hero} id="compressor">
            <span className={styles.kicker}>Image Tools · 20 KB Target</span>
            <h1 id="compress-20kb-heading">Compress Image to 20KB Online</h1>
          </header>

          <div className={styles.toolStage}>
            <ImageCompressor />
          </div>

          <ul className={styles.trustStrip}>
            {["Size checked", "JPEG output", "Free — no signup"].map((tick) => (
              <li key={tick}>
                <span className={styles.trustTick} aria-hidden="true"><Icon name="check" size={11} /></span>
                {tick}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <article className={styles.article}>
        {/* Overview band */}
        <section className={styles.bandSoft} aria-label="Compressor overview">
          <div className={`${styles.wrap} ${styles.overviewGrid}`}>
            <div className={styles.specCard} aria-hidden="true">
              <div className={styles.specHead}>
                <span>Compressor Specs</span>
                <span className={styles.specBadge}>≤ 20,000 B</span>
              </div>
              <div className={styles.specGrid}>
                <div className={styles.specCell}>
                  <span>Input Formats</span>
                  <strong>JPG, PNG, WebP, BMP</strong>
                </div>
                <div className={styles.specCell}>
                  <span>Input Limit</span>
                  <strong>50 MB · 40 MP</strong>
                </div>
                <div className={styles.specCell}>
                  <span>Target Presets</span>
                  <strong>20–200 KB · 1–1,000</strong>
                </div>
                <div className={styles.specCell}>
                  <span>Export Formats</span>
                  <strong>JPEG · WebP (Pro)</strong>
                </div>
              </div>
            </div>
            <div className={styles.overviewCopy}>
              <p>Need a smaller file for an upload field? Use <Link href="/">AENural</Link> to compress image to 20KB and create an image that stays at or below 20,000 bytes. The tool accepts JPG, PNG, WebP and BMP files up to 50 MB and 40 megapixels, with controls for output format and dimensions.</p>
              <p>Open the compressor at the top of this page, then follow the <a href="#how-to-use-the-aenural-compressor">steps below</a> to prepare your file.</p>
            </div>
          </div>
        </section>

        {/* 01: 5-step guide */}
        <section className={styles.band} aria-labelledby="how-to-use-the-aenural-compressor">
          <div className={styles.wrap}>
            <div className={styles.bandHead}>
              <span className={styles.bandIndex}>01 / Guide</span>
              <h2 id="how-to-use-the-aenural-compressor">How to use the AENural compressor</h2>
            </div>
            <ol className={styles.stepGrid}>
              {[
                <><strong>Choose your image.</strong> Select a JPG, PNG, WebP or BMP file from your device, or drag it into the upload area. The current input limit is 50 MB and 40 megapixels.</>,
                <><strong>Set the file-size target.</strong> Start with 20 KB if that is the maximum stated by your form. The tool also offers 50 KB, 100 KB and 200 KB presets, plus a custom whole-number target from 1 to 1,000 KB.</>,
                <><strong>Choose an output format.</strong> JPEG output is available on the free version. WebP output is a Premium feature, so check the selected format before exporting.</>,
                <><strong>Review the dimension settings.</strong> Decide whether the image may become smaller. If the form requires the original width and height, disable <strong>Allow smaller dimensions</strong> and set <strong>Maximum edge</strong> at least as large as the original edge.</>,
                <><strong>Preview and download.</strong> Check the measured file size and look at the image at the size it will appear on the form. Download the new copy only after confirming that it meets the form&apos;s requirements, and keep your original file.</>,
              ].map((content, index) => (
                <li key={index} className={styles.stepCard}>
                  <div className={styles.stepTop}>
                    <span className={styles.stepNum} aria-hidden="true">0{index + 1}</span>
                    <span className={styles.stepIcon} aria-hidden="true"><Icon name={stepIcons[index]} size={18} /></span>
                  </div>
                  <p>{content}</p>
                </li>
              ))}
            </ol>
            <p className={styles.calloutBanner}>
              <Icon name="info" size={18} />
              <span>At a glance, the key features are the 20 KB starting target, a measured output size, adjustable dimensions, four accepted source formats and a choice of JPEG or Premium WebP export.</span>
            </p>
          </div>
        </section>

        {/* 02: 20 KB limit explanation + visual meter + table */}
        <section className={styles.bandSoft} aria-labelledby="what-does-a-20-kb-image-limit-mean">
          <div className={`${styles.wrap} ${styles.splitGrid}`}>
            <div>
              <span className={styles.bandIndex}>02 / File Size Units</span>
              <h2 id="what-does-a-20-kb-image-limit-mean">What does a 20 KB image limit mean?</h2>
              <p className={styles.bodyCopy}>A 20 KB limit is a maximum, not a request to create a file with exactly 20,000 bytes. AENural checks the output against 20,000 bytes, so a smaller result is valid and the tool does not add data just to make the file appear exact.</p>
              <div className={styles.meterCard} aria-hidden="true">
                <div className={styles.meterHead}>
                  <span>Byte Ceiling Comparison</span>
                  <span>1 KB = 1,000 B</span>
                </div>
                <div className={styles.meterRow}>
                  <div className={styles.meterLabels}><span>20 KB (AENural)</span><span>20,000 bytes</span></div>
                  <div className={styles.meterTrack}><span className={styles.meterFillPrimary} /></div>
                </div>
                <div className={styles.meterRow}>
                  <div className={styles.meterLabels}><span>20 KiB (Binary)</span><span>20,480 bytes</span></div>
                  <div className={styles.meterTrack}><span className={styles.meterFillKib} /></div>
                </div>
                <div className={styles.meterRow}>
                  <div className={styles.meterLabels}><span>Sample output</span><span>Below 20,000 B</span></div>
                  <div className={styles.meterTrack}><span className={styles.meterFillValid} /></div>
                </div>
              </div>
            </div>
            <div>
              <div className={styles.tableWrap}>
                <table>
                  <thead><tr><th>File-size term</th><th>Meaning</th><th>What to check</th></tr></thead>
                  <tbody>
                    <tr><td>20 KB in AENural</td><td>At most 20,000 bytes</td><td>The result must not exceed 20,000 bytes</td></tr>
                    <tr><td>20 KiB</td><td>20,480 bytes</td><td>This is a binary unit sometimes used by file systems and upload interfaces</td></tr>
                    <tr><td>Below 20 KB</td><td>Any result smaller than 20,000 bytes</td><td>Confirm that the form does not also set a minimum size</td></tr>
                  </tbody>
                </table>
              </div>
              <p className={styles.tableNote}>The distinction matters when an application form says “20 KB maximum” but your computer displays a nearby value. AENural&apos;s 20,000-byte ceiling is also below 20 KiB, which is 20 × 1,024 bytes. If a form specifies a minimum and maximum range, meet both limits rather than aiming for the smallest possible file.</p>
            </div>
          </div>
        </section>

        {/* 03: Use cases */}
        <section className={styles.band} aria-labelledby="when-do-you-need-a-20-kb-photo-or-signature">
          <div className={styles.wrap}>
            <div className={styles.bandHead}>
              <span className={styles.bandIndex}>03 / Use Cases</span>
              <h2 id="when-do-you-need-a-20-kb-photo-or-signature">When do you need a 20 KB photo or signature?</h2>
              <p>A strict file-size cap can appear in many kinds of upload forms. A 20KB photo size may be requested for a small profile image, an ID-style portrait, or an application attachment, while a scanned signature or thumb impression may have its own separate limit. To compress a picture for online form uploads, confirm the receiving form&apos;s exact extension, dimensions and size range first.</p>
            </div>
            <p className={styles.situationLead}>Common situations include:</p>
            <ul className={styles.useGrid}>
              {useCases.map((item) => (
                <li key={item.title} className={styles.useCard}>
                  <span className={`${styles.useIcon} ${styles[item.tone]}`} aria-hidden="true">
                    <Icon name={item.icon} size={18} />
                  </span>
                  <p><strong>{item.title}</strong>{item.text}</p>
                </li>
              ))}
            </ul>
            <p>These are examples of situations where a limit may be used, not a guarantee that every authority or portal accepts the same specifications. Read the instructions on the form you are completing before you compress a picture to 20KB.</p>
          </div>
        </section>

        {/* 04: Formats */}
        <section className={styles.bandSoft} aria-labelledby="choose-jpg-png-webp-or-bmp">
          <div className={styles.wrap}>
            <div className={styles.bandHead}>
              <span className={styles.bandIndex}>04 / Formats</span>
              <h2 id="choose-jpg-png-webp-or-bmp">Choose JPG, PNG, WebP or BMP</h2>
              <p>The right format depends on what the image contains and what the receiving form accepts. AENural accepts all four listed input formats, while its current output choices are JPEG on the free version and WebP with Premium.</p>
            </div>
            <div className={styles.tableWrap}>
              <table>
                <thead><tr><th>Format</th><th>Accepted as input?</th><th>AENural output</th><th>Best use and important detail</th></tr></thead>
                <tbody>
                  <tr><td><span className={styles.formatBadge}>JPG / JPEG</span></td><td>Yes</td><td>Yes, free</td><td>A practical choice for photographs and many upload forms; JPEG uses lossy compression and does not support transparent pixels</td></tr>
                  <tr><td><span className={styles.formatBadge}>PNG</span></td><td>Yes</td><td>JPEG free, WebP Premium</td><td>Useful for graphics and transparent artwork; PNG is lossless, so converting a photo to JPEG may be more effective for a very small target</td></tr>
                  <tr><td><span className={styles.formatBadge}>WebP</span></td><td>Yes</td><td>Yes, Premium</td><td>Supports lossy or lossless compression and transparency; check that the receiving form accepts <code>.webp</code></td></tr>
                  <tr><td><span className={styles.formatBadge}>BMP</span></td><td>Yes</td><td>JPEG free, WebP Premium</td><td>You can select a BMP source, then export it in one of the available output formats</td></tr>
                </tbody>
              </table>
            </div>
            <div className={styles.formatNotes}>
              <div className={styles.formatNoteCard}>
                <span className={styles.formatNoteTag}><Icon name="image" size={14} />Free JPEG Export</span>
                <p>If you searched for a JPG compressor, JPEG is the free output option on this page. If your source is a PNG, remember that the downloaded file may be JPEG rather than PNG, depending on the output setting you select.</p>
              </div>
              <div className={styles.formatNoteCard}>
                <span className={styles.formatNoteTag}><Icon name="spark" size={14} />Transparency &amp; WebP</span>
                <p>JPEG cannot store a transparent background. If your source has transparent areas, choose the white or black background option before exporting to JPEG. WebP output retains transparency where present, but it is part of the Premium feature set.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 05: Dark Studio Quality vs Dimensions */}
        <section className={styles.darkBand} aria-labelledby="compress-image-size-without-losing-detail">
          <div className={`${styles.wrap} ${styles.darkSplit}`}>
            <div>
              <span className={styles.darkIndex}>05 / Quality Balance</span>
              <h2 id="compress-image-size-without-losing-detail">How to compress image to 20KB without losing more detail than necessary</h2>
              <div className={styles.darkCopy}>
                <p>Compress image to 20KB by balancing file quality with pixel dimensions. Reducing quality changes image detail, while reducing dimensions removes pixels from the picture; either change can affect how clearly a face, signature or small line of text appears.</p>
                <p>A detailed phone photograph usually needs more data than a simple signature on a plain background. Crop away unused space before processing, keep the subject centred, and avoid shrinking the image more than the form requires. A tightly framed photo can use more of its limited file size on the subject instead of empty background.</p>
                <p>If you searched for an image size reducer, the goal is to reduce image size while keeping the subject clear. A 20KB image compressor is designed for a strict maximum, not for preserving a large original at full detail.</p>
                <p>AENural gives you control over whether the dimensions may be reduced. If you turn off <strong>Allow smaller dimensions</strong>, the tool will not silently shrink the original width or height to meet the target; if the file cannot fit at the selected dimensions, it stops and provides guidance. This is useful when an application specifies exact pixels as well as a maximum file size.</p>
                <p>Do not expect a 20 KB export to look identical to a high-resolution original when viewed full screen. The purpose is to meet a small upload limit while keeping the important details legible at the size the receiving form displays. Always inspect the downloaded result before submitting it.</p>
              </div>
            </div>
            <aside className={styles.studioMock} aria-hidden="true">
              <div className={styles.studioMockHead}>
                <span>Framing &amp; Dimension Control</span>
                <span>20 KB Budget</span>
              </div>
              <div className={styles.cropDemo}>
                <div className={styles.cropFrame}>
                  <div className={styles.cropBoxWide}><span className={styles.cropPersonSmall} /></div>
                  <span>Extra Background</span>
                </div>
                <div className={styles.cropFrame}>
                  <div className={styles.cropBoxTight}><span className={styles.cropPersonTight} /></div>
                  <span>Tight Subject Crop</span>
                </div>
              </div>
              <div className={styles.studioRows}>
                <div className={styles.studioRow}><span>Allow smaller dimensions</span><strong>On / Off</strong></div>
                <div className={styles.studioRow}><span>Maximum edge</span><strong>Original px</strong></div>
                <div className={styles.studioRow}><span>Measured budget</span><strong>≤ 20,000 B</strong></div>
              </div>
            </aside>
          </div>
        </section>

        {/* 06: Pre-upload checklist */}
        <section className={styles.bandSoft} aria-labelledby="check-the-image-before-uploading">
          <div className={`${styles.wrap} ${styles.checkSplit}`}>
            <div className={styles.checkSticky}>
              <div>
                <span className={styles.bandIndex}>06 / Pre-Upload Checklist</span>
                <h2 id="check-the-image-before-uploading">Check the image before uploading</h2>
                <p className={styles.bodyCopy}>A file-size result is only one part of an upload requirement. Before you submit a photo, signature or other picture, check each item below:</p>
              </div>
              <div className={styles.checkNotes}>
                <p>The tool can verify the file-size ceiling, but it cannot confirm every rule used by an external application portal. A file under 20 KB can still be rejected if its dimensions, background, format or subject placement do not match the instructions.</p>
                <p>Privacy and file handling matter for identity documents. Review the site&apos;s <Link href="/privacy">published privacy information</Link> before uploading sensitive material, and remember that the exported copy does not retain source EXIF or other source metadata. Keep the original if you need its camera or location details.</p>
                <p>If you need a different utility after preparing your image, you can <Link href="/tools">browse all AENural tools</Link>.</p>
              </div>
            </div>
            <ul className={styles.checkList}>
              <li><div><strong>Maximum and minimum size:</strong> confirm the form&apos;s allowed KB range, not just its maximum.</div></li>
              <li><div><strong>File extension:</strong> check whether the form accepts JPG, JPEG, PNG or WebP. Do not assume every portal accepts the same formats.</div></li>
              <li><div><strong>Pixel dimensions:</strong> follow the required width and height if the form gives exact values.</div></li>
              <li><div><strong>Background and framing:</strong> check whether the image needs a plain background, a particular crop or a specific subject position.</div></li>
              <li><div><strong>Visual quality:</strong> zoom in on the face, signature or text to make sure it remains readable.</div></li>
              <li><div><strong>Still-image requirement:</strong> AENural accepts still JPG, PNG, WebP and BMP images. Animated files are rejected rather than silently exported as a single frame.</div></li>
              <li><div><strong>Original metadata:</strong> the new copy is re-encoded and does not retain the source EXIF or other source metadata. Keep the original if you need its camera or location information.</div></li>
            </ul>
          </div>
        </section>

        {/* 07: FAQ */}
        <section className={styles.band} aria-labelledby="frequently-asked-questions">
          <div className={`${styles.wrap} ${styles.faqLayout}`}>
            <div className={styles.faqSticky}>
              <div>
                <span className={styles.bandIndex}>07 / FAQ</span>
                <h2 id="frequently-asked-questions">Frequently asked questions</h2>
              </div>
              <div className={styles.closingBox}>
                <p>Use AENural when you need to compress image to 20KB and verify the actual file-size ceiling before downloading. Check the image itself and the destination form&apos;s rules so the final upload meets more than just the KB limit.</p>
              </div>
            </div>
            <div className={styles.faqList}>
              {faqs.map((item, index) => (
                <div className={styles.faqCard} key={item.id}>
                  <span className={styles.faqNum} aria-hidden="true">Q{String(index + 1).padStart(2, "0")}</span>
                  <h3 id={item.id}>{item.q}</h3>
                  <p>{item.a}</p>
                </div>
              ))}
            </div>
          </div>
          <JsonLd data={faqJsonLd(route, faqs)} />
        </section>
      </article>

      <RelatedTools title="More media tools" tools={related} />
    </ToolLayout>
  );
}
