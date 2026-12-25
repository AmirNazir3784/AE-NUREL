import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  intro: [
    ["An SRT translator changes the language of your subtitle text while keeping every cue number and timestamp exactly as it was. Upload an SRT file, choose the language it is in and the language you want, and download a translated SRT that stays in sync with the same video."],
    ["Translation is done by Gemini AI for accuracy: your subtitle text is sent securely to our server and Google Gemini, translated with the surrounding lines as context, and returned with the same cue numbers and timestamps. AENural does not store your file. If you only have a video and no subtitles yet, create them first with the ", { a: "Auto Caption Generator", href: "/auto-caption-generator" }, ", then bring the SRT here."],
      [
      "Use this subtitle translator online free when you need to translate subtitles online \u2014 for example, translate subtitles to English or another language. As an AI subtitle translator and online subtitle translator, it can translate SRT file text while keeping the subtitle translation aligned to the original timings."
    ],
  ],
  sections: [
    {
      id: "how-to-use-the-srt-translator",
      heading: "How to use the SRT translator",
      blocks: [
        { kind: "steps", items: [
          [{ b: "Upload your SRT file." }, " Drop it on the box above or click to choose it. Files up to 10 MB are accepted."],
          [{ b: "Choose a language." }, " Set the language your subtitles are in, then find the language you want in the list of 100 languages."],
          [{ b: "Translate." }, " Press TRANSLATE on that language and watch the progress on its row. Two languages can translate at the same time; extra languages wait in a queue. You can translate the same file into as many languages as you like."],
          [{ b: "Check the preview." }, " Compare the first subtitles side by side. Machine translation is a draft, so check names and idioms."],
          [{ b: "Download the translated SRT." }, " When the button turns green, press DOWNLOAD. The file is named with the target language, for example ", { code: "movie.ur.srt" }, ", and loads in VLC, YouTube and most editors."],
        ]},
      ],
    },
    {
      id: "timings-stay-the-same",
      heading: "Timings and cue numbers stay the same",
      blocks: [
        { kind: "p", text: ["Only the words are translated. Cue numbers, start times and end times are copied exactly, so a file that was in sync before stays in sync after. If the original file was timed for a different cut of the video, fix that first with the ", { a: "SRT Timing Adjuster", href: "/srt-timing-adjuster" }, " or the ", { a: "Subtitle Sync Fixer", href: "/subtitle-sync-fixer" }, "."] },
        { kind: "checks", items: [
          ["Same number of subtitles in and out."],
          ["Timestamps unchanged, to the millisecond."],
          ["Repeated lines are translated once and reused."],
          ["Lines with no words, like music notes or numbers, are kept as they are."],
        ]},
      ],
    },
    {
      id: "languages-and-quality",
      heading: "Languages, quality and limits",
      blocks: [
        { kind: "p", text: ["The translator supports 100 languages, including Urdu, Hindi, Arabic, Spanish, French, German and Chinese. Quality is best between widely used languages and weaker for rare pairs, slang and technical terms. Always read the result before publishing, and polish it in the ", { a: "SRT Editor", href: "/srt-editor-online" }, " if a line needs fixing."] },
        { kind: "p", text: ["Files of up to 3,000 subtitles and 10 MB are accepted. Subtitles are translated in context-aware batches, so names, tone and idioms stay consistent, and formatting tags and line breaks inside cues are preserved."] },
      ],
    },
  ],
  faqId: "srt-translator-faq",
  faqHeading: "SRT translator questions",
  faq: [
    { q: "Does translating change my subtitle timings?", a: [["No. Cue numbers and timestamps are copied exactly; only the text is translated, so the file stays in sync with the same video."]] },
    { q: "Is my SRT file uploaded to a server?", a: [["Yes. For accurate translation, your subtitle text is sent securely to our server and Google Gemini and the translated text is returned to your browser. AENural does not store your file."]] },
    { q: "Which languages can I translate between?", a: [["100 languages are supported, including Urdu, Hindi, Arabic, Spanish, French, German, Russian and Chinese. Pick any source and target pair in the tool."]] },
    { q: "Can I translate one file into several languages?", a: [["Yes. Press TRANSLATE on each language you want. Two languages translate at the same time and the rest wait in a queue; finished DOWNLOAD buttons stay ready."]] },
    { q: "Is it free, and do I need an account?", a: [["Yes, it is free and no account or signup is needed."]] },
  ],
};
