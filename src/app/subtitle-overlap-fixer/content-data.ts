// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "The subtitle overlap fixer finds captions whose display times collide. Upload an SRT or VTT file, review each flagged pair, and repair only accidental overlaps."
    ],
    [
      "Use the ",
      {
        "a": "online tool and upload steps",
        "href": "#how-to-use-the-subtitle-overlap-fixer"
      },
      " to check a subtitle file. AENural accepts SRT and VTT files up to 10 MB and 10,000 subtitles, and lets you review the proposed changes before downloading."
    ]
  ],
  "sections": [
    {
      "id": "what-counts-as-overlapping-subtitles",
      "heading": "What counts as overlapping subtitles?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "A timing overlap occurs when the next subtitle starts before the previous subtitle ends. For example, if cue one runs from 00:00:10.000 to 00:00:12.400 and cue two starts at 00:00:12.100, both cues are scheduled for 300 milliseconds at the same time. An overlap checker flags this collision. Players may stack both lines, hide one, or flash a caption."
          ]
        },
        {
          "kind": "p",
          "text": [
            "A cue ending exactly when the next starts has no positive-duration overlap, though a delivery specification may still require a gap. Text stacking can also be a layout issue rather than a timestamp collision."
          ]
        },
        {
          "kind": "p",
          "text": [
            "SRT and WebVTT store timed text as cues with start and end points. The ",
            {
              "a": "W3C WebVTT specification",
              "href": "https://www.w3.org/TR/webvtt1/"
            },
            " allows different cues to overlap, so an overlapping VTT cue is not automatically malformed. Check the destination player's rules before removing a simultaneous event."
          ]
        }
      ]
    },
    {
      "id": "how-to-use-the-subtitle-overlap-fixer",
      "heading": "How to use the subtitle overlap fixer",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              "Add the subtitle file by choosing ",
              {
                "b": "Choose subtitles to check"
              },
              "."
            ],
            [
              "Select an SRT or VTT file that matches the video version you plan to publish."
            ],
            [
              "Review the detected conflicts one by one, comparing the cue text and original start and end times."
            ],
            [
              "Choose a repair for each accidental collision, or untick an overlap that should remain."
            ],
            [
              "Apply the selected fixes, review the new timing results, and download the corrected file."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Subtitle overlap fixer lists timing conflicts before changes. Choose to shorten the earlier subtitle or move the later one, then review the re-scanned result before downloading. As of December 2026, the tool is free without signup."
          ]
        }
      ]
    },
    {
      "id": "choose-the-right-repair",
      "heading": "Choose the right repair for each collision",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Three ways to fix an overlap are to shorten the earlier subtitle, move the later one, or leave an intentional pair unchanged."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Repair choice"
            ],
            [
              "What changes"
            ],
            [
              "Use it when"
            ]
          ],
          "rows": [
            [
              [
                "Shorten the earlier subtitle"
              ],
              [
                "Its end time moves earlier."
              ],
              [
                "The first line has already been visible long enough to read."
              ]
            ],
            [
              [
                "Move the later subtitle"
              ],
              [
                "Its start time moves later."
              ],
              [
                "The first line must remain visible and the next line can begin later without missing speech."
              ]
            ],
            [
              [
                "Leave it unchanged"
              ],
              [
                "Neither cue is edited."
              ],
              [
                "Both lines represent intentional simultaneous dialogue or on-screen information."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Do not fix overlapping captions only to make the warning count reach zero. If shortening the first line makes it flash too quickly, move the next cue only when the audio allows it. Otherwise, edit or split the event in a subtitle editor. For one or two conflicts, manual timing edits are practical; a full-file scan is safer when many cues are involved."
          ]
        }
      ]
    },
    {
      "id": "why-subtitle-cues-overlap",
      "heading": "Why subtitle cues overlap",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Overlapping SRT cues often appear after changes to a clean track. Common use cases for a repair scan include files merged, shifted, or exported from automatic captions:"
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "Manual timing edits:"
              },
              " extending one caption without checking when the following caption begins."
            ],
            [
              {
                "b": "Merged files:"
              },
              " combining two subtitle tracks can create collisions at the join or between interleaved cues. Use an ",
              {
                "a": "SRT Merger",
                "href": "https://aenural.com/srt-merger"
              },
              " carefully, then check the combined timeline."
            ],
            [
              {
                "b": "Partial shifts or frame-rate changes:"
              },
              " retiming one section can push its first cues into the previous section."
            ],
            [
              {
                "b": "Cleaning up auto-generated captions:"
              },
              " speech-to-text tools may extend one segment into the next because they time each phrase independently."
            ],
            [
              {
                "b": "Format conversion:"
              },
              " WebVTT permits overlapping cues, so converting a track to another format can expose playback differences that need checking."
            ],
            [
              {
                "b": "Inserted or duplicated lines:"
              },
              " adding captions without updating neighboring timestamps can create lines overlapping on the timeline. Run the check before uploading captions to a platform."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "A global delay is different. A collision checker repairs neighboring cues, not every sync issue."
          ]
        }
      ]
    },
    {
      "id": "when-to-keep-an-overlap",
      "heading": "When to keep an overlap and how much gap to leave",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Do not automatically remove every overlap. Two speakers may interrupt each other, or a translated sign may need to appear while dialogue continues. Listen to the audio and inspect the image before changing either cue. If the whole track drifts, use the ",
            {
              "a": "Subtitle Sync Fixer",
              "href": "https://aenural.com/subtitle-sync-fixer"
            },
            " instead."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Zero overlaps do not guarantee readable subtitles. Some delivery specifications also require a minimum gap. For Netflix deliveries, its ",
            {
              "a": "official timing guide",
              "href": "https://partnerhelp.netflixstudios.com/hc/en-us/articles/360051554394-Timed-Text-Style-Guide-Subtitle-Timing-Guidelines"
            },
            " requires at least two frames between subtitles at every frame rate, about 83 milliseconds at 24 fps. This is a Netflix requirement, not a universal rule."
          ]
        },
        {
          "kind": "p",
          "text": [
            "To prevent subtitle overlap, check adjacent cues after merging, shifting, or changing frame rates. If you see lines overlapping on screen while the timecodes are clean, adjust cue positioning or line breaks instead of changing timestamps."
          ]
        }
      ]
    },
    {
      "id": "check-and-download-the-repaired-subtitle-file",
      "heading": "Check and download the repaired subtitle file",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "After the correction pass, inspect changed cues against the actual video. Replay each changed caption and its neighboring transition. Confirm that no words disappear, no short reply flashes, and every caption still matches the speaker or on-screen event."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Because one repair can expose a neighboring conflict, review the re-scan rather than checking only the first pair. A chain of overlapping cues can affect several later captions, so inspect the full sequence. Check minimum duration and reading speed after shortening; a clean boundary can still leave too little time to read."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Format notes and file limits: for SRT and VTT files, keep the output format your player expects. VTT can contain cue settings beyond plain dialogue; conversion may not preserve every feature. Read the ",
            "format guide",
            " before converting a styled track."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Timing repair cannot correct misspelled dialogue or the wrong video cut. If invalid or out-of-order timestamps prevent loading, correct those entries in a subtitle editor first. AENural's privacy page says its free subtitle utilities process files in the browser and keep edits in memory, so download the result before closing or refreshing the page. Keep the original until the repaired version has been tested in the final player."
          ]
        }
      ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "What is the difference between overlapping and out-of-sync subtitles?",
      "a": [
        [
          "An overlap means neighboring cues occupy the same time interval. Out-of-sync subtitles appear consistently early or late, or drift away from speech as the video plays. Use the tool that matches the pattern rather than applying an overlap correction to a whole-track delay."
        ]
      ]
    },
    {
      "q": "Can I remove every subtitle overlap automatically?",
      "a": [
        [
          "You can choose repairs for detected conflicts, but you should not remove intentional simultaneous captions blindly. Review dialogue, signs, and other on-screen text before applying a change."
        ]
      ]
    },
    {
      "q": "Does the tool change subtitle text?",
      "a": [
        [
          "The overlap workflow is for timing repairs, not rewriting dialogue. Compare the exported wording with the original before replacing your master."
        ]
      ]
    },
    {
      "q": "Can it fix invalid or out-of-order timestamps?",
      "a": [
        [
          "The overlap tool is for timing conflicts between cues. If a file contains invalid or out-of-order times and will not load, correct those entries in a subtitle editor before running the scan."
        ]
      ]
    },
    {
      "q": "Why do lines overlap even when timestamps look correct?",
      "a": [
        [
          "The cues may be positioned in the same screen area, or the player may stack simultaneous cues differently. That is a visual layout issue; adjust cue position or line breaks instead of changing correct timestamps."
        ]
      ]
    },
    {
      "q": "Which subtitle tools fix colliding cues?",
      "a": [
        [
          "Among subtitle tools, an overlap fixer is the one that checks whether one cue starts before the previous cue ends. Load the srt file or vtt file here, review each flagged pair in the caption file, and keep intentional simultaneous lines, such as two speakers, if your player displays them correctly."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can find and repair captions that overlap in time; keep the original file until the downloaded result has been checked with your video."]]},
  ]
};
