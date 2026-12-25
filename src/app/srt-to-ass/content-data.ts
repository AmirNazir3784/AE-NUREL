// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "An SRT to ASS converter turns a plain SubRip subtitle track into an Advanced SubStation Alpha file with a reusable visual style. AENural adds a clean default style so the converted captions can be opened in an ASS-compatible player or edited further."
    ],
    [
      "Use the ",
      {
        "a": "SRT to ASS converter",
        "href": "https://aenural.com/srt-to-ass"
      },
      " above: choose your ",
      {
        "code": ".srt"
      },
      " file, then download the ASS result. It accepts files up to 10 MB and 10,000 cues, requires no signup, and leaves the original unchanged."
    ]
  ],
  "sections": [
    {
      "id": "how-the-srt-to-ass-converter-works",
      "heading": "How the SRT to ASS converter prepares your file",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SubRip (SRT) stores numbered cues, timestamps, and dialogue text. Advanced SubStation Alpha (ASS) adds a script header, reusable styles, and timed events that tell a compatible renderer how to display each line. Conversion builds a new ASS document; changing the extension alone is not enough."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The ASS subtitle format supports fonts, colours, outlines, shadows, positioning, and timed effects. This subtitle styling suits anime signs, karaoke, lyric videos, speaker labels, or captions that must avoid lower-third graphics. AENural supplies a default style, not custom design controls."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Keep SRT when an upload form asks for it. Use ASS when your player or editor supports its styling. Native HTML video tracks use WebVTT, not ASS; the ",
            {
              "a": "HTML track reference",
              "href": "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/track"
            },
            " explains the browser format."
          ]
        }
      ]
    },
    {
      "id": "convert-srt-to-ass-online",
      "heading": "Convert SRT to ASS online in three steps",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Choose the source file."
              },
              " Select your ",
              {
                "code": ".srt"
              },
              " file or drop it into the converter. It must be within the 10 MB and 10,000-cue limits."
            ],
            [
              {
                "b": "Let the converter create the ASS file."
              },
              " AENural applies one fixed default style. There are no font, colour, size, or position controls before conversion, and no account is required."
            ],
            [
              {
                "b": "Download and inspect."
              },
              " Save the ",
              {
                "code": ".ass"
              },
              " file, open it in your intended player or editor, and compare the cue count, first and last timestamps, and several dialogue lines with the source."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "For larger files, split the source first. The ",
            {
              "a": "SRT Splitter",
              "href": "https://aenural.com/srt-splitter"
            },
            " can split a file by parts, cue count, or time without cutting a subtitle in half."
          ]
        }
      ]
    },
    {
      "id": "srt-vs-ass",
      "heading": "SRT vs ASS: which subtitle format should you use?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Both formats store timed text, but they describe appearance differently. SRT is a simple interchange format, while ASS stores more style and positioning instructions."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Feature"
            ],
            [
              "SRT (SubRip)"
            ],
            [
              "ASS (Advanced SubStation Alpha)"
            ]
          ],
          "rows": [
            [
              [
                "Extension"
              ],
              [
                {
                  "code": ".srt"
                }
              ],
              [
                {
                  "code": ".ass"
                }
              ]
            ],
            [
              [
                "Structure"
              ],
              [
                "Numbered cue blocks"
              ],
              [
                "Script Info, V4+ Styles, Events"
              ]
            ],
            [
              [
                "Time format"
              ],
              [
                "Milliseconds, ",
                {
                  "code": "00:00:01,234"
                }
              ],
              [
                "Centiseconds, ",
                {
                  "code": "0:00:01.23"
                }
              ]
            ],
            [
              [
                "Appearance"
              ],
              [
                "Basic markup may work, depending on the reader"
              ],
              [
                "Styles, colours, outlines, shadows, alignment"
              ]
            ],
            [
              [
                "Positioning"
              ],
              [
                "Usually controlled by the player"
              ],
              [
                "Alignment and screen coordinates"
              ]
            ],
            [
              [
                "Best for"
              ],
              [
                "Uploads and straightforward dialogue"
              ],
              [
                "Styled subtitles, signs, karaoke, typesetting"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "A standard SRT cue contains a sequence number, start and end times, subtitle text, and a blank separator. The Library of Congress notes that support for basic SRT markup depends on the application reading it. ASS offers more control, but it is not automatically the better delivery format: use the one accepted by the receiving platform."
          ]
        }
      ]
    },
    {
      "id": "ass-file-structure",
      "heading": "What the converted ASS file contains",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "ASS has three main sections. ",
            {
              "code": "[Script Info]"
            },
            " stores script settings and coordinate resolution; ",
            {
              "code": "[V4+ Styles]"
            },
            " defines reusable appearance rules; ",
            {
              "code": "[Events]"
            },
            " contains the timed dialogue lines that use those styles."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural's default style is Arial, size 48, white text, a black outline, and bottom-centre alignment. The script uses a 1920 × 1080 coordinate space. That value describes the subtitle canvas, not the actual resolution of your source video."
          ]
        },
        {
          "kind": "p",
          "text": [
            "If you change the script resolution in an editor, resample or review the positioning rather than changing header numbers alone. ",
            {
              "code": "PlayResX"
            },
            " and ",
            {
              "code": "PlayResY"
            },
            " provide the reference for style positions and margins."
          ]
        }
      ]
    },
    {
      "id": "subtitle-timing-formatting-line-breaks",
      "heading": "Subtitle timing, formatting, and line breaks",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SRT timestamps use milliseconds and a comma; ASS uses hundredths of a second and a period. For example, ",
            {
              "code": "00:00:01,234"
            },
            " becomes ",
            {
              "code": "0:00:01.23"
            },
            ", a difference of up to 5 milliseconds."
          ]
        },
        {
          "kind": "p",
          "text": [
            "SRT to ASS converter output uses centisecond timing, so inspect very short cues. If a cue's start and end boundaries round to the same hundredth, it may no longer have a positive duration. Read any warning and adjust the source timing before accepting the file."
          ]
        },
        {
          "kind": "p",
          "text": [
            "ASS uses ",
            {
              "code": "\\N"
            },
            " for a hard line break that forces text onto a new line. An SRT newline and an ASS hard-break command are not interchangeable in every editor, so check subtitle line breaks in the downloaded file and final player. Our ",
            {
              "a": "subtitle line-break guide",
              "href": "https://aenural.com/blog/subtitle-line-breaks-readable-captions"
            },
            " explains how to review them."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Some SRT files contain basic italic, bold, underline, or colour markup, but support varies by application. AENural applies its fixed default style rather than carrying the source's original appearance into the new file. Keep a copy of the original if its formatting matters."
          ]
        }
      ]
    },
    {
      "id": "customize-ass-style-aegisub",
      "heading": "Customize the default style in Aegisub",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Open the downloaded file in Aegisub and choose ",
            {
              "b": "Subtitles → Styles Manager"
            },
            ". Select ",
            {
              "code": "Default"
            },
            " to edit its font, size, colour, outline, shadow, margins, or alignment. Create separate styles for speakers or signs when needed."
          ]
        },
        {
          "kind": "p",
          "text": [
            "A style names a font family but does not guarantee every viewer has it installed. If the typeface is missing, the renderer may substitute another one. Test the file in the target player."
          ]
        },
        {
          "kind": "p",
          "text": [
            "ASS-compatible players such as VLC and mpv can render ASS styling. Browsers do not natively use ",
            {
              "code": ".ass"
            },
            " as a text track, so choose VTT for HTML video. FFmpeg can render ASS captions onto video with its ",
            {
              "code": "subtitles"
            },
            " filter, creating visible pixels instead of a selectable track."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For command-line conversion, FFmpeg supports SubRip and SSA/ASS. A basic command is ",
            {
              "code": "ffmpeg -i input.srt output.ass"
            },
            "; inspect the output before delivery."
          ]
        }
      ]
    },
    {
      "id": "troubleshoot-srt-to-ass",
      "heading": "Troubleshoot common conversion problems",
      "blocks": [
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "The file is rejected:"
              },
              " confirm it is a valid ",
              {
                "code": ".srt"
              },
              " file and within the 10 MB and 10,000-cue limits. Split a larger source into smaller parts."
            ],
            [
              {
                "b": "Special characters and accents look wrong:"
              },
              " SRT has no universal text-encoding standard. Re-save a copy as UTF-8, convert again, and inspect the text."
            ],
            [
              {
                "b": "The font or placement looks different:"
              },
              " check the installed font, script resolution, player support, and any style overrides. Test the file at the intended video dimensions."
            ],
            [
              {
                "b": "The subtitles still drift out of sync:"
              },
              " changing formats does not repair an offset or gradual drift. Correct the source timing first, then convert the repaired SRT file."
            ],
            [
              {
                "b": "The player shows style codes as text:"
              },
              " try an ASS-capable player such as VLC or mpv, and confirm the file contains ASS sections rather than renamed SRT text."
            ]
          ]
        }
      ]
    }
  ],
  "faqId": "srt-to-ass-faq",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Is the AENural converter free?",
      "a": [
        [
          "Yes. Conversion requires no signup and accepts SRT files up to 10 MB and 10,000 cues."
        ]
      ]
    },
    {
      "q": "Can I choose a different font or colour before converting?",
      "a": [
        [
          "No. The converter uses one fixed default style: Arial, white text, a black outline, and bottom-centre placement. Customise it later in Aegisub or another ASS editor."
        ]
      ]
    },
    {
      "q": "Does conversion preserve exact SRT timestamps?",
      "a": [
        [
          "ASS stores hundredths of a second, so millisecond boundaries are rounded to the nearest 10 milliseconds. Review short cues and warnings before using the output."
        ]
      ]
    },
    {
      "q": "Will an ASS file play in a browser?",
      "a": [
        [
          "Not as a native HTML video text track. Use WebVTT for browser video, and use ASS in a player or editor that supports it."
        ]
      ]
    },
    {
      "q": "Does the converter burn subtitles into my video?",
      "a": [
        [
          "No. It creates a separate ",
          {
            "code": ".ass"
          },
          " subtitle file. Use a compatible player to display it as a track, or use a video editor or FFmpeg to render it into a video export."
        ]
      ]
    },
    {
      "q": "Why convert subtitles from SRT to ASS?",
      "a": [
        [
          "Convert subtitles to ASS when you want a styled subtitle file format that an ASS editor can restyle with fonts, colours, and positioning. This srt converter reads the plain srt file and writes an ASS caption file with a default style you can adjust afterwards."
        ]
      ]
    },
    {
      "q": "Which subtitles converter handles the reverse direction?",
      "a": [
        [
          "Among subtitle tools, this subtitles converter and caption converter page handles srt to ass only. For ass to srt, use AENural's ASS to SRT converter so styled cues are flattened back into plain SubRip text."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can turn plain SRT cues into a styled ASS track; keep the original file until the downloaded result has been checked with your video."]]},
    {"q": "Is this a video to script converter?", "a": [["Not by itself: this page works on a subtitle file that already exists. If you need a video to script converter workflow, first generate the transcript in the AI Caption Generator Studio, export the SRT, and then bring that file here for this step. That keeps the spoken words, timings and cue order intact."]]},
  ]
};
