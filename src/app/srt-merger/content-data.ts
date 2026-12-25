// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "An SRT merger combines separate SubRip subtitle files into one downloadable subtitle file. AENural is designed for consecutive sections of the same video: add your files, arrange them in playback order, inspect each join, and download one SRT with cue numbers renumbered from 1. Use it to merge multiple SRT files from one final video. The free plan supports up to three files, while Premium supports up to ten."
    ],
    [
      "If you need to merge subtitles online, add the parts in video order, inspect each boundary, and download the combined file. ",
      {
        "a": "Follow the five steps below",
        "href": "#how-to-use-the-srt-merger"
      },
      "."
    ],
      [
      "As a subtitle merger, it helps you merge subtitles from separate parts into one ordered file."
    ],
  ],
  "sections": [
    {
      "id": "how-to-use-the-srt-merger",
      "heading": "How to use the SRT merger",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Add your files."
              },
              " Select at least two SRT files. AENural supports up to ten, subject to plan limits."
            ],
            [
              {
                "b": "Arrange playback order."
              },
              " Move files to match the final video. Do not rely on filenames: ",
              {
                "code": "part-10"
              },
              " may sort before ",
              {
                "code": "part-2"
              },
              "."
            ],
            [
              {
                "b": "Set the gap."
              },
              " Enter the extra time after the previous file's last subtitle. AENural applies the same gap at every join."
            ],
            [
              {
                "b": "Review each join."
              },
              " Check where one file ends and the next begins. Reordering a file recalculates later joins, so inspect every join again after a move."
            ],
            [
              {
                "b": "Download and test."
              },
              " Open the merged SRT with the final video and check the first caption after every boundary."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Use this workflow for split films, recorded chapters, rejoined exports, or a separately captioned intro. It can also rejoin edited exports. It joins subtitle files, not the video clips."
          ]
        }
      ]
    },
    {
      "id": "timestamps-and-gaps",
      "heading": "How timestamps and gaps work",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SRT merger timing depends on the previous file's last subtitle end, not the video's full running time. A file can end with its last caption at 01:56 even when the video segment continues to 02:00. That four-second tail matters when the next chapter begins."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For sequential merging, the next file's start is based on the previous subtitle end plus the entered gap. Its original opening pause remains. For example, if Chapter A's last caption ends at 116 seconds, the video ends at 120 seconds, and Chapter B's first caption begins two seconds into its file, enter a four-second gap. The first Chapter B caption then appears at 122 seconds: 116 + 4 + 2."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Measurement"
            ],
            [
              "Time"
            ]
          ],
          "rows": [
            [
              [
                "Chapter A video ends"
              ],
              [
                "120 seconds"
              ]
            ],
            [
              [
                "Chapter A last subtitle ends"
              ],
              [
                "116 seconds"
              ]
            ],
            [
              [
                "Chapter B first subtitle starts in its own file"
              ],
              [
                "2 seconds"
              ]
            ],
            [
              [
                "Gap to enter"
              ],
              [
                "4 seconds"
              ]
            ],
            [
              [
                "Chapter B first subtitle in the merged timeline"
              ],
              [
                "122 seconds"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Do not enter six seconds: the two-second lead-in is already in Chapter B. An SRT records caption times, not silent video duration, so the tool cannot infer that missing tail."
          ]
        }
      ]
    },
    {
      "id": "sequential-or-same-timeline",
      "heading": "Sequential merge or same-timeline subtitles?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "These are different jobs, even when both are described as merge subtitle files."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Task"
            ],
            [
              "What happens to timestamps"
            ],
            [
              "Best use"
            ]
          ],
          "rows": [
            [
              [
                "Sequential append"
              ],
              [
                "Later files are shifted to follow the preceding section, plus the chosen gap"
              ],
              [
                "Part 1 and Part 2 of one video"
              ]
            ],
            [
              [
                "Same-timeline combine"
              ],
              [
                "Existing times stay in place and cues are interleaved or paired by time"
              ],
              [
                "Two language tracks for the same video"
              ]
            ],
            [
              [
                "Burn subtitles into video"
              ],
              [
                "The captions become part of the picture or a video track"
              ],
              [
                "Creating a subtitled MP4"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural's tool is for sequential files in playback order, not bilingual overlays. It applies one shared gap rather than a separate custom offset at each boundary. If chapters need different gaps, merge in stages or correct a source file before combining. For two languages on screen together, choose a tool with an explicit overlay or combine-by-time mode and check unmatched cues."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Common jobs include joining CD1 and CD2, lecture chapters, rejoined exports, or an intro and main segment. Do not append two tracks for the same unchanged video: that moves the second track later."
          ]
        }
      ]
    },
    {
      "id": "merged-file-changes",
      "heading": "What the merged SRT changes and preserves",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "An SRT is plain text organized into cue blocks: a number, start and end timestamps, subtitle text, then a blank line. The ",
            {
              "a": "Library of Congress SRT reference",
              "href": "https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml"
            },
            " documents this structure; ",
            {
              "a": "YouTube's caption guide",
              "href": "https://support.google.com/youtube/answer/2734698?hl=en"
            },
            " says basic SRT uploads must use plain UTF-8."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural renumbers captions from 1 to N and previews the joins. Its focused output features are file reordering, join previews, and sequential numbering. Keep source files until the result is checked."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For YouTube, verify the exported SRT is plain UTF-8. For format differences, read the ",
            "SRT vs VTT guide",
            "."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Before merging, confirm every file matches the final video edit. Reordering cannot fix a chapter that was trimmed or moved after its captions were created."
          ]
        }
      ]
    },
    {
      "id": "prepare-files-and-fix-problems",
      "heading": "Prepare files and fix common problems",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Before merging:"
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              "Arrange files by playback order, not alphabetically."
            ],
            [
              "Confirm every source matches the final video cut."
            ],
            [
              "Compare the previous last cue and next first cue before setting a gap."
            ],
            [
              "Keep originals in case a chapter needs a different offset."
            ],
            [
              "Repair malformed cue blocks with an ",
              {
                "a": "invalid SRT guide",
                "href": "https://aenural.com/blog/fix-invalid-srt-file"
              },
              "."
            ]
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Problem"
            ],
            [
              "Likely reason"
            ],
            [
              "What to check"
            ]
          ],
          "rows": [
            [
              [
                "Part two starts too early"
              ],
              [
                "The previous video has a silent tail not represented by a caption"
              ],
              [
                "Add the missing tail to the gap"
              ]
            ],
            [
              [
                "Part two starts too late"
              ],
              [
                "The next file's opening pause was counted twice"
              ],
              [
                "Subtract that lead-in from the gap"
              ]
            ],
            [
              [
                "Captions appear in the wrong order"
              ],
              [
                "Files were arranged by filename rather than video sequence"
              ],
              [
                "Reorder the file list and inspect every join"
              ]
            ],
            [
              [
                "Cue numbers repeat"
              ],
              [
                "Files were pasted together without renumbering"
              ],
              [
                "Use the merged output's sequential numbering"
              ]
            ],
            [
              [
                "Captions overlap at a boundary"
              ],
              [
                "The gap or source timing is unsuitable"
              ],
              [
                "Preview the boundary and compare it with the video"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "If a source has invalid timestamps or numbering, repair it first. For large projects, see how to ",
            "split SRT files",
            "."
          ]
        }
      ]
    },
    {
      "id": "file-limits-privacy-faqs",
      "heading": "File limits, privacy and FAQs",
      "blocks": [
        {
          "kind": "table",
          "head": [
            [
              "AENural setting"
            ],
            [
              "Current limit"
            ]
          ],
          "rows": [
            [
              [
                "Files in one merge"
              ],
              [
                "2–10"
              ]
            ],
            [
              [
                "Free plan"
              ],
              [
                "Up to 3 files"
              ]
            ],
            [
              [
                "Premium plan"
              ],
              [
                "Up to 10 files"
              ]
            ],
            [
              [
                "Individual file size"
              ],
              [
                "Up to 10 MB"
              ]
            ],
            [
              [
                "Combined upload size"
              ],
              [
                "Up to 50 MB"
              ]
            ],
            [
              [
                "Output"
              ],
              [
                "One renumbered SRT file"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural lists these limits on its current tool and help content. The free merge needs no signup. Its privacy page says subtitle utilities process files in your browser and downloads are created on your device; closing or refreshing clears session files. Download before leaving."
          ]
        }
      ]
    }
  ],
  "faqId": "file-limits-privacy-faqs",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Can I merge two SRT files?",
      "a": [
        [
          "Yes. Add the first chapter, then the second, and inspect the join before downloading."
        ]
      ]
    },
    {
      "q": "Can I merge more than two files?",
      "a": [
        [
          "Yes. Add the files in their playback order, then inspect the calculated join after each move."
        ]
      ]
    },
    {
      "q": "Does merging combine two languages?",
      "a": [
        [
          "Not in AENural's sequential workflow. Use a same-timeline overlay tool if both language tracks belong to the same video."
        ]
      ]
    },
    {
      "q": "Does it merge an SRT file with an MP4?",
      "a": [
        [
          "No. It combines subtitle files only. To add captions to a video, use a video editor or a tool that burns subtitles into the picture."
        ]
      ]
    },
    {
      "q": "Will it keep my subtitle text?",
      "a": [
        [
          "The output joins the source cues and renumbers them. Review the exported file with the video, especially at joins."
        ]
      ]
    },
    {
      "q": "Is it free?",
      "a": [
        [
          "Yes. The free plan does not require signup."
        ]
      ]
    },
    {
      "q": "Can I merge MP4 and SRT into one video file here?",
      "a": [
        [
          "No. This page joins subtitle files only, so it cannot merge mp4 and srt tracks into a finished video, and it cannot combine mp4 and srt files or combine srt and mp4 files either. Merge the caption parts here first, then add the finished srt file to your video in your player or editor."
        ]
      ]
    },
    {
      "q": "When should I merge subtitles instead of editing one file?",
      "a": [
        [
          "Merge subtitles when a film or lesson was split into parts and each part has its own caption file. Among subtitle tools, a merger is the right choice when the pieces belong in sequence and you want one continuous track with renumbered cues."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can join subtitle parts into one continuous track; keep the original file until the downloaded result has been checked with your video."]]},
  ]
};
