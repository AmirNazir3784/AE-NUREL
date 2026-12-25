// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "A long subtitle track is easier to review, share, or pair with separate clips when it is divided into smaller files. AENural's SRT splitter separates one ",
      {
        "code": ".srt"
      },
      " file by a chosen number of parts, subtitle count, or time interval, and lets you keep the original timestamps or reset them for the new parts."
    ],
    [
      "To split a file online, select the SRT file, choose the method that matches your edit, set the timestamp behavior, and download the results. ",
      {
        "a": "Follow these steps",
        "href": "#split-srt-file"
      },
      " to prepare the files for their matching video clips."
    ]
  ],
  "sections": [
    {
      "id": "split-srt-file",
      "heading": "How to use the SRT splitter",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Keep a master copy."
              },
              " Save the original. The tool accepts one ",
              {
                "code": ".srt"
              },
              " file at a time, up to 10 MB."
            ],
            [
              {
                "b": "Select the source file."
              },
              " Choose the subtitle file and confirm its extension is ",
              {
                "code": ".srt"
              },
              ", not ",
              {
                "code": ".vtt"
              },
              " or ",
              {
                "code": ".srt.txt"
              },
              "."
            ],
            [
              {
                "b": "Choose a split method."
              },
              " Select parts, subtitles per file, or a time interval."
            ],
            [
              {
                "b": "Set timestamps and download."
              },
              " Keep original times for one continuous video or reset them for separate clips starting at zero. Download a ZIP or save parts individually, then test playback."
            ]
          ]
        }
      ]
    },
    {
      "id": "split-methods",
      "heading": "Choose the right way to split an SRT file",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The three methods organize subtitle cues differently. Choose by time for repeating intervals, by subtitle count for predictable cue totals, or by number of parts to split the source into parts with a fixed output count."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Split method"
            ],
            [
              "Choose it when"
            ],
            [
              "How the parts are grouped"
            ]
          ],
          "rows": [
            [
              [
                "Number of parts"
              ],
              [
                "You need a fixed number of output files."
              ],
              [
                "Cues are balanced across groups. Five cues split into two parts become groups of three and two; durations may differ."
              ]
            ],
            [
              [
                "Subtitles per file"
              ],
              [
                "You need a target cue count in each output."
              ],
              [
                "Each file receives the selected number of entries. The final file can contain fewer."
              ]
            ],
            [
              [
                "Time interval"
              ],
              [
                "You want sections such as one file every minute or every five minutes."
              ],
              [
                "Cues are grouped by their start times within repeating intervals. Empty intervals do not create blank files."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "SRT splitter settings divide subtitle data, not the video itself. If you cut the video at 10 minutes but split by subtitle count, the second subtitle file may not begin at the video cut. Use a matching interval when the video is divided at regular time boundaries. The page describes repeating intervals, not a free-form list of custom cut timestamps, so irregular edits may need a separate timing adjustment."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural's guide sets a maximum of 100 non-empty parts per run; asking for more parts than the source has cues cannot create extra files."
          ]
        }
      ]
    },
    {
      "id": "timestamp-options",
      "heading": "Keep original timestamps or reset each part?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Choose the timestamp option according to the video paired with each output. A correct split can still look out of sync on the wrong timeline."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Setting"
            ],
            [
              "Best for"
            ],
            [
              "Result"
            ]
          ],
          "rows": [
            [
              [
                "Keep original times"
              ],
              [
                "Parts used with the same continuous video."
              ],
              [
                "Every cue retains its position on the full recording timeline."
              ]
            ],
            [
              [
                "Reset times for each part"
              ],
              [
                "Separate video clips that each start at 00:00:00."
              ],
              [
                "Each output is re-based to the relevant start point for its split method."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "The reset point differs by method. With a one-minute time interval, a cue that originally begins at 65 seconds becomes 5 seconds into that interval. With a count-based group, the reset starts from the first cue in that group, so the same cue could begin at zero."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Use the clip's in-point to choose whether to keep or reset the times. Keep original timestamps for the full-length source; reset Part 2 when its separate export starts at zero. For a consistent offset after splitting, use the ",
            {
              "a": "SRT timing adjuster",
              "href": "https://aenural.com/srt-timing-adjuster"
            },
            "."
          ]
        }
      ]
    },
    {
      "id": "cue-boundary",
      "heading": "What happens at a subtitle cue boundary?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "An SRT cue is a complete block with a sequence number, start and end timestamps, caption text, and a blank line before the next block. The ",
            {
              "a": "Library of Congress SRT description",
              "href": "https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml"
            },
            " and the ",
            {
              "a": "UK National Archives format record",
              "href": "https://pronom.nationalarchives.gov.uk/fmt/1218"
            },
            " document this structure."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural keeps each complete cue in the part where it starts. It does not cut the text in half or duplicate the cue into both files. For example, a caption running from 00:00:59,000 to 00:01:02,000 stays in the earlier part when the cue boundary is 00:01:00,000."
          ]
        },
        {
          "kind": "p",
          "text": [
            "This preserves the original subtitle entry, but it can extend beyond the video cut. Review the cue nearest each boundary against the edited footage. If a sentence must be divided between clips, adjust its text and timing separately instead of expecting the splitter to infer which words belong in each clip."
          ]
        }
      ]
    },
    {
      "id": "download-check",
      "heading": "Download split parts and check playback",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "You can download split parts as ZIP or save each SRT output separately. The AENural guide states that cue numbering starts again at 1 in each part, giving every file its own sequence instead of continuing the counter from the source."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Open each downloaded file as plain text. Check that its first and last captions belong to the intended clip, timestamps still use the SRT comma before milliseconds, and cue numbers run in order. The National Archives gives the conventional SRT timecode as ",
            {
              "code": "hours:minutes:seconds,milliseconds"
            },
            ", for example ",
            {
              "code": "00:00:00,000"
            },
            "."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Load each file with its matching video and check one caption near the beginning, middle, and end. Pay special attention to the first caption after a reset and the last caption before a cut. Keep the original SRT until every part has been checked."
          ]
        }
      ]
    },
    {
      "id": "source-file",
      "heading": "Check the source file and fix common problems",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The tool accepts ",
            {
              "code": ".srt"
            },
            " only, not WebVTT or ASS. WebVTT uses periods before milliseconds and supports cue settings, so convert it to SRT and check formatting rather than renaming the extension."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The 10 MB file size limit appears beside the upload control. For a larger file, export a shorter section first. If a file will not open, check a copy for sequential cue numbers, valid start and end times, and blank separators between blocks. The page lists no encoding or line-ending control, so repair garbled characters in the source copy before splitting."
          ]
        },
        {
          "kind": "p",
          "text": [
            "If fewer files appear than expected, check how many cues fall inside each interval. Empty intervals are skipped, so shorten the interval or use a cue-count method when you need more populated files."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The site's ",
            {
              "a": "privacy policy",
              "href": "https://aenural.com/privacy"
            },
            " says free subtitle utilities process files in your browser. Subtitle files and editor changes stay in session memory and clear when you close or refresh the page."
          ]
        }
      ]
    }
  ],
  "faqId": "faq",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Is the AENural SRT splitter free?",
      "a": [
        [
          "Yes. The page lists it as free and says no signup is needed."
        ]
      ]
    },
    {
      "q": "Does splitting also cut the video?",
      "a": [
        [
          "No. The tool divides the subtitle file only. Cut the video separately at the intended boundary, then check the first and last captions in each matching part."
        ]
      ]
    },
    {
      "q": "Will the output work in every media player?",
      "a": [
        [
          "Each result is a normal SRT file, but players vary. Test it in your delivery app, especially after resetting timestamps."
        ]
      ]
    },
    {
      "q": "Can I combine the parts again?",
      "a": [
        [
          "Yes. Use the ",
          {
            "a": "SRT Merger",
            "href": "https://aenural.com/srt-merger"
          },
          " to combine files in order, then review the timing shown at each join before downloading."
        ]
      ]
    },
    {
      "q": "Can I split multiple files at once?",
      "a": [
        [
          "No. The page accepts one SRT file per run, so repeat the steps for the next file."
        ]
      ]
    },
    {
      "q": "When is splitting the right choice among subtitle tools?",
      "a": [
        [
          "Among subtitle tools, a splitter suits a long caption file that must match several shorter clips. Split the srt file at the same boundaries as the video parts, then check the first cue of each piece against its clip before publishing."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can split one subtitle track into smaller parts; keep the original file until the downloaded result has been checked with your video."]]},
  ]
};
