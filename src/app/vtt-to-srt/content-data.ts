// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "Use the VTT to SRT converter to turn a WebVTT file into a numbered SubRip subtitle file without retyping captions. AENural accepts files up to 10 MB and 10,000 cues, and converts them as soon as you add the file."
    ],
    [
      "Open the ",
      {
        "a": "VTT to SRT conversion steps",
        "href": "#how-to-convert-vtt-to-srt"
      },
      " to convert a file online free and download the SRT result."
    ],
      [
      "Use this VTT to SRT converter when you need to convert VTT to SRT for an editor or player; the same steps show how to convert VTT to SRT and convert WebVTT to SRT without changing cue order."
    ],
  ],
  "sections": [
    {
      "id": "how-to-convert-vtt-to-srt",
      "heading": "How to use the VTT to SRT converter",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Choose your VTT file."
              },
              " Select or drag in a ",
              {
                "code": ".vtt"
              },
              " file. The limit is 10 MB and 10,000 cues."
            ],
            [
              {
                "b": "Let conversion finish."
              },
              " It starts on upload, keeps words and cue times, and removes WebVTT-only settings, notes and regions."
            ],
            [
              {
                "b": "Review the output."
              },
              " Check a few captions, names, punctuation and timestamps against the source."
            ],
            [
              {
                "b": "Download the SRT file."
              },
              " Save the result and keep the original VTT unchanged as a backup."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural's free subtitle utilities process files in your browser; downloads are created on your device. Session files remain in memory until you close or refresh the page. Keep a short sample among your test files. Use a subtitle editor to view every line over the video or change its timing."
          ]
        }
      ]
    },
    {
      "id": "vtt-vs-srt-differences",
      "heading": "VTT vs SRT: what changes?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "VTT means Web Video Text Tracks, used for timed text in web video. A VTT file often comes from a browser player, online course or meeting recording. SRT means SubRip, a plain-text format requested by many editors and upload forms."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Feature"
            ],
            [
              "WebVTT (.vtt)"
            ],
            [
              "SubRip (.srt)"
            ]
          ],
          "rows": [
            [
              [
                "File opening"
              ],
              [
                "Starts with ",
                {
                  "code": "WEBVTT"
                }
              ],
              [
                "Starts with cue number ",
                {
                  "code": "1"
                }
              ]
            ],
            [
              [
                "Timestamp"
              ],
              [
                {
                  "code": "00:01:02.345"
                }
              ],
              [
                {
                  "code": "00:01:02,345"
                }
              ]
            ],
            [
              [
                "Hours"
              ],
              [
                "May be omitted for short clips"
              ],
              [
                "Written as hours, minutes and seconds"
              ]
            ],
            [
              [
                "Cue identifiers"
              ],
              [
                "Optional names or IDs"
              ],
              [
                "Sequential numeric cue numbers"
              ]
            ],
            [
              [
                "Extra display data"
              ],
              [
                "Position, alignment, regions and styles"
              ],
              [
                "No standard equivalent for most WebVTT settings"
              ]
            ],
            [
              [
                "Web video"
              ],
              [
                "Used by the HTML track element"
              ],
              [
                "Not the native WebVTT track format"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "A correct conversion keeps the words and time value, but rewrites the structure and adds SRT cue numbers. For example, ",
            {
              "code": "01:02.500"
            },
            " becomes ",
            {
              "code": "00:01:02,500"
            },
            "; both represent one minute and 2.5 seconds. See the ",
            "SRT vs VTT guide",
            " for more examples."
          ]
        }
      ]
    },
    {
      "id": "what-conversion-keeps-and-removes",
      "heading": "What the conversion keeps and removes",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "VTT to SRT converter output keeps cue text and timing values, plus basic bold, italic and underline tags. It removes WebVTT settings, notes and regions that have no direct SRT equivalent."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "WebVTT content"
            ],
            [
              "What happens in SRT"
            ]
          ],
          "rows": [
            [
              [
                "Caption words and line breaks"
              ],
              [
                "Kept"
              ]
            ],
            [
              [
                "Start and end times"
              ],
              [
                "Kept, with SRT timestamp punctuation"
              ]
            ],
            [
              [
                "Bold, italic and underline"
              ],
              [
                "Kept as basic tags"
              ]
            ],
            [
              [
                "Cue position and alignment"
              ],
              [
                "Removed"
              ]
            ],
            [
              [
                "NOTE, STYLE and REGION blocks"
              ],
              [
                "Removed"
              ]
            ],
            [
              [
                "Cue IDs and voice/class tags"
              ],
              [
                "Not retained as WebVTT metadata"
              ]
            ],
            [
              [
                "Inline word timestamps and ruby markup"
              ],
              [
                "Removed"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Top positioning, speaker metadata and karaoke-style word highlighting may be lost. Keep the WebVTT master if those details matter. A name typed into caption text differs from a name stored only in a voice tag."
          ]
        }
      ]
    },
    {
      "id": "why-convert-webvtt-to-srt",
      "heading": "Why convert a WebVTT file to SRT?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Use SRT when an editor or delivery brief requests a ",
            {
              "code": ".srt"
            },
            " file. Adobe documents importing an SRT into Premiere as a caption track, making this output useful for Premiere Pro projects. Follow the ",
            "Premiere Pro import guide",
            "."
          ]
        },
        {
          "kind": "p",
          "text": [
            "YouTube accepts basic SubRip captions in plain UTF-8 and does not recognize SRT styling markup. Review the imported text and playback before publishing."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Keep VTT for a native HTML video track, which uses WebVTT. Converting is unnecessary when the destination already accepts VTT."
          ]
        }
      ]
    },
    {
      "id": "common-vtt-to-srt-problems",
      "heading": "Common problems after conversion",
      "blocks": [
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "The file is rejected."
              },
              " Check that it is timed WebVTT, not a transcript renamed ",
              {
                "code": ".vtt"
              },
              ". Look for the ",
              {
                "code": "WEBVTT"
              },
              " header and ",
              {
                "code": "-->"
              },
              " timing lines."
            ],
            [
              {
                "b": "Accented letters look wrong."
              },
              " Check encoding. YouTube requires plain UTF-8 for basic SRT uploads."
            ],
            [
              {
                "b": "Captions appear out of sync."
              },
              " Conversion does not retime cues; it carries their start and end values over unchanged."
            ],
            [
              {
                "b": "Speaker labels or positioning disappear."
              },
              " Voice metadata, position, alignment and region data have no standard SRT equivalent."
            ],
            [
              {
                "b": "Repeated captions remain."
              },
              " Auto-generated rolling captions can repeat words across cues. Conversion does not merge or rewrite them."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "If validation fails, correct the source VTT rather than changing only its extension. Keep the original until the SRT opens in the destination app. For YouTube, use the timed-file upload path and check the first, middle and last cues with the ",
            "YouTube caption upload guide",
            "."
          ]
        }
      ]
    },
    {
      "id": "other-vtt-to-srt-methods",
      "heading": "Other ways to convert VTT to SRT",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "For local conversion, use FFmpeg:"
          ]
        },
        {
          "kind": "code",
          "text": "ffmpeg -i captions.vtt captions.srt"
        },
        {
          "kind": "p",
          "text": [
            "After installation, this command can run offline on local files."
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "Method 2: Python script",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "A Python script can automate cue parsing and numbering for repeated jobs."
                  ]
                }
              ]
            },
            {
              "title": "Method 3: Export SRT directly from the source app",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Choose direct SRT export when the original editor or transcription platform offers it."
                  ]
                }
              ]
            },
            {
              "title": "The sed one-liners to avoid",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Avoid ",
                    {
                      "code": "sed 's/\\\\./,/g'"
                    },
                    ": it changes sentence punctuation as well as timestamp separators."
                  ]
                }
              ]
            },
            {
              "title": "Which method should you use?",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Use AENural for a quick online subtitle converter, FFmpeg for local jobs, or direct export when available."
                  ]
                }
              ]
            },
            {
              "title": "Related tools and limitations worth knowing",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "AENural also offers SRT to VTT and VTT to TXT tools. This converter does not translate text or repair synchronization."
                  ]
                }
              ]
            },
            {
              "title": "Summary for delivery",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Keep the original VTT, download the SRT and compare a few test files in the destination app."
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  "faqId": "vtt-to-srt-faq",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Does converting VTT to SRT change subtitle timing?",
      "a": [
        [
          "No. A correct format conversion preserves each cue's start and end values. The visible timestamp change is from a period before milliseconds in WebVTT to a comma in SRT."
        ]
      ]
    },
    {
      "q": "Are speaker names preserved?",
      "a": [
        [
          "A name typed into the caption text remains text. A name stored as WebVTT voice metadata may be removed with its tag, so inspect speaker labels in the downloaded file."
        ]
      ]
    },
    {
      "q": "Can I use the converted file for YouTube or Premiere Pro?",
      "a": [
        [
          "Yes, when the upload or editing workflow requests SRT. YouTube supports basic UTF-8 SRT, and Adobe documents importing SRT into Premiere as a caption track. Review the captions after import because a valid file can still belong to an older video edit."
        ]
      ]
    },
    {
      "q": "Is the online subtitle converter free, and are files uploaded?",
      "a": [
        [
          "AENural's VTT to SRT tool is free and does not require signup. Its privacy policy says free subtitle utilities process files in the browser, with session files held in memory until the page is closed or refreshed."
        ]
      ]
    },
    {
      "q": "Can I convert .vtt to srt for an editor that rejects WebVTT?",
      "a": [
        [
          "Yes. When an editor or player will not accept a vtt file, convert .vtt to srt here and use the resulting srt file instead. The caption file keeps its cue text and timings, rewritten in the subtitle file format those tools expect."
        ]
      ]
    },
    {
      "q": "Why use a subtitles converter for this change?",
      "a": [
        [
          "A subtitles converter rewrites the file structure for you instead of asking you to retype cues by hand. Among subtitle tools, this caption converter is the right one when you need to convert subtitles from WebVTT to SubRip for wider player support."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can convert WebVTT cues into the numbered SubRip layout; keep the original file until the downloaded result has been checked with your video."]]},
    {"q": "Is this a video to script converter?", "a": [["Not by itself: this page works on a subtitle file that already exists. If you need a video to script converter workflow, first generate the transcript in the AI Caption Generator Studio, export the SRT, and then bring that file here for this step. That keeps the spoken words, timings and cue order intact."]]},
  ]
};
