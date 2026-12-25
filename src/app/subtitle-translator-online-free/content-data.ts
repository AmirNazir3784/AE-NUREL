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
    {
          "id": "translate-subtitles-online",
          "heading": "Translate Subtitles Online Without Changing the Timing",
          "blocks": [
                {
                      "kind": "p",
                      "text": [
                            "A subtitle translator should change the words, not the timing. Upload your SRT, choose the target language, and this subtitles translator returns the same cues in the new language."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "Use the subtitle translator online free workflow to translate subtitles to English, or from English into Urdu, Hindi, Arabic, Spanish and the other supported languages. You can also translate subtitles online for a film, lesson, interview or social clip you have the rights to publish."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "An SRT translator and srt translator ai workflow are the same idea here: translate SRT text with context from neighbouring lines, then download a file that still matches the video. To translate SRT file content, keep the original file as a backup."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "When you translate SRT, translate subtitle lines in order and check names and idioms afterwards. The tool can translate srt to english or another supported language while preserving cue numbers and timestamps."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "AI subtitle translator, ai subtitle translator free use, and subtitle translator ai searches all point to machine translation with context. Automatic subtitle translator and automatic subtitles translation still need a human check for slang, humour and technical terms."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "Online subtitle translator, subtitle translator online, and translator subtitle searches describe the same upload-and-download job. As a sub translator for SRT files, it works in the browser with no account needed."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "Subtitle translation and srt translation are easiest when the source file is already in sync. If you need ai subtitles translation or ai subtitle translation for several languages, translate the same SRT into each target language and download each file separately."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "To translate the caption text in a subtitle file, upload the SRT rather than the video. Captions translate and subtitles translate workflows here keep every timestamp, so translated captions stay aligned with the speech."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "How to translate SRT files: upload the file, pick the source and target languages, press TRANSLATE, preview the result, then download. How to translate captions follows the same steps when those captions are saved as an SRT file."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "Auto translate subtitles and ai translate subtitles options save retyping every cue by hand. Translate subs, subs translate requests, and translate subtitles srt jobs all finish as a downloadable SRT with the original timing."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "Translate subtitle srt text for YouTube, a course, or a client video, then read the preview before publishing. A good subtitle translation keeps meaning and reading speed, not just word-for-word equivalents."
                      ]
                }
          ]
    },
    {
          "id": "srt-file-translator",
          "heading": "SRT File Translator for Finished Subtitle Files",
          "blocks": [
                {
                      "kind": "p",
                      "text": [
                            "If English is your target, an english subtitler workflow starts with the same SRT upload: choose English, preview the lines, and download. An srt file translator, .srt translator and caption translator all describe that file-in, file-out process."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "People also search srt translate, translate srt files, subs translator and auto subtitle translator when they have a finished subtitle file. Translating subtitles here keeps the original cue timing, so the translated file fits the same cut of the video."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "Automatic translation subtitles still need review for names and idioms. When you convert subtitles from one language to another on this page, only the words change; cue numbers and timestamps are copied exactly."
                      ]
                }
          ]
    }
  ],
  faqId: "srt-translator-faq",
  faqHeading: "SRT translator questions",
  faq: [
    { q: "Does translating change my subtitle timings?", a: [["No. Cue numbers and timestamps are copied exactly; only the text is translated, so the file stays in sync with the same video."]] },
    { q: "Is my SRT file uploaded to a server?", a: [["Yes. For accurate translation, your subtitle text is sent securely to our server and Google Gemini and the translated text is returned to your browser. AENural does not store your file."]] },
    { q: "Which languages can I translate between?", a: [["100 languages are supported, including Urdu, Hindi, Arabic, Spanish, French, German, Russian and Chinese. Pick any source and target pair in the tool."]] },
    { q: "Can I translate one file into several languages?", a: [["Yes. Press TRANSLATE on each language you want. Two languages translate at the same time and the rest wait in a queue; finished DOWNLOAD buttons stay ready."]] },
    { q: "Is it free, and do I need an account?", a: [["Yes, it is free and no account or signup is needed."]] },
    {"q": "Can I translate subtitles to English for free?", "a": [["Yes. Upload the SRT, choose English as the target language, and download the translated file. You can also translate srt free of charge into the other supported languages, within the file limits on this page."]]},
    {"q": "Does it translate video captions automatically?", "a": [["It translates caption text saved in an SRT file. If you only have a video, generate captions first in the Auto Caption Generator, export SRT, then bring that file here to translate video captions."]]},
    {"q": "Can I translate one SRT into several languages?", "a": [["Yes. Run the same file for each target language and download each translated SRT separately. Timings and cue numbers stay the same in every version."]]},
    {"q": "Is machine subtitle translation accurate enough to publish?", "a": [["It is a strong draft, not a guarantee. Check names, idioms, humour and technical terms in the preview, especially for rare language pairs."]]},
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can translate the subtitle text into another language while keeping every timestamp; keep the original file until the downloaded result has been checked with your video."]]},
    {"q": "Is this a video to script converter?", "a": [["Not by itself: this page works on a subtitle file that already exists. If you need a video to script converter workflow, first generate the transcript in the AI Caption Generator Studio, export the SRT, and then bring that file here for this step. That keeps the spoken words, timings and cue order intact."]]},
  ],
};
