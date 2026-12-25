// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "A subtitle sync fixer is for captions that begin close to the dialogue but become increasingly early or late as a video plays. AENural's online tool accepts SRT and VTT files and uses two reference times to correct gradual timing drift without rewriting subtitle wording."
    ],
    [
      {
        "a": "Jump to the step-by-step workflow",
        "href": "#how-to-use-the-subtitle-sync-fixer"
      },
      " to upload a subtitle file, match an early cue and a later cue to the final video, preview the correction, and download the result."
    ],
    [
      "Use the exact video export you plan to publish. A subtitle track prepared for an earlier cut may have a sudden timing jump or steady drift, so compare a clear spoken line near the beginning, middle and end before editing."
    ],
    [
      "Keep an untouched copy. Note each cue's existing start time separately from the moment its matching speech begins, and choose lines with a clear start after a pause rather than overlapping voices or indistinct sounds."
    ],
      [
      "If the whole track drifts, you can resync subs here before checking individual cues."
    ],
  ],
  "sections": [
    {
      "id": "how-to-use-the-subtitle-sync-fixer",
      "heading": "How to use the Subtitle Sync Fixer",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Subtitle sync fixer works best with two reliable anchors from the same video version as the subtitle file. Use one cue near the beginning and another much later to show how the timing changes across the video."
          ]
        },
        {
          "kind": "p",
          "text": [
            "A subtitle synchronization tool cannot identify the correct spoken words for you. Play the final video, find the matching cues, and enter the times at which those lines should appear."
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Open the file."
              },
              " Choose the SRT or VTT track that belongs with your final video. AENural accepts either format, so conversion is not required before timing correction."
            ],
            [
              {
                "b": "Set an early reference."
              },
              " Find a clear line near the beginning. Enter its existing subtitle time and the time when the dialogue should appear."
            ],
            [
              {
                "b": "Set a later reference."
              },
              " Choose a clear line much farther into the video. Enter its current subtitle time and its correct video time."
            ],
            [
              {
                "b": "Apply and inspect."
              },
              " Select Fix sync, review the correction preview, then download the corrected file. Test it with the video before replacing your original."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "The two reference times let the tool adjust the timing scale and starting offset between them. This is intended to fix gradual drift, not rewrite dialogue or repair every kind of edit."
          ]
        }
      ]
    },
    {
      "id": "constant-offset-gradual-drift-or-a-cut",
      "heading": "Constant offset, gradual drift or a cut?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Compare captions and speech at the beginning, middle and end before choosing a correction. The pattern shows whether to shift the whole file, stretch its timing, or repair one section."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "What you see"
            ],
            [
              "Likely problem"
            ],
            [
              "Best correction"
            ]
          ],
          "rows": [
            [
              [
                "The gap is about the same at all three checks."
              ],
              [
                "Constant offset"
              ],
              [
                "Move all cue times by one amount with the ",
                {
                  "a": "SRT Timing Adjuster",
                  "href": "https://aenural.com/srt-timing-adjuster"
                },
                "."
              ]
            ],
            [
              [
                "Captions start correctly, then the gap steadily grows or shrinks."
              ],
              [
                "Gradual timing drift"
              ],
              [
                "Use two point sync with early and late references."
              ]
            ],
            [
              [
                "Captions match until a scene change, then suddenly move early or late."
              ],
              [
                "Different video cut"
              ],
              [
                "Correct the affected range in an editor, not the whole timeline."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "A constant offset moves affected start and end times by the same amount. ",
            {
              "a": "Aegisub documents batch shifting",
              "href": "https://aegisub.org/docs/latest/shift_times/"
            },
            ", while Subtitle Edit separates fixed adjustments from point synchronization."
          ]
        },
        {
          "kind": "p",
          "text": [
            "After a removed intro or inserted advert, find the last correct cue and first incorrect one. A global stretch can damage captions already aligned. See AENural's ",
            {
              "a": "subtitle sync guide",
              "href": "https://aenural.com/blog/fix-subtitles-out-of-sync"
            },
            " for diagnosis."
          ]
        }
      ]
    },
    {
      "id": "why-subtitles-drift-and-when-two-point-sync-works",
      "heading": "Why subtitles drift and when two point sync works",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "A frame rate mismatch can make captions start correctly but gradually fall behind or move ahead. Subtitles timed for a 23.976 fps version may not stay aligned with a 25 fps video because the timelines progress at different rates. Subtitle Edit documents frame-rate conversion separately from constant adjustment."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Two point sync matches early and late subtitle times to their correct video positions. It calculates a starting offset and timing scale, then applies a straight-line adjustment between the anchors. This corrects steady drift that a constant shift cannot fix."
          ]
        },
        {
          "kind": "p",
          "text": [
            "It cannot restore removed dialogue or reliably repair irregular changes. If a scene was cut or only one section is mistimed, use a local correction or subtitles made for that edit. ",
            {
              "a": "Subtitle Edit Point Sync",
              "href": "https://github.com/SubtitleEdit/subtitleedit/blob/main/docs/features/point-sync.md"
            },
            " explains why extra points help with non-linear drift."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Changing the file format will not fix timing. Converting SRT to VTT changes the file structure, not the underlying timeline, so select the format your player needs and correct the timestamps separately."
          ]
        }
      ]
    },
    {
      "id": "choose-accurate-reference-times-and-preview-the-correction",
      "heading": "Choose accurate reference times and preview the correction",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Good reference lines matter more than calculations. Pick two cues far apart, with spoken moments that are easy to identify."
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              "Choose a line with a distinct first word, preferably after a pause."
            ],
            [
              "Avoid overlapping speakers, lyrics, whispers and repeated phrases."
            ],
            [
              "Use the final exported video, not a proxy or earlier edit."
            ],
            [
              "Enter when the speech begins, not the end of the sentence."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "After correction, inspect a cue around the middle as well as the two anchors. The middle checkpoint tests whether the straight-line correction matches the video between the endpoints. If it does not, recheck the reference lines or use multiple sync points."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Play the opening, middle and ending in your intended player. Review changed times and warnings, and keep the original until playback confirms the words match the finished video."
          ]
        }
      ]
    },
    {
      "id": "srt-and-vtt-support-privacy-and-export-checks",
      "heading": "SRT and VTT support, privacy and export checks",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "AENural accepts SRT and VTT and keeps the selected format on download. SRT commonly uses a comma before milliseconds, while WebVTT uses a period. The ",
            {
              "a": "W3C WebVTT specification",
              "href": "https://www.w3.org/TR/webvtt1/"
            },
            " requires each cue's end time to be later than its start."
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              "Keep the original extension; do not rename SRT as VTT or VTT as SRT."
            ],
            [
              "Check that cue text and line breaks remain intact after export."
            ],
            [
              "Inspect negative timestamps and zero clamping after a large backward correction."
            ],
            [
              "Test the corrected file in the player or platform that will receive it."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "VTT can contain cue settings that basic SRT does not represent. Read AENural's ",
            "SRT vs VTT guide",
            " when choosing a delivery format."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural's privacy page says its free subtitle utilities process subtitle files in the browser and create downloads on your device. Working files remain in memory during the session, and closing or refreshing the page clears them. The tool form asks for a subtitle file and reference times; use your video player to measure the correct moments."
          ]
        }
      ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Is the Subtitle Sync Fixer free?",
      "a": [
        [
          "Yes. AENural lists the tool as free with no signup. It supports SRT and VTT and provides a preview before saving."
        ]
      ]
    },
    {
      "q": "Can I use it for both SRT and VTT?",
      "a": [
        [
          "Yes. Upload your file, enter the two reference times, and download the corrected version in its original format."
        ]
      ]
    },
    {
      "q": "What if every subtitle is early or late by the same amount?",
      "a": [
        [
          "That is a constant offset, not gradual drift. Use a fixed timing adjustment rather than stretching the entire timeline."
        ]
      ]
    },
    {
      "q": "Can two point sync repair subtitles after a scene cut?",
      "a": [
        [
          "Not reliably when timing changes suddenly at the cut. A different video version may need a section edit or fresh subtitles rather than a global two-point stretch."
        ]
      ]
    },
    {
      "q": "Do I need to upload the video too?",
      "a": [
        [
          "The tool page asks for a subtitle file and reference times, not a video upload. Keep the final video open in a player to identify the correct moments."
        ]
      ]
    },
    {
      "q": "Is a subtitle shift enough, or do I need two-point sync?",
      "a": [
        [
          "A single subtitle shift moves every cue by one fixed amount, which suits a track that is early or late by the same gap throughout. If you need to adjust srt file timing because the gap grows over time, two-point sync here stretches or compresses the track between two reference lines instead. An SRT time shift alone cannot repair that kind of drift."
        ]
      ]
    },
    {
      "q": "Which subtitle tools should I try first for out-of-sync captions?",
      "a": [
        [
          "Among subtitle tools, start by checking whether the offset is constant or growing. Use this fixer for drift in an srt file or vtt file, and keep the original caption file untouched until you have previewed the corrected timings against the final video."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can correct gradual timing drift with two reference times; keep the original file until the downloaded result has been checked with your video."]]},
  ]
};
