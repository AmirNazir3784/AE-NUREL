// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "An ASS or SSA script can contain dialogue, named styles, screen positioning, karaoke timing and animated effects. Use the ASS to SRT converter to turn its dialogue into a simpler subtitle file when a player, editor or upload form does not accept the original format."
    ],
    [
      "Select an ",
      {
        "code": ".ass"
      },
      " or ",
      {
        "code": ".ssa"
      },
      " file in the converter above. AENural accepts files up to 10 MB and 10,000 cues, starts conversion when the file is added, and requires no signup. Your original file stays unchanged. For instructions, jump to the ",
      {
        "a": "conversion steps",
        "href": "#convert-ass-ssa-file"
      },
      "."
    ],
      [
      "Use it to convert ASS to SRT when a player or editor needs the simpler SRT format."
    ],
  ],
  "sections": [
    {
      "id": "convert-ass-ssa-file",
      "heading": "How to convert an ASS or SSA file",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Use the online tool with an existing subtitle file. It does not transcribe audio or video, and renaming a file does not convert its contents. It accepts files up to 10 MB and 10,000 cues, and conversion begins as soon as you add the file."
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              "Choose ",
              {
                "b": "Choose ASS / SSA file"
              },
              ", or drag an ",
              {
                "code": ".ass"
              },
              " or ",
              {
                "code": ".ssa"
              },
              " file into the upload area."
            ],
            [
              "Wait for the conversion to finish. The page indicates when the SRT result is ready."
            ],
            [
              "Download the resulting ",
              {
                "code": ".srt"
              },
              " file and open it in your target player or subtitle editor."
            ],
            [
              "Check the first and last cues, line breaks, signs and lyrics."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Keep the source until you check the download. The original stays unchanged. Subtitle utilities process files in your browser; files remain in memory during the session and clear when you close or refresh the page. See the ",
            {
              "a": "privacy policy",
              "href": "https://aenural.com/privacy"
            },
            " for details."
          ]
        }
      ]
    },
    {
      "id": "why-convert-ass-ssa",
      "heading": "Why convert ASS and SSA subtitles to SRT?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "ASS to SRT converter output is useful when a device, editor or upload form accepts SubRip but cannot render Advanced SubStation Alpha. SRT uses numbered cues, start and end timestamps, caption text and blank lines. It is widely supported but cannot reproduce ASS visual design."
          ]
        },
        {
          "kind": "p",
          "text": [
            "ASS means Advanced SubStation Alpha. The older SSA subtitle format is SubStation Alpha; both are text-based formats that can store more presentation information than a basic SRT file."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Choose the format for the destination. Keep ASS when the player supports it and the visual design matters. If the destination requests SRT, convert subtitles and inspect the result."
          ]
        }
      ]
    },
    {
      "id": "ass-to-srt-conversion",
      "heading": "ASS to SRT conversion: what stays and what goes",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "An ASS file has sections: ",
            {
              "code": "[Script Info]"
            },
            " for script settings, ",
            {
              "code": "[V4+ Styles]"
            },
            " for visual styles, and ",
            {
              "code": "[Events]"
            },
            " for timed entries such as ",
            {
              "code": "Dialogue:"
            },
            " and ",
            {
              "code": "Comment:"
            },
            ". Its ",
            {
              "code": "Format:"
            },
            " line describes event fields, while override blocks change how text appears."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "ASS / SSA content"
            ],
            [
              "SRT result"
            ]
          ],
          "rows": [
            [
              [
                "Dialogue words and their start and end times"
              ],
              [
                "Kept as timed subtitle cues"
              ]
            ],
            [
              [
                {
                  "code": "\\N"
                },
                " hard line break"
              ],
              [
                "Converted to a normal line break"
              ]
            ],
            [
              [
                {
                  "code": "\\h"
                },
                " hard space"
              ],
              [
                "Converted to a normal space"
              ]
            ],
            [
              [
                "Fonts, colours, borders, shadows and named styles"
              ],
              [
                "Removed"
              ]
            ],
            [
              [
                "Positioning, movement, fades and other override tags"
              ],
              [
                "Removed"
              ]
            ],
            [
              [
                "Karaoke timing and animated effects"
              ],
              [
                "Removed; the words remain as plain text where they are dialogue"
              ]
            ],
            [
              [
                "Drawing commands, Comment rows and empty lines"
              ],
              [
                "Left out of the SRT output"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "SRT does not carry the full ASS styling model. A line placed at the top with ",
            {
              "code": "\\an8"
            },
            " may become an ordinary subtitle line, and font or colour instructions will not follow it. Drawing-only content, Comment rows and empty lines are also omitted, so the SRT can contain fewer cues than the source has rows."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Review Dialogue rows used for translated signs, lyrics or on-screen notes. Their words may remain as plain timed text because the original styles are not retained."
          ]
        }
      ]
    },
    {
      "id": "ass-srt-timing",
      "heading": "ASS and SRT timing: why the timestamps look different",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "ASS timestamps use hundredths of a second, while a typical SRT timestamp uses a comma before milliseconds. For example, ",
            {
              "code": "0:00:01.23"
            },
            " represents the same point in time as ",
            {
              "code": "00:00:01,230"
            },
            ". The digits and punctuation change because the two subtitle format conventions are different, not because the caption has been shifted by a second."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural keeps dialogue timing. This is not a frame-rate conversion or synchronization repair; if the source is already early or late, correct its timing separately. In the example above, the fractional part 23 becomes 230, so the represented time is not shifted."
          ]
        }
      ]
    },
    {
      "id": "when-to-keep-ass",
      "heading": "When to keep the ASS file instead",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Keep the ASS master when appearance matters. Fansubs, karaoke and typeset signs can rely on positioning, fonts, colours, outlines, movement and timed effects that SRT cannot represent. Convert a copy for compatibility, not the only styled source."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Converting SRT back to ASS cannot restore discarded fonts, placement, animation or karaoke instructions. A reverse conversion creates a new file with a default style, so it is not a recovery of the original project."
          ]
        }
      ]
    },
    {
      "id": "troubleshooting-subtitle-cues",
      "heading": "Troubleshooting missing or invalid subtitle cues",
      "blocks": [
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "The file will not open:"
              },
              " confirm that it is an actual ",
              {
                "code": ".ass"
              },
              " or ",
              {
                "code": ".ssa"
              },
              " subtitle file and is within the 10 MB and 10,000-cue limits. Renaming another file with an ",
              {
                "code": ".ass"
              },
              " extension does not convert its contents into this format."
            ],
            [
              {
                "b": "The SRT has fewer cues:"
              },
              " check whether the source includes ",
              {
                "code": "Comment:"
              },
              " rows, empty events or drawing commands. A lower cue count can be expected when these are omitted; it does not always mean parsing failed."
            ],
            [
              {
                "b": "A sign or lyric is now shown like dialogue:"
              },
              " check the original style names and event rows. If the sign or song was stored as a Dialogue event, its words may remain but its separate styling and placement will not."
            ],
            [
              {
                "b": "The text or timing needs a correction:"
              },
              " compare the downloaded SRT with the source, then make the change in an ",
              {
                "a": "SRT subtitle editor",
                "href": "https://aenural.com/srt-editor-online"
              },
              ". Do not assume that a visual style loss means the dialogue text was also removed."
            ]
          ]
        }
      ]
    }
  ],
  "faqId": "faq",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Which files are supported?",
      "a": [
        [
          "The ASS to SRT converter accepts ",
          {
            "code": ".ass"
          },
          " and ",
          {
            "code": ".ssa"
          },
          " files up to 10 MB and 10,000 cues. It is free to use and requires no signup. SSA is the older SubStation Alpha format."
        ]
      ]
    },
    {
      "q": "Are fonts, colours and positioning preserved?",
      "a": [
        [
          "No. Override tags and drawings are removed. Dialogue words and timing remain, but fonts, colours, borders, shadows, positioning, fades and karaoke timing are not recreated."
        ]
      ]
    },
    {
      "q": "Why are comments and some lines missing?",
      "a": [
        [
          "Only dialogue becomes cues. Comment rows, empty lines and drawing-only events are omitted because they are not spoken subtitle text."
        ]
      ]
    },
    {
      "q": "Does conversion change the subtitle timing?",
      "a": [
        [
          "The notation changes from ASS hundredths to SRT milliseconds, but the represented time is retained. Conversion does not fix an existing delay or sync drift."
        ]
      ]
    },
    {
      "q": "Are my subtitle files uploaded?",
      "a": [
        [
          "AENural says its free subtitle utilities process files in your browser. Downloads are created on your device, and files remain in memory until you close or refresh the page. These are the published privacy details; format limitations still apply because ASS styling is not carried into SRT."
        ]
      ]
    },
    {
      "q": "Does it create captions from audio or video?",
      "a": [
        [
          "No. It converts existing ASS and SSA subtitle files; it does not transcribe or translate speech."
        ]
      ]
    },
    {
      "q": "Can I recover the original ASS styling from SRT?",
      "a": [
        [
          "No. Reverse conversion creates a new ASS file with a default style; original fonts, positions and effects cannot be reconstructed from SRT."
        ]
      ]
    },
    {
      "q": "Can I convert .ass to .srt for a player without ASS support?",
      "a": [
        [
          "Yes. Many players and editors accept SRT but not styled ASS, so converting .ass to srt here gives you a widely supported caption file. The convert .ass to .srt result keeps the dialogue and timings while dropping fonts, colours, and positioning that the srt file format cannot store."
        ]
      ]
    },
    {
      "q": "Which subtitles converter do I need for styled subtitles?",
      "a": [
        [
          "Among subtitle tools, choose this subtitles converter when your source uses ASS or SSA styling and your destination needs plain SRT. As a caption converter it changes the subtitle file format only; for the reverse direction, srt to ass, use AENural's SRT to ASS page instead."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can turn styled ASS or SSA cues into a plain SRT track; keep the original file until the downloaded result has been checked with your video."]]},
    {"q": "Is this a video to script converter?", "a": [["Not by itself: this page works on a subtitle file that already exists. If you need a video to script converter workflow, first generate the transcript in the AI Caption Generator Studio, export the SRT, and then bring that file here for this step. That keeps the spoken words, timings and cue order intact."]]},
  ]
};
