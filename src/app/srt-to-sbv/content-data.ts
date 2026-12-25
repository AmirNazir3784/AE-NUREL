// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "An SRT file works in many video editors, but a project or archive may specifically request the SubViewer format. The SRT to SBV converter on AENural changes the subtitle structure into a basic ",
      {
        "code": ".sbv"
      },
      " file while keeping caption text, line breaks and timing."
    ],
    [
      "Choose your ",
      {
        "code": ".srt"
      },
      " file above, then download the converted ",
      {
        "code": ".sbv"
      },
      " output. ",
      {
        "a": "See the conversion steps",
        "href": "#convert-srt-to-sbv-online"
      },
      " before using the file."
    ]
  ],
  "sections": [
    {
      "id": "srt-to-sbv-converter",
      "heading": "SRT to SBV converter: what changes in the file",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SRT and SBV both store timed text, but each cue is written differently. SRT uses a sequential number and an arrow between timestamps; SBV removes the cue number and puts both times on one comma-separated line."
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "What is an SRT file?",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "SubRip Text (",
                    {
                      "code": ".srt"
                    },
                    ") is a plain-text subtitle format. Each cue has a number, a time range, caption text and a blank separator. Its timestamp uses a comma before milliseconds and the ",
                    {
                      "code": "-->"
                    },
                    " separator."
                  ]
                }
              ]
            },
            {
              "title": "What is an SBV file?",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "SubViewer (",
                    {
                      "code": ".sbv"
                    },
                    ") is a basic caption format supported by YouTube. Each cue starts with its start and end times separated by a comma; milliseconds use a period, and caption text follows below."
                  ]
                },
                {
                  "kind": "table",
                  "head": [
                    [
                      "Feature"
                    ],
                    [
                      "SRT"
                    ],
                    [
                      "SBV"
                    ]
                  ],
                  "rows": [
                    [
                      [
                        "File extension"
                      ],
                      [
                        {
                          "code": ".srt"
                        }
                      ],
                      [
                        {
                          "code": ".sbv"
                        }
                      ]
                    ],
                    [
                      [
                        "Cue number"
                      ],
                      [
                        "Sequential number"
                      ],
                      [
                        "No cue number"
                      ]
                    ],
                    [
                      [
                        "Timestamp separator"
                      ],
                      [
                        {
                          "code": "-->"
                        }
                      ],
                      [
                        "Comma between times"
                      ]
                    ],
                    [
                      [
                        "Millisecond mark"
                      ],
                      [
                        "Comma"
                      ],
                      [
                        "Period"
                      ]
                    ],
                    [
                      [
                        "Caption text"
                      ],
                      [
                        "Below timestamp"
                      ],
                      [
                        "Below timestamp"
                      ]
                    ],
                    [
                      [
                        "Basic style markup on YouTube"
                      ],
                      [
                        "Not recognized"
                      ],
                      [
                        "Not recognized"
                      ]
                    ]
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "For example, this SRT cue:"
                  ]
                },
                {
                  "kind": "code",
                  "text": "1\n00:00:01,200 --> 00:00:03,450\nWelcome to the channel."
                },
                {
                  "kind": "p",
                  "text": [
                    "becomes this SBV cue:"
                  ]
                },
                {
                  "kind": "code",
                  "text": "0:00:01.200,0:00:03.450\nWelcome to the channel."
                },
                {
                  "kind": "p",
                  "text": [
                    "The text and time values stay the same; the cue number and timestamp syntax change. Renaming the extension alone is not a conversion."
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "SubViewer subtitle format is the label used in YouTube's supported-file list. A subtitle file is plain text with timed cues; subtitle timestamp conversion changes the timing format, not the spoken words. This YouTube captions format is basic, so caption file conversion changes structure rather than transcribing audio. Make wording edits in a YouTube subtitle editor before exporting."
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "convert-srt-to-sbv-online",
      "heading": "How to convert SRT to SBV online",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Use the converter above to create the output file. AENural accepts SRT files up to 10 MB and 10,000 subtitle cues, with no account required."
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Select the source file."
              },
              " Choose the ",
              {
                "code": ".srt"
              },
              " file from your device or drag it into the file area."
            ],
            [
              {
                "b": "Let conversion run."
              },
              " There are no options to set; the converter gives you a basic SBV file automatically after selection."
            ],
            [
              {
                "b": "Download the result."
              },
              " Save the generated ",
              {
                "code": ".sbv"
              },
              " file."
            ],
            [
              {
                "b": "Check the output."
              },
              " Open it in a text editor and compare several cue times and caption lines with the original."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "SRT to SBV converter keeps the original SRT unchanged; no signup is required. Privacy details are not specified; the tool is not described as private by design or browser-local, so do not infer local-only handling from the no-signup message. Unlike tools that advertise no file-size limit, this page lists 10 MB and 10,000 cues. Name the output clearly, for example, ",
            {
              "code": "product-demo-en.sbv"
            },
            "."
          ]
        },
        {
          "kind": "p",
          "text": [
            "If the source needs edits first, use the ",
            {
              "a": "SRT subtitle editor",
              "href": "https://aenural.com/srt-editor-online"
            },
            ". Correcting the text or timing before conversion helps separate source-file problems from format issues."
          ]
        }
      ]
    },
    {
      "id": "when-to-use-sbv",
      "heading": "When should you use SBV instead of SRT?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SBV is useful when a receiving tool, client, archive or older caption workflow explicitly asks for a SubViewer file. YouTube's current supported-file guidance lists both SubRip (",
            {
              "code": ".srt"
            },
            ") and SubViewer (",
            {
              "code": ".sbv"
            },
            " or ",
            {
              "code": ".sub"
            },
            ") as basic caption formats, so a normal upload does not automatically require conversion."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Creators, editors and caption teams use it when a tool requests SBV. Keep SRT when it already meets the destination's requirements, and create SBV only when the workflow asks for it. SBV is not an upgrade to SRT; it is a different text layout with fewer formatting features."
          ]
        }
      ]
    },
    {
      "id": "timing-text-styling",
      "heading": "What happens to timing, text and styling?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The conversion changes timestamp notation, not the intended start and end values. AENural states that cue timing, words and line breaks are kept. A useful tip for checking the output is to compare cues at the beginning, middle and end."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Multi-line captions should remain separate. Keep blank lines between cue blocks, and do not alter dialogue punctuation while editing timestamps."
          ]
        },
        {
          "kind": "p",
          "text": [
            "What SBV leaves out is styling that a basic caption format cannot represent. YouTube says basic SRT and SBV files do not recognize style markup, so do not rely on italics, colors, fonts or positioning tags appearing as designed after upload. Keep a styled master in a format that supports those features."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Review the guide to ",
            {
              "a": "subtitle line breaks",
              "href": "https://aenural.com/blog/subtitle-line-breaks-readable-captions"
            },
            " to spot awkward wraps before delivery."
          ]
        }
      ]
    },
    {
      "id": "upload-captions-youtube-studio",
      "heading": "Upload captions in YouTube Studio",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "You can add the converted file through YouTube Studio. The current YouTube Help instructions describe this flow:"
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              "Sign in to YouTube Studio and select ",
              {
                "b": "Subtitles"
              },
              "."
            ],
            [
              "Choose the video, then select ",
              {
                "b": "Add language"
              },
              " and choose the track language."
            ],
            [
              "Under ",
              {
                "b": "Subtitles"
              },
              ", select ",
              {
                "b": "Add"
              },
              ", then choose ",
              {
                "b": "Upload file"
              },
              "."
            ],
            [
              "Choose ",
              {
                "b": "With timing"
              },
              ", select the ",
              {
                "code": ".sbv"
              },
              " file, and select ",
              {
                "b": "Save"
              },
              "."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "You can also add captions during upload; check the ",
            {
              "a": "official YouTube upload instructions",
              "href": "https://support.google.com/youtube/answer/2734796?hl=en"
            },
            " if menu labels change."
          ]
        }
      ]
    },
    {
      "id": "fix-srt-to-sbv-problems",
      "heading": "Fix common SRT to SBV problems",
      "blocks": [
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "The file is rejected:"
              },
              " Check that it is a real ",
              {
                "code": ".sbv"
              },
              " file, not an SRT file with a renamed extension. Confirm that each cue has the SBV timestamp pair."
            ],
            [
              {
                "b": "Characters look incorrect:"
              },
              " YouTube requires basic SRT and SBV files to be plain UTF-8. Re-export the source with UTF-8 if accented or non-Latin text appears corrupted."
            ],
            [
              {
                "b": "Captions appear at the wrong time:"
              },
              " Compare the first and last cue with the video. Conversion does not repair a source file that was already out of sync."
            ],
            [
              {
                "b": "Cues appear merged:"
              },
              " Check for a blank line between cue blocks and make sure each timestamp line is complete."
            ],
            [
              {
                "b": "Text looks different after upload:"
              },
              " Basic YouTube SRT and SBV files do not preserve style markup. Review the plain caption text instead of expecting visual formatting."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Work from a copy and keep the original if you are diagnosing an invalid source. For the reverse direction, the ",
            {
              "a": "SBV to SRT guide",
              "href": "https://aenural.com/blog/sbv-to-srt-youtube-caption-files"
            },
            " explains how the timestamp structures are rewritten."
          ]
        }
      ]
    }
  ],
  "faqId": "faq",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Does YouTube accept SRT files directly?",
      "a": [
        [
          "Yes. YouTube lists both SRT and SBV as supported basic caption formats. Use SBV when a specific workflow requests it; a standard upload does not automatically require conversion."
        ]
      ]
    },
    {
      "q": "Does converting SRT to SBV change timing?",
      "a": [
        [
          "AENural says timing is kept. The timestamp layout changes, but the intended time values should remain the same. Compare several cues with the video before delivery."
        ]
      ]
    },
    {
      "q": "Are line breaks preserved?",
      "a": [
        [
          "AENural states that caption line breaks are kept. Check longer captions in the downloaded file to make sure they still read naturally."
        ]
      ]
    },
    {
      "q": "Does SBV preserve italics and colors?",
      "a": [
        [
          "Do not rely on it. YouTube says basic SRT and SBV files do not recognize style markup, so visual styling is not part of this format."
        ]
      ]
    },
    {
      "q": "Can I convert the SBV file back to SRT?",
      "a": [
        [
          "Yes. Use an SBV to SRT converter when another editor needs SubRip format. Keep the original SRT in case you need to revise the captions."
        ]
      ]
    },
    {
      "q": "What is the AENural file limit?",
      "a": [
        [
          "The tool page lists an input limit of 10 MB and 10,000 subtitle cues. These are AENural limits, not universal limits of the SBV format. If your file exceeds either limit, split or shorten a working copy before conversion."
        ]
      ]
    },
    {
      "q": "Why convert subtitles from SRT to SBV?",
      "a": [
        [
          "Convert subtitles to SBV when a platform asks for that subtitle file format instead of SubRip. This srt converter rewrites the caption file with SBV-style timestamps while keeping the cue wording and timing from the srt file."
        ]
      ]
    },
    {
      "q": "Which subtitles converter handles the reverse direction?",
      "a": [
        [
          "Among subtitle tools, this subtitles converter and caption converter page writes SBV from SRT. For sbv to srt, use AENural's SBV to SRT converter instead."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can turn SRT cues into the SBV layout used by YouTube; keep the original file until the downloaded result has been checked with your video."]]},
    {"q": "Is this a video to script converter?", "a": [["Not by itself: this page works on a subtitle file that already exists. If you need a video to script converter workflow, first generate the transcript in the AI Caption Generator Studio, export the SRT, and then bring that file here for this step. That keeps the spoken words, timings and cue order intact."]]},
  ]
};
