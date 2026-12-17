import Link from "@/components/site/page-link";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { pageMetadata } from "@/lib/site-metadata";
import styles from "./privacy.module.css";

export const metadata = pageMetadata(
  "AENural Privacy Policy: Your Files, Cookies and Account Data",
  "AENural Privacy Policy covers local files, saved projects, account data, cookies, and privacy choices.",
  "/privacy",
  { absoluteTitle: true },
);

const toc = [
  ["files-and-saved-projects", "Files and saved caption projects"],
  ["collection-and-use", "Information we collect and use"],
  ["cookies-preferences-logs", "Cookies, preferences, and website logs"],
  ["service-providers", "Service providers and payment information"],
  ["data-retention-security", "Data retention and security"],
  ["privacy-choices-and-rights", "Your privacy choices and rights"],
  ["childrens-privacy", "Children\u2019s privacy"],
  ["policy-updates-contact", "Privacy policy updates and contact"],
] as const;

export default function PrivacyPage() {
  return (
    <main id="main-content" className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.wrap}>
          <span className={styles.kicker}><i />Privacy</span>
          <h1>AENural <span>Privacy Policy</span></h1>
          <p>This AENural Privacy Policy covers our website, browser tools, and related accounts and purchases. It explains what stays on your device, what we receive when you use account features, and how to contact us about your information.</p>
          <p>The browser tools covered below keep your original recordings and subtitle files on your device when they process them locally. If you choose to save a caption project to your account, we store the project details on our server so you can reopen it later.</p>
        </div>
      </header>
      <section className={styles.band}>
        <div className={`${styles.wrap} ${styles.layout}`}>
          <nav className={styles.toc} aria-label="Privacy policy contents">
            <span className={styles.kicker}><i />Contents</span>
            <ul>{toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
          </nav>
          <div className={styles.cards}>
            <article className={styles.card}>
              <h2 id="files-and-saved-projects">Files and saved caption projects</h2>
              <p>The free subtitle utilities read your files in your browser and create downloads on your device. Browser-based audio transcription and the <Link href="/auto-caption-generator">Auto Caption Generator</Link> process source recordings locally. Your browser downloads speech recognition resources and may cache them for later use.</p>
              <p>Local files and unsaved edits stay in memory during the session. Refreshing or closing the page clears that work, so download the result before leaving if you want to keep a copy.</p>
              <p>When you choose <strong>Save caption project</strong>, we store the caption text, timings, styles, word-alignment data, and source-file details. The original video is not uploaded as part of that save. To reopen the project, you need to select the matching original video. Caption text can contain personal information even when the recording itself stays on your device.</p>
            </article>
            <article className={styles.card}>
              <h2 id="collection-and-use">Information we collect and use</h2>
              <p>If you register, we store your name, email address, verification status, and a protected password hash. We use account information to manage sign-in, verify your address, help you recover access, and link saved projects and purchases to your account.</p>
              <p>If you make a purchase, card entry takes place through hosted checkout. We retain order and access details to manage what you bought, but we do not store your payment-card details. If you contact us, we receive the information you choose to include so we can respond.</p>
            </article>
            <article className={styles.card}>
              <h2 id="cookies-preferences-logs">Cookies, preferences, and website logs</h2>
              <p>Session cookies keep you signed in. A first-party cookie helps track free caption allowances alongside usage totals stored on our server. Clearing that cookie or switching browsers creates a new identifier for the free allowance. Your theme preference is kept separately in your browser&apos;s local storage.</p>
              <p>When you load a page, our hosting service may receive your IP address and browser information. Security and rate-limit records may also include those details. The site uses Google Tag Manager, and tags configured through it may collect information about site use or set cookies depending on their settings.</p>
              <p>You can manage stored cookies through your browser. Blocking or clearing them can affect features that depend on them, including sign-in.</p>
            </article>
            <article className={styles.card}>
              <h2 id="service-providers">Service providers and payment information</h2>
              <p>Our hosting service delivers the website, an email service sends verification and recovery messages, and the checkout provider processes payment. Email and payment providers may handle information under their own privacy terms. If you export a file and share it with another app or platform, check that service&apos;s privacy terms before sharing.</p>
            </article>
            <article className={styles.card}>
              <h2 id="data-retention-security">Data retention and security</h2>
              <p>You can delete saved projects from your account. Deleting your account removes your profile, saved projects, and account-linked access. Payment records held by the checkout provider are managed separately.</p>
              <p>How long other records are kept depends on their purpose, such as protecting the site, handling an order, or meeting applicable recordkeeping requirements. Keep your sign-in details private and leave passwords and payment-card numbers out of support emails. For guidance on saving or exporting a copy before you delete a project, see <Link href="/help">file and download help</Link>.</p>
            </article>
            <article className={styles.card}>
              <h2 id="privacy-choices-and-rights">Your privacy choices and rights</h2>
              <p>Depending on the law that applies, you may have rights to access, correct, or delete personal information, receive a copy, or object to or restrict certain uses. Where processing relies on your consent, you may be able to withdraw it. You may also have the right to complain to your local privacy regulator.</p>
              <p>To make a request, use the email below. If you have an account, write from the email address associated with it where possible. Describe what you want us to do and identify the account or project involved without attaching the source file. We may need to verify your identity before sharing or changing account information.</p>
            </article>
            <article className={styles.card}>
              <h2 id="childrens-privacy">Children&apos;s privacy</h2>
              <p>If you are a parent or guardian and believe your child has shared personal information with us, contact us so we can review what was provided and take appropriate action.</p>
            </article>
            <article className={styles.card}>
              <h2 id="policy-updates-contact">Privacy policy updates and contact</h2>
              <p>AENural Privacy Policy updates will appear on this page. You can read more <Link href="/about">about our tools</Link> to understand which features are part of the website.</p>
              <p>For privacy questions, account data requests, or concerns about how your information was handled, email <strong>support@aenural.com</strong>.</p>
            </article>
          </div>
        </div>
        <div className={styles.wrap}><SourceWindowPromo /></div>
      </section>
    </main>
  );
}
