// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "An SRT to VTT converter changes a SubRip subtitle file into WebVTT so a browser-based video player can display its captions. Use this page when you already have an SRT file and need a VTT subtitle file for a website or HTML5 player; the dialogue and cue timing remain intact."
    ],
    [
      "Choose your ",
      {
        "code": ".srt"
      },
      " file, let the tool convert it, and download the resulting ",
      {
        "code": ".vtt"
      },
      " file. Follow the ",
      {
        "a": "three conversion steps",
        "href": "#how-to-convert-srt-to-vtt"
      },
      " below to check the process."
    ],
      [
      "This online SRT to VTT converter works as an SRT to VTT converter for web players that prefer WebVTT."
    ],
  ],
  "sections": [
    {
      "id": "how-to-convert-srt-to-vtt",
      "heading": "How to use the SRT to VTT converter",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "AENural converts an existing SRT subtitle file, not a video recording. The upload area shows the supported input and current file-size and subtitle-count limits before you choose a file."
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Choose your SRT file."
              },
              " Select the ",
              {
                "code": ".srt"
              },
              " file from your device or drop it into the upload area. Keep the original as a backup."
            ],
            [
              {
                "b": "Let the conversion finish."
              },
              " The tool prepares the WebVTT version after the file is added, keeping the subtitle text and cue timing."
            ],
            [
              {
                "b": "Download and test the VTT file."
              },
              " Save the converted ",
              {
                "code": ".vtt"
              },
              " output, then open it in the browser player, website or editor that requested WebVTT."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "SRT to VTT converter output is a format copy, not a subtitle edit. AENural states that every cue keeps its text and timing, so conversion does not rewrite dialogue, translate captions or correct synchronization."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural's free online subtitle converter is designed for an existing subtitle file. Use it to convert subtitles online when you already have timed SRT cues; you do not need to upload the video itself."
          ]
        }
      ]
    },
    {
      "id": "why-convert-srt-to-vtt",
      "heading": "Why convert SRT to VTT?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The main reason is browser compatibility. The HTML5 track element expects WebVTT text tracks, so an SRT that works in a desktop player may not appear when attached directly to a web video. MDN documents the supported ",
            {
              "a": "HTML track element",
              "href": "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/track"
            },
            "."
          ]
        },
        {
          "kind": "p",
          "text": [
            "VTT is useful when a website, course platform or embedded player specifically requests a ",
            {
              "code": ".vtt"
            },
            " subtitle file. The captions remain separate from the video, so you can update the subtitle file without rendering the video again."
          ]
        },
        {
          "kind": "p",
          "text": [
            "You do not need to convert every SRT file. YouTube supports basic SRT uploads in plain UTF-8, so conversion is only needed when the destination asks for WebVTT. Check ",
            {
              "a": "YouTube's subtitle requirements",
              "href": "https://support.google.com/youtube/answer/2734698?hl=en"
            },
            " before changing formats."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For a destination-based comparison, read AENural's ",
            "SRT vs VTT guide",
            ". Choose the format your player accepts rather than changing an SRT file without a reason."
          ]
        }
      ]
    },
    {
      "id": "srt-vs-vtt-changes",
      "heading": "What changes when you convert SRT to VTT?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Both formats store subtitle cues with start times, end times and text. A basic conversion changes the file wrapper and timestamp notation while keeping each cue associated with the same playback moment."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Element"
            ],
            [
              "SRT format"
            ],
            [
              "WebVTT format"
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
                  "code": ".vtt"
                }
              ]
            ],
            [
              [
                "Header"
              ],
              [
                "No WebVTT header"
              ],
              [
                "Starts with ",
                {
                  "code": "WEBVTT"
                }
              ]
            ],
            [
              [
                "Milliseconds"
              ],
              [
                "Comma, ",
                {
                  "code": "00:00:01,250"
                }
              ],
              [
                "Period, ",
                {
                  "code": "00:00:01.250"
                }
              ]
            ],
            [
              [
                "Cue number"
              ],
              [
                "Usually sequential"
              ],
              [
                "Optional cue identifier"
              ]
            ],
            [
              [
                "Main use"
              ],
              [
                "Broad editor and player support"
              ],
              [
                "Web video and HTML text tracks"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "For example, ",
            {
              "code": "00:00:01,250 --> 00:00:03,800"
            },
            " becomes ",
            {
              "code": "00:00:01.250 --> 00:00:03.800"
            },
            ". The comma inside dialogue such as “Wait, listen” is punctuation, not a timestamp separator, so it should remain unchanged."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The ",
            {
              "a": "W3C WebVTT specification",
              "href": "https://www.w3.org/TR/webvtt1/"
            },
            " defines the ",
            {
              "code": "WEBVTT"
            },
            " signature, timestamp syntax and cue structure. The Library of Congress describes SRT as numbered text blocks with a timing line, subtitle text and a blank separator."
          ]
        }
      ]
    },
    {
      "id": "preserved-content-and-formatting",
      "heading": "What stays the same, and what needs review?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The subtitle wording and start and end times are the key details to preserve. Conversion should not shift captions, shorten a cue, change spoken words or turn a transcript into a translation."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Formatting needs a separate check. SRT has limited styling support that varies by player, while WebVTT supports additional cue positioning, styling and metadata. Converting a plain SRT cannot create WebVTT-specific styling or positioning that was not in the source, so review special tags in the destination player."
          ]
        },
        {
          "kind": "p",
          "text": [
            "WebVTT permits an optional cue identifier before a timing line. A converter may keep SRT sequence numbers as identifiers or omit them; those numbers do not control when a caption appears. Keep an untouched SRT master for future edits, and use the ",
            {
              "a": "VTT to SRT converter",
              "href": "https://aenural.com/vtt-to-srt"
            },
            " if an editor later requests SubRip."
          ]
        }
      ]
    },
    {
      "id": "add-vtt-to-html5-video",
      "heading": "Add the VTT subtitle file to an HTML5 video",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "After conversion, place the ",
            {
              "code": ".vtt"
            },
            " file at a web address your page can access. Add it as a track inside the video element, with ",
            {
              "code": "kind"
            },
            " set to subtitles, ",
            {
              "code": "src"
            },
            " pointing to the VTT file, ",
            {
              "code": "srclang"
            },
            " identifying the language and ",
            {
              "code": "label"
            },
            " providing a readable name."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For English captions, use a language tag such as ",
            {
              "code": "en"
            },
            " and a label such as “English.” The ",
            {
              "code": "default"
            },
            " attribute can mark the preferred track, but MDN says it should be used on no more than one track for a media element. See the ",
            "WebVTT playback guide",
            " if captions do not appear."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The file also needs the right delivery format. W3C specifies UTF-8 encoding and the ",
            {
              "code": "text/vtt"
            },
            " media type for WebVTT. If the file downloads but the browser cannot read it, check its URL, server response type and language setting as well as the subtitle contents."
          ]
        }
      ]
    },
    {
      "id": "fix-srt-to-vtt-problems",
      "heading": "Fix common SRT to VTT conversion problems",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Renaming a file extension is not conversion. Changing ",
            {
              "code": "captions.srt"
            },
            " to ",
            {
              "code": "captions.vtt"
            },
            " leaves the SRT structure and comma-based timestamps unchanged, while a browser expects the WebVTT signature and timing syntax."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Check these problems separately:"
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "Missing header:"
              },
              " A valid VTT file begins with ",
              {
                "code": "WEBVTT"
              },
              "; add it through a converter rather than typing a new extension."
            ],
            [
              {
                "b": "Malformed cue:"
              },
              " An SRT block needs a timing line, subtitle text and a blank separator before the next cue."
            ],
            [
              {
                "b": "Wrong encoding:"
              },
              " WebVTT uses UTF-8. Re-save older subtitle files as UTF-8 if accented or non-Latin characters appear incorrectly."
            ],
            [
              {
                "b": "Incorrect timing:"
              },
              " If the source captions are already early, late or drifting, fix the timing before conversion. A format converter does not repair synchronization."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Renaming the extension, malformed cue blocks, encoding problems and source timing errors require different fixes. The ",
            {
              "a": "Library of Congress SRT description",
              "href": "https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml"
            },
            " shows the conventional cue structure, while YouTube also requires plain UTF-8 for basic SRT uploads."
          ]
        }
      ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Does converting SRT to VTT change subtitle timing?",
      "a": [
        [
          "No. AENural says it keeps each cue's text and timing. It changes the subtitle format for a destination that requires WebVTT."
        ]
      ]
    },
    {
      "q": "Can I just rename an SRT file to VTT?",
      "a": [
        [
          "No. The file contents still use SRT structure, including comma-based timestamps and no WebVTT header. A proper conversion updates the contents as well as the extension."
        ]
      ]
    },
    {
      "q": "Will the converter create subtitles from a video?",
      "a": [
        [
          "No. This page converts an existing SRT subtitle file. If you only have a recording, create or export a timed subtitle file first, then convert that SRT to VTT."
        ]
      ]
    },
    {
      "q": "Are SRT cue numbers required in a VTT file?",
      "a": [
        [
          "No. WebVTT allows an optional cue identifier, so numeric SRT counters may be kept as identifiers or left out. The timestamp line and cue text define the subtitle timing and content."
        ]
      ]
    },
    {
      "q": "Should I use VTT or SRT for YouTube?",
      "a": [
        [
          "YouTube accepts basic SRT uploads in plain UTF-8, so conversion is not necessary when SRT is accepted by your upload workflow. Use VTT for an HTML5 video track or another web destination that specifically requires WebVTT."
        ]
      ]
    },
    {
      "q": "What is the difference in a VTT vs SRT comparison?",
      "a": [
        [
          "In a vtt vs srt comparison, WebVTT is the subtitle file format built for HTML5 video players, while SRT is the older plain-text format many editors and players accept. Converting srt to webvtt here rewrites the caption file with the WEBVTT header and dot-style timestamps a browser track expects."
        ]
      ]
    },
    {
      "q": "When do I need an SRT WebVTT conversion?",
      "a": [
        [
          "You need an srt webvtt conversion when your captions exist as an srt file but your web player asks for a vtt file. Among subtitle tools, this subtitles converter handles that one change of format; as a caption converter it keeps the wording and timing while changing the file structure."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can convert the cues for a web player that expects WebVTT; keep the original file until the downloaded result has been checked with your video."]]},
    {"q": "Is this a video to script converter?", "a": [["Not by itself: this page works on a subtitle file that already exists. If you need a video to script converter workflow, first generate the transcript in the AI Caption Generator Studio, export the SRT, and then bring that file here for this step. That keeps the spoken words, timings and cue order intact."]]},
  ]
};
