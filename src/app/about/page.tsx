import Link from "@/components/site/page-link";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { pageMetadata } from "@/lib/site-metadata";
import styles from "./about.module.css";

export const metadata = pageMetadata(
  "About AENural | Captions, Subtitles and Transcripts for Video",
  "AENural makes captions, subtitles and transcripts for video. Founded by Amir Nazir, developed by Pentium Solutions, a Pakistani software company.",
  "/about",
  { absoluteTitle: true },
);

const products = [
  ["/auto-caption-generator", "AI Caption Generator Studio", "Add styled captions to any video in your browser and export it, with no install."],
  ["/subtitle-translator-online-free", "Subtitle Translator", "Translate an SRT file into 101 languages with every timing kept exactly the same."],
  ["/free-audio-to-text-converter-online", "Audio to Text", "Turn speech from audio and video into editable text, SRT and VTT."],
  ["/srt-editor-online", "Subtitle Editor & Converters", "Edit, time, merge, split and convert subtitle files between SRT, VTT, ASS, SBV and TXT."],
  ["/tools", "Video Tools", "Crop, compress, remove green screen, fix eye contact and prepare video for sharing."],
  ["/compress-image-to-20kb", "Image Compressor", "Compress images to 20KB for upload limits and forms."],
] as const;

export default function AboutPage() {
  return (
    <main id="main-content" className={styles.page}>
      <div className={styles.column}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">›</span><span aria-current="page">About</span>
        </nav>
        <h1>About AENural</h1>
        <p className={styles.identity}>AENural makes captions, subtitles and transcripts for video. It was founded by Amir Nazir and is developed by Pentium Solutions, a Pakistani software company.</p>
        <figure className={styles.founderPhoto}>
          <img src="/about/amir-nazir-founder.webp" alt="Amir Nazir, founder of AENural" width={800} height={668} />
        </figure>
        <p className={styles.founderName}>Amir Nazir <span>Founder, AENural</span></p>
        <p>Amir Nazir is the founder of AENural, developed by Pentium Solutions in Pakistan. His background in video editing, animation and production shapes tools built for the languages other caption tools ignore — AENural works in 101 languages, including languages written right to left and in their own scripts, such as Urdu, Arabic and Hindi.</p>
        <details className={styles.languages}>
          <summary>Subtitle Translator languages (101)</summary>
          <p>Afrikaans, Albanian, Amharic, Arabic, Armenian, Asturian, Azerbaijani, Bangla, Bashkir, Belarusian, Bosnian, Breton, Bulgarian, Burmese, Catalan, Cebuano, Chinese, Croatian, Czech, Danish, Dutch, English, Estonian, Finnish, French, Fula, Galician, Ganda, Georgian, German, Greek, Gujarati, Haitian Creole, Hausa, Hebrew, Hindi, Hinglish (Hindi in English letters), Hungarian, Icelandic, Igbo, Iloko, Indonesian, Irish, Italian, Japanese, Javanese, Kannada, Kazakh, Khmer, Korean, Lao, Latvian, Lingala, Lithuanian, Luxembourgish, Macedonian, Malagasy, Malay, Malayalam, Marathi, Mongolian, Nepali, Northern Sotho, Norwegian, Occitan, Odia, Pashto, Persian, Polish, Portuguese, Punjabi, Romanian, Russian, Scottish Gaelic, Serbian, Sindhi, Sinhala, Slovak, Slovenian, Somali, Spanish, Sundanese, Swahili, Swati, Swedish, Tagalog, Tamil, Thai, Tswana, Turkish, Ukrainian, Urdu, Uzbek, Vietnamese, Welsh, Western Frisian, Wolof, Xhosa, Yiddish, Yoruba, Zulu.</p>
        </details>
        <h2>What we make</h2>
        <div className={styles.products}>
          {products.map(([href, title, text]) => (
            <Link key={href} href={href} className={styles.product}>
              <strong>{title}</strong><span>{text}</span>
            </Link>
          ))}
        </div>
        <h2>Contact</h2>
        <p><a href="mailto:support@aenural.com">support@aenural.com</a></p>
        <SourceWindowPromo hideEyebrow />
      </div>
    </main>
  );
}
