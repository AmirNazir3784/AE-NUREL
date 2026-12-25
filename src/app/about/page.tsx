import Link from "@/components/site/page-link";
import { pageMetadata } from "@/lib/site-metadata";
import styles from "./about.module.css";

export const metadata = pageMetadata(
  "About AENural | Captions, Subtitles and Transcripts for Video",
  "AENural is a free AI caption generator studio and subtitle translator for video creators. Founded by Amir Nazir and developed by Pentium Solutions in Pakistan.",
  "/about",
  { absoluteTitle: true },
);

const products = [
  ["/auto-caption-generator", "AI Caption Generator Studio", "Our AI caption generator creates auto captions from speech, lets you style every word, and exports a captioned video, SRT or VTT — free in your browser, with no install."],
  ["/subtitle-translator-online-free", "Subtitle Translator", "Translate subtitles into 101 languages, including Urdu, Hindi, Arabic and Hinglish, while every SRT timing stays exactly the same."],
  ["/free-audio-to-text-converter-online", "Audio to Text", "Transcribe video to text or turn an MP3 into editable text, SRT and VTT subtitles in minutes."],
  ["/srt-editor-online", "Subtitle Editor & Converters", "A free subtitle editor to edit, time, merge and split SRT files, plus converters for VTT, ASS, SBV and TXT."],
  ["/tools", "Video Tools", "Crop video for Reels and TikTok, compress MP4 and MOV files, remove green screen backgrounds and fix eye contact with AI."],
  ["/compress-image-to-20kb", "Image Compressor", "Compress an image to 20KB for online forms, job applications and strict upload limits."],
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
        <div className={styles.founder}>
          <img src="/about/amir-nazir-founder.webp" alt="Amir Nazir, founder of AENural" width={800} height={668} />
          <p className={styles.founderName}>Amir Nazir <span>Founder, AENural</span></p>
        </div>
        <p>Amir Nazir founded AENural after years in video editing, animation and production, where adding accurate captions by hand was always the slowest part of finishing a video. AENural is developed by Pentium Solutions in Pakistan and built for creators everywhere — especially for the languages many caption tools handle poorly. It works in 101 languages, including right-to-left and native-script languages such as Urdu, Arabic and Hindi, so a creator in Karachi, Delhi or Dubai gets captions that read correctly, not just captions that exist.</p>
        <p>Everything runs in the browser and is free to start, with no account required: generate and style captions, translate an SRT file, transcribe audio to text, or fix a subtitle file before you publish.</p>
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
        <p>Questions, feedback or a tool you wish existed? Write to <a href="mailto:support@aenural.com">support@aenural.com</a>.</p>
      </div>
    </main>
  );
}
