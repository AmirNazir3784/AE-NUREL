// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "Use the SBV to SRT converter to turn a YouTube SubViewer caption file into a numbered SubRip file for video editors, media players, and subtitle delivery workflows. AENural changes the file structure while keeping the original timing, so you can reuse captions in an application that asks for SRT."
    ],
    [
      {
        "b": "Quick answer:"
      },
      " Choose your ",
      {
        "code": ".sbv"
      },
      " file, let AENural prepare the ",
      {
        "code": ".srt"
      },
      " output, then download and check it. ",
      {
        "a": "See the conversion steps",
        "href": "#convert-sbv-to-srt"
      },
      "."
    ]
  ],
  "sections": [
    {
      "id": "convert-sbv-to-srt",
      "heading": "How to convert SBV to SRT with AENural",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Open the converter."
              },
              " Open the upload area and keep a copy of your source file. AENural lists a 10 MB file limit and support for up to 10,000 subtitle cues."
            ],
            [
              {
                "b": "Select the source."
              },
              " Choose the ",
              {
                "code": ".sbv"
              },
              " file from your device or drop it into the upload area. Use an existing caption file, not a video URL; the tool reformats subtitles you already have."
            ],
            [
              {
                "b": "Wait for conversion."
              },
              " The SRT output is prepared after a valid file is selected. You do not need to type the captions again or number each cue manually."
            ],
            [
              {
                "b": "Download and review."
              },
              " Save the ",
              {
                "code": ".srt"
              },
              " result, open it in a text editor or your target application, and compare the first cue and a later cue with the original."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "The tool is useful when an editor, client, player, or archive specifically requests SubRip. Keep the SBV source until the exported file has been checked against the correct video version."
          ]
        }
      ]
    },
    {
      "id": "sbv-vs-srt",
      "heading": "How the SBV to SRT converter changes the file",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SBV and SRT both store caption text with subtitle timestamps, but they use different cue structures. This subtitle format difference matters when a receiving application expects one structure. YouTube identifies SBV as SubViewer and SRT as SubRip, and lists both as basic caption formats."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Feature"
            ],
            [
              "SBV / SubViewer"
            ],
            [
              "SRT / SubRip"
            ]
          ],
          "rows": [
            [
              [
                "Extension"
              ],
              [
                {
                  "code": ".sbv"
                }
              ],
              [
                {
                  "code": ".srt"
                }
              ]
            ],
            [
              [
                "Cue numbering"
              ],
              [
                "No sequence number"
              ],
              [
                "Numbered cues"
              ]
            ],
            [
              [
                "Start and end"
              ],
              [
                "One line, separated by a comma"
              ],
              [
                "One line, separated by ",
                {
                  "code": "-->"
                }
              ]
            ],
            [
              [
                "Milliseconds"
              ],
              [
                "Period before milliseconds"
              ],
              [
                "Comma before milliseconds"
              ]
            ],
            [
              [
                "Hours"
              ],
              [
                "Commonly no leading zero"
              ],
              [
                "Commonly two digits"
              ]
            ],
            [
              [
                "Styling"
              ],
              [
                "Basic text; YouTube does not recognize markup"
              ],
              [
                "Basic text; formatting support varies by reader"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Example of the same caption in both formats:"
          ]
        },
        {
          "kind": "code",
          "text": "SBV\n0:00:02.000,0:00:04.500\nKeep the original timing.\n\nSRT\n1\n00:00:02,000 --> 00:00:04,500\nKeep the original timing."
        },
        {
          "kind": "p",
          "text": [
            "The time values describe the same interval. Conversion adds the SRT cue number, replaces the separator between the two times with an arrow, pads the hour field, and changes the decimal mark before milliseconds. The ",
            {
              "a": "Library of Congress SRT description",
              "href": "https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml"
            },
            " documents the numbered cue, start/end time, text, and blank-line structure."
          ]
        }
      ]
    },
    {
      "id": "what-stays-the-same",
      "heading": "What stays the same after conversion",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SBV to SRT converter output should be checked for the same caption wording, cue order, and start and end values as the source. AENural states that timing is kept exactly to the millisecond; conversion changes notation rather than intentionally shifting subtitles."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The caption text can include speaker labels such as ",
            {
              "code": ">> ALICE:"
            },
            " and sound cues such as ",
            {
              "code": "[intro music]"
            },
            ", both shown in YouTube's own SubViewer example. Check these markers and any deliberate line breaks after conversion because the receiving player or editor controls how they appear."
          ]
        },
        {
          "kind": "p",
          "text": [
            "A basic SubViewer subtitle file does not carry advanced font, color, position, or animation controls. YouTube says it does not recognize style markup in basic SBV or SRT files, so conversion cannot add visual styling that was absent from the source. Edit the SRT separately if you need to correct wording or rewrap long lines."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Compare an opening cue and one near the end, not only the first line. If the words match but captions appear early, late, or overlap, the source may already be out of sync or may belong to a different video cut. Use a ",
            {
              "a": "subtitle sync guide",
              "href": "https://aenural.com/blog/fix-subtitles-out-of-sync"
            },
            " to diagnose timing separately."
          ]
        }
      ]
    },
    {
      "id": "use-srt-file",
      "heading": "Where to use the converted SRT file",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SRT is a practical handoff format for many editing and playback workflows. Adobe's ",
            {
              "a": "Premiere caption import instructions",
              "href": "https://helpx.adobe.com/premiere/desktop/add-text-images/insert-captions/import-caption-file-from-third-party-service.html"
            },
            " explain how to import an SRT as project media and place it on a sequence; Blackmagic's Resolve guide also documents SRT subtitle import."
          ]
        },
        {
          "kind": "p",
          "text": [
            "You do not need to convert only to upload captions back to YouTube. YouTube officially supports both basic SubViewer ",
            {
              "code": ".sbv"
            },
            " and SubRip ",
            {
              "code": ".srt"
            },
            " files when they use plain UTF-8 and basic caption content. Because YouTube accepts both SBV and SRT, conversion is for downstream compatibility, not a universal YouTube upload requirement. Choose SRT when the next platform, client, editor, or archive specifically asks for it."
          ]
        },
        {
          "kind": "p",
          "text": [
            "To upload an SRT in YouTube Studio, open the video's Subtitles section, choose the language, select Add, then choose Upload file. Select ",
            {
              "b": "With timing"
            },
            ", choose the ",
            {
              "code": ".srt"
            },
            " file, and save it. YouTube's ",
            {
              "a": "caption upload guide",
              "href": "https://support.google.com/youtube/answer/2734796?hl=en"
            },
            " explains this workflow; AENural's ",
            "YouTube caption upload",
            " guide offers a related walkthrough."
          ]
        }
      ]
    },
    {
      "id": "troubleshoot",
      "heading": "Fix common SBV and SRT problems",
      "blocks": [
        {
          "kind": "table",
          "head": [
            [
              "Problem"
            ],
            [
              "What to check"
            ]
          ],
          "rows": [
            [
              [
                "File is rejected"
              ],
              [
                "Confirm it is an actual ",
                {
                  "code": ".sbv"
                },
                " file with start and end times, not an SRT renamed with an SBV extension."
              ]
            ],
            [
              [
                "Captions are missing"
              ],
              [
                "Check that every timing line has caption text and that cue boundaries are intact."
              ]
            ],
            [
              [
                "Accented characters look wrong"
              ],
              [
                "Save a copy as a plain UTF-8 subtitle file, then convert again. YouTube requires plain UTF-8 for basic SBV and SRT uploads."
              ]
            ],
            [
              [
                "Subtitles appear out of sync"
              ],
              [
                "Compare converted timestamps with the source and confirm both files match the same video cut. Conversion does not repair an existing offset."
              ]
            ],
            [
              [
                "Captions overlap"
              ],
              [
                "Compare the end of one cue with the start of the next. Correct timing in a subtitle editor if the overlap is not intentional."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Do not replace every comma in an SBV document. The comma between start and end timestamps is part of SBV syntax, but commas can also appear in ordinary caption text. Change the timing line structure, not punctuation throughout the dialogue."
          ]
        },
        {
          "kind": "p",
          "text": [
            "If the destination needs web-native captions rather than SRT, check whether it accepts WebVTT. Review the line breaks in the exported file before delivery."
          ]
        }
      ]
    }
  ],
  "faqId": "faq",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Does conversion change subtitle timing?",
      "a": [
        [
          "AENural says the original start and end values are preserved to the millisecond. The notation changes from SBV's comma-separated pair to SRT's arrow format, but conversion is not a timing adjustment."
        ]
      ]
    },
    {
      "q": "Does the tool download captions from YouTube?",
      "a": [
        [
          "No. You need an existing SBV caption file. Download the track through your own YouTube Studio workflow, then select that file in the converter."
        ]
      ]
    },
    {
      "q": "Is SBV the same as SRT?",
      "a": [
        [
          "No. Both formats store timed caption text, but SubViewer does not number cues and separates the two times with a comma. SubRip numbers each cue and uses an arrow between timestamps."
        ]
      ]
    },
    {
      "q": "Will conversion fix incorrect automatic captions?",
      "a": [
        [
          "No. Conversion changes the file format, not the accuracy of the words. Review and correct recognition errors in YouTube Studio or a subtitle editor before publishing."
        ]
      ]
    },
    {
      "q": "Does the converter process files only in my browser?",
      "a": [
        [
          "The page says your original file stays unchanged and no signup is required, but it does not state that processing is browser-only. If local-only handling is essential, review AENural's ",
          {
            "a": "privacy policy",
            "href": "https://aenural.com/privacy"
          },
          " before using the tool."
        ]
      ]
    },
    {
      "q": "Why keep the original SBV file?",
      "a": [
        [
          "The source lets you compare the exported SRT or create another copy. Keep it until the new file has been checked with the intended video and accepted by the next application."
        ]
      ]
    },
    {
      "q": "Why convert subtitles from SBV to SRT?",
      "a": [
        [
          "Convert subtitles to SRT when your editor or player does not accept the SBV subtitle file format. This srt converter rewrites the caption file with numbered cues and comma-style timestamps, keeping the wording and timing from the original."
        ]
      ]
    },
    {
      "q": "Which subtitles converter should I use for an SBV caption file?",
      "a": [
        [
          "Among subtitle tools, this subtitles converter and caption converter page is built for sbv to srt conversion. Download the srt file afterwards and test it with your video before deleting the SBV original."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can turn YouTube SBV cues into an SRT track; keep the original file until the downloaded result has been checked with your video."]]},
    {"q": "Is this a video to script converter?", "a": [["Not by itself: this page works on a subtitle file that already exists. If you need a video to script converter workflow, first generate the transcript in the AI Caption Generator Studio, export the SRT, and then bring that file here for this step. That keeps the spoken words, timings and cue order intact."]]},
  ]
};
