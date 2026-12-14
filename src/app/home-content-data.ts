import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "AENural Source Window brings on-device AI captions, silence removal and MKV-to-MP4 remuxing into Premiere Pro on Windows. The wider toolkit adds video to text workflows, subtitle fixes and browser-based editing tools for quick tasks."
    ],
    [
      {
        "a": "Auto Caption Generator",
        "href": "https://aenural.com/auto-caption-generator"
      },
      " turns a supported video’s spoken audio into editable captions, with captioned-video, SRT and VTT exports."
    ]
  ],
  "sections": [
    {
      "id": "video-to-text",
      "heading": "Video to text, captions and editing tools",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Use the browser caption tool as a video transcript generator for short clips. It accepts MP4, MOV and WebM files up to 2 minutes, 200 MiB and 4K. Review the transcription, correct wording and timing, style captions, then preview. It transcribes spoken audio, not text baked into frames."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural’s auto caption generator, free of account requirements, includes caption styles and SRT/VTT or captioned-video export where browser encoding is supported. Get transcription free of sign-up steps for short clips. A free caption generator still needs a human review: clear speech helps, but check names, accents and specialist terms."
          ]
        }
      ]
    },
    {
      "id": "video-tools",
      "heading": "Prepare videos for sharing and editing",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Video to text is one part of the workflow; the file may need a different frame or smaller size. Use Video Cropper for vertical framing, Green Screen Remover for backgrounds, and Video Compressor or Compress MP4 for a smaller copy. A video compressor for Discord can help, but check Discord’s upload limit before sending. Compression creates a separate copy, so keep the original until you check the export."
          ]
        }
      ]
    },
    {
      "id": "editing-tasks",
      "heading": "Match common editing tasks with a tool",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "For interviews and lessons, transcribe extracted audio to find quotes or create notes. Use the transcript in a video to script converter workflow, then rewrite it. For music, try Lyrics to Captions; for subtitle delay, SRT Timing Adjuster; for web playback, SRT to VTT. VTT is the timed text format used by HTML video tracks."
          ]
        }
      ]
    },
    {
      "id": "source-window",
      "heading": "Source Window for Premiere Pro",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Source Window is designed for Premiere Pro 14.0 or later on Windows. It runs speech recognition on-device, a privacy distinction; that local processing claim applies to the extension, not every browser tool. See ",
            {
              "a": "Source Window",
              "href": "https://aenural.com/source-window"
            },
            "."
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              "Install Source Window for Windows and close Premiere Pro during setup."
            ],
            [
              "Reopen Premiere Pro and launch AENural from Window > Extensions."
            ],
            [
              "Generate captions, remove silent gaps or remux an OBS MKV recording, then review the result."
            ]
          ]
        }
      ]
    },
    {
      "id": "mid-cta",
      "heading": "Ready for the next edit?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Choose the browser workflow for a short clip, or use Source Window when you are already editing in Premiere Pro. Start with the task you need to finish."
          ]
        }
      ]
    },
    {
      "id": "best-tools",
      "heading": "Best tools to start with",
      "blocks": [
        {
          "kind": "table",
          "head": [
            [
              "Your task"
            ],
            [
              "Start here"
            ],
            [
              "Result"
            ]
          ],
          "rows": [
            [
              [
                "Short video speech"
              ],
              [
                "Auto Caption Generator"
              ],
              [
                "Captioned video, SRT or VTT"
              ]
            ],
            [
              [
                "Audio recording"
              ],
              [
                {
                  "a": "Audio to Text converter",
                  "href": "https://aenural.com/free-audio-to-text-converter-online"
                }
              ],
              [
                "TXT, SRT or VTT"
              ]
            ],
            [
              [
                "Premiere Pro prep"
              ],
              [
                "Source Window"
              ],
              [
                "Captions, silence removal, MKV to MP4"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Also try Video Compressor, Video Cropper, AI Eye Contact or Green Screen Remover. A video transcriber saves typing time, but a person should check the wording and timing."
          ]
        }
      ]
    },
    {
      "id": "toolkit",
      "heading": "A toolkit for the next edit",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "AENural brings caption generation, audio transcription, subtitle editing, video preparation and image utilities together. Check the directory for tools available now; development plans do not imply a release date."
          ]
        }
      ]
    },
    {
      "id": "tools-directory",
      "heading": "Explore the AENural tools directory",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "AENural’s 29 free tools are grouped by task:"
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "Video:"
              },
              " Video Compressor, Video Cropper, Compress Video to 10MB, Compress MP4, Reduce Video File Size, Compress Video for WhatsApp and MOV Compressor."
            ],
            [
              {
                "b": "Audio and AI:"
              },
              " Audio to Text, Auto Caption Generator, AI Eye Contact and Lyrics to Captions."
            ],
            [
              {
                "b": "Subtitle timing and editing:"
              },
              " SRT Editor, SRT Timing Adjuster, SRT Merger, SRT Splitter, Subtitle Sync Fixer and Subtitle Overlap Fixer."
            ],
            [
              {
                "b": "Format conversion:"
              },
              " SRT to VTT, VTT to SRT, SRT to TXT, ASS to SRT, SRT to ASS, SBV to SRT, SRT to SBV, SRT to MP4, SRT to JSON and VTT to TXT."
            ],
            [
              {
                "b": "Images and backgrounds:"
              },
              " Compress Image to 20KB and Green Screen Remover."
            ]
          ]
        }
      ]
    },
    {
      "id": "support",
      "heading": "Get help with your next edit",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "For file-format questions, subtitle problems and download guidance, use the Help Center."
          ]
        }
      ]
    },
    {
      "id": "final-cta",
      "heading": "Start your next edit with AENural",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Create captions in the browser, prepare a Premiere Pro project or choose a focused utility. Review each export before publishing."
          ]
        }
      ]
    }
  ],
  "faqId": "faq",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Is AENural free?",
      "a": [
        [
          "Online tools marked free have no paid plan requirement; each page lists its current limits."
        ]
      ]
    },
    {
      "q": "Can I make plain text from a video?",
      "a": [
        [
          "The browser tool creates timed captions. For plain text, extract the audio and use Audio to Text."
        ]
      ]
    },
    {
      "q": "Which formats work?",
      "a": [
        [
          "The caption tool accepts MP4, MOV and WebM files your browser can decode."
        ]
      ]
    },
    {
      "q": "How long can a clip be?",
      "a": [
        [
          "Up to 2 minutes, 200 MiB and 4K."
        ]
      ]
    },
    {
      "q": "Does it read text inside the picture?",
      "a": [
        [
          "No. It transcribes speech, not words embedded in frames."
        ]
      ]
    },
    {
      "q": "Can I paste a YouTube link?",
      "a": [
        [
          "The current caption tool lists file upload, not URL import."
        ]
      ]
    },
    {
      "q": "Can I download subtitles?",
      "a": [
        [
          "Yes. Export SRT or VTT, or render a captioned video where browser encoding is supported."
        ]
      ]
    },
    {
      "q": "Will the transcript be perfect?",
      "a": [
        [
          "No. Review names, numbers, accents, overlapping voices and technical terms against the recording."
        ]
      ]
    },
    {
      "q": "Does Source Window work on Mac?",
      "a": [
        [
          "No. It is for Windows and supports Premiere Pro 14.0 or later."
        ]
      ]
    }
  ]
};
