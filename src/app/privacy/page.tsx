import Link from "@/components/site/page-link";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { pageMetadata } from "@/lib/site-metadata";
import styles from "./privacy.module.css";

export const metadata = pageMetadata(
  "AENural Privacy Policy | Data Collection, Cookies & Rights",
  "AENural Privacy Policy explains data collection, file privacy, cookies, account deletion and your rights.",
  "/privacy",
  { absoluteTitle: true },
);

const toc = [
  ["data-collection", "Data Collection and Use of Personal Information"],
  ["file-privacy", "AENural Privacy and File Processing"],
  ["saved-projects", "Saved Caption Projects"],
  ["cookies", "Cookies and Browser Preferences"],
  ["third-party-services", "Third-Party Services and Payments"],
  ["data-retention", "Data Security and Data Retention"],
  ["privacy-rights", "Your Privacy Rights"],
  ["contact", "Contact and Support"],
] as const;

export default function PrivacyPage() {
  return (
    <main id="main-content" className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.wrap}>
          <p className={styles.eyebrow}>Privacy</p><h1>Privacy <span>Policy</span></h1>
          <p>This AENural Privacy Policy explains how information is handled when you visit aenural.com, use the AI Caption Generator Studio, Subtitle Translator or other browser tools, create an account or save a caption project. It distinguishes data processed on your device from information handled by our website, servers and service providers.</p>
          <p>The information involved depends on the feature you use. Most tools, including our caption generator, free subtitle generator and subtitle translator, work without registration, while account-based features require additional information to operate. This page covers the AI caption generator, video transcription, audio to text, the subtitle editor and the video compressor, and explains which of those workflows stay in your browser. <strong>Last updated: 25 December 2026.</strong></p>
        </div>
      </header>
      <section className={styles.band}>
        <div className={`${styles.wrap} ${styles.layout}`}>
          <nav className={styles.toc} aria-label="Privacy policy contents">
            <p className={styles.tocTitle}>Contents</p>
            <ul>{toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
          </nav>
          <div className={styles.cards}>
            <article className={styles.card}>
              <h2 id="data-collection">Data Collection and Use of Personal Information</h2>
              <p>We handle the following types of information in connection with particular activities:</p>
              <div className={styles.tableWrap}>
                <table>
                  <thead>
                    <tr><th>Information</th><th>Purpose</th></tr>
                  </thead>
                  <tbody>
                    <tr><td>Name, email address and verification status</td><td>Account registration, verification and management</td></tr>
                    <tr><td>Password hash</td><td>Authentication</td></tr>
                    <tr><td>IP address and browser details</td><td>Website delivery, security and rate limiting</td></tr>
                    <tr><td>Purchase records and access status, if paid packages are offered</td><td>Managing access to any paid package</td></tr>
                    <tr><td>Information you provide in a support request</td><td>Understanding and responding to your enquiry</td></tr>
                  </tbody>
                </table>
              </div>
              <p>Errors or security incidents may involve technical records associated with your session. Account access also involves verification and password recovery emails.</p>
            </article>
            <article className={styles.card}>
              <h2 id="file-privacy">AENural Privacy and File Processing</h2>
              <p>Free subtitle tools such as the <Link href="/srt-editor-online">subtitle editor</Link>, SRT editor and <Link href="/srt-merger">SRT merger</Link> handle your SRT file within your browser and generate exports locally. The same local handling applies when you use a subtitle converter to change an SRT file or VTT file into another subtitle format, or when you fix subtitle timing and overlaps before downloading the result. Unsaved editing changes are temporary, so download your results before refreshing or closing the page.</p>
              <p>For AI caption generation and video transcription, your video stays on your device and only the audio is sent through our server to Google Gemini to transcribe speech into auto captions. That is the route used when you transcribe video to text in the Studio. For subtitle translation, the subtitle text from your SRT file is sent through our server to Google Gemini to translate it; cue numbers and timings stay on your device and are recombined with the translated text in your browser. AENural does not store your video or subtitle file for these features. The silence remover, green screen remover and video compressor process media in your browser, including when you compress video online to reduce video file size before sharing it.</p>
            </article>
            <article className={styles.card}>
              <h2 id="saved-projects">Saved Caption Projects</h2>
              <p>AENural Privacy Policy provisions for saved projects differ from local editing sessions. When you select the option to save a caption project, the server receives caption text, timing and word alignment information, styling choices and details about the source file.</p>
              <p>Your original video remains on your device. Reopening a saved project requires selecting the corresponding original recording; stored projects can be removed from your account.</p>
            </article>
            <article className={styles.card}>
              <h2 id="cookies">Cookies and Browser Preferences</h2>
              <p>Session cookies maintain your sign-in state. Free caption allowances use a signed browser cookie linked to anonymous usage records on the server; clearing that cookie or switching browsers creates a different anonymous identity.</p>
              <p>Caption style, language and editor preferences may be retained in local storage, without keeping subtitle content or file names in those preferences.</p>
              <p>Google Tag Manager is present on the website. Depending on the configured tags, website activity may be measured and cookies may be used. You can manage cookies through browser settings, although disabling essential cookies may affect sign-in and other functions.</p>
            </article>
            <article className={styles.card}>
              <h2 id="third-party-services">Third-Party Services and Payments</h2>
              <p>AENural tools are currently free and no account is required to start. Website hosting, account emails and Google Gemini caption generation and subtitle translation involve external service providers. If paid packages are offered in future, payment card information would be entered through a hosted checkout provider rather than stored by AENural.</p>
              <p>Providers handle information under their respective privacy terms. Hosting and resource requests may disclose ordinary connection details to the relevant provider.</p>
            </article>
            <article className={styles.card}>
              <h2 id="data-retention">Data Security and Data Retention</h2>
              <p>Account passwords are stored as protected hashes. Hosting log retention depends on the hosting configuration, and browser data can be managed through your device settings.</p>
              <p>Account deletion removes your profile, saved projects and account-linked access. Payment records held by the checkout provider follow that provider&apos;s separate retention arrangements.</p>
            </article>
            <article className={styles.card}>
              <h2 id="privacy-rights">Your Privacy Rights</h2>
              <p>Depending on applicable law, you may have rights to access, correct or delete personal information, restrict or object to processing, obtain a portable copy, or withdraw consent where processing relies on consent. You may also have the right to raise a complaint with the relevant privacy authority.</p>
              <p>If you believe a child has provided personal information through our services, contact us to raise your concern.</p>
            </article>
            <article className={styles.card}>
              <h2 id="contact">Contact and Support</h2>
              <p>For privacy enquiries, information about data handling or requests relating to your personal information, email <a href="mailto:support@aenural.com">support@aenural.com</a>. For technical assistance with files and downloads, visit our <Link href="/help">Help Center</Link>.</p>
              <p>Please avoid including passwords or unnecessary confidential material when contacting support.</p>
            </article>
          </div>
        </div>
        <div className={styles.wrap}><SourceWindowPromo hideEyebrow /></div>
      </section>
    </main>
  );
}
