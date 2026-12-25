// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "The SRT to JSON Converter turns a SubRip subtitle file into a JSON array, with one object per cue. It keeps cue numbers, readable timecodes, millisecond values, and text together for developers building scripts or applications."
    ],
    [
      "To convert subtitles, add your SRT above. The result is prepared as JSON for review, copying, or download, while your original subtitle file stays unchanged. ",
      {
        "a": "Follow the three steps below",
        "href": "#how-to-use-srt-to-json"
      },
      "."
    ]
  ],
  "sections": [
    {
      "id": "how-to-use-srt-to-json",
      "heading": "How to use the SRT to JSON Converter",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Choose an SRT file."
              },
              " Select it from your device or drag it into the upload area. The tool accepts files up to 10 MB and 10,000 cues."
            ],
            [
              {
                "b": "Wait for conversion."
              },
              " The converter reads the subtitle cues and creates a JSON array ready to inspect."
            ],
            [
              {
                "b": "Copy or download."
              },
              " Check the first and last cues, then move the output into your application, script, or project."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "The service is free, and no signup is required. Keep the original SRT as your editable source if you later need to correct timings or return to a subtitle format."
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "What the tool handles and supported input",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "The page accepts SRT input, with a 10 MB and 10,000-cue limit. It does not list an in-page editor or command-line API, so correct the source first and use the downloaded array in scripts."
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "srt-and-json-formats",
      "heading": "Understand the SRT and JSON formats",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SRT, short for SubRip, is a plain-text subtitle format. Each cue has a sequence number, start and end timestamps separated by an arrow, one or more text lines, and a blank line. Timecodes use hours, minutes, seconds, and milliseconds, with a comma before the milliseconds. The ",
            {
              "a": "Library of Congress",
              "href": "https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml"
            },
            " and ",
            {
              "a": "The National Archives",
              "href": "https://pronom.nationalarchives.gov.uk/fmt/1218"
            },
            " document this block structure."
          ]
        },
        {
          "kind": "p",
          "text": [
            "JSON, or JavaScript Object Notation, represents structured information with arrays, objects, strings, and numbers. It lets code read named fields instead of parsing text lines. The ",
            {
              "a": "JSON standard, RFC 8259",
              "href": "https://www.rfc-editor.org/rfc/rfc8259"
            },
            " defines its syntax, and ",
            {
              "a": "MDN's JSON reference",
              "href": "https://developer.mozilla.org/en-US/docs/Glossary/JSON"
            },
            " explains its data types. Neither defines one universal subtitle JSON format."
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "What changes during conversion?",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Each timed SRT cue becomes a JSON object. That makes subtitle text and timing easier to inspect, filter, sort, or pass to code. The output is structured data for applications, not a caption track that every video player can open directly."
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "json-cue-fields",
      "heading": "What each JSON cue contains",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SRT to JSON Converter output is a top-level array containing one object per cue. Each object has six fields, with readable timestamp strings alongside integer millisecond values."
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "What the JSON output looks like",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "The array uses one structured object for each subtitle cue."
                  ]
                },
                {
                  "kind": "table",
                  "head": [
                    [
                      "Field"
                    ],
                    [
                      "Meaning"
                    ],
                    [
                      "Example"
                    ]
                  ],
                  "rows": [
                    [
                      [
                        {
                          "code": "index"
                        }
                      ],
                      [
                        "Cue number, starting at 1"
                      ],
                      [
                        {
                          "code": "1"
                        }
                      ]
                    ],
                    [
                      [
                        {
                          "code": "start"
                        }
                      ],
                      [
                        "Readable SRT start timecode"
                      ],
                      [
                        {
                          "code": "\"00:00:02,000\""
                        }
                      ]
                    ],
                    [
                      [
                        {
                          "code": "end"
                        }
                      ],
                      [
                        "Readable SRT end timecode"
                      ],
                      [
                        {
                          "code": "\"00:00:04,500\""
                        }
                      ]
                    ],
                    [
                      [
                        {
                          "code": "startMs"
                        }
                      ],
                      [
                        "Start time in whole milliseconds"
                      ],
                      [
                        {
                          "code": "2000"
                        }
                      ]
                    ],
                    [
                      [
                        {
                          "code": "endMs"
                        }
                      ],
                      [
                        "End time in whole milliseconds"
                      ],
                      [
                        {
                          "code": "4500"
                        }
                      ]
                    ],
                    [
                      [
                        {
                          "code": "text"
                        }
                      ],
                      [
                        "Caption wording, with line breaks kept"
                      ],
                      [
                        {
                          "code": "\"Hello there.\""
                        }
                      ]
                    ]
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "Here is a short example of the JSON array:"
                  ]
                },
                {
                  "kind": "code",
                  "text": "[\n  {\n    \"index\": 1,\n    \"start\": \"00:00:02,000\",\n    \"end\": \"00:00:04,500\",\n    \"startMs\": 2000,\n    \"endMs\": 4500,\n    \"text\": \"Hello there.\\\\nWelcome back.\"\n  }\n]"
                },
                {
                  "kind": "p",
                  "text": [
                    "This cue lasts 2,500 milliseconds, or 2.5 seconds. If a receiving player expects seconds, divide ",
                    {
                      "code": "startMs"
                    },
                    " and ",
                    {
                      "code": "endMs"
                    },
                    " by 1,000 once. Keep the unit clear in your code so a value such as 2,000 is not mistaken for 2,000 seconds."
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "when-to-convert-subtitle-data",
      "heading": "When to convert subtitle data to JSON",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "A subtitle JSON format is useful when the next step involves software rather than a conventional subtitle player. Scripts can read named fields instead of parsing cue numbers, arrows, blank lines, and timestamps."
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "Custom players and applications",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "A developer building a custom player or caption interface can use each cue's text and timing to decide when a caption appears. Millisecond fields support timing calculations, while readable timecodes make records easier to inspect during testing."
                  ]
                }
              ]
            },
            {
              "title": "Data pipelines, search, and review",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Subtitle data can feed a data pipeline, transcript search, analytics, or a review dashboard. Teams can search dialogue, compare cue timing, or flag long gaps without manually splitting the SRT file. A JSON array also passes cues between processing steps."
                  ]
                }
              ]
            },
            {
              "title": "When you need a playback subtitle instead",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "JSON is not a universal video subtitle format. If your destination expects a standard web caption track, use ",
                    {
                      "a": "SRT to VTT",
                      "href": "https://aenural.com/srt-to-vtt"
                    },
                    "."
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "validate-json-output",
      "heading": "Check the output before importing it",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "A successful conversion confirms that an output was created, but it does not guarantee that another application expects the same field names or structure. Before importing a larger subtitle file, check a short sample:"
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "Cue count:"
              },
              " Compare the number of JSON objects with the number of cues in the source."
            ],
            [
              {
                "b": "Timestamp fields:"
              },
              " Check that each start comes before its end and that millisecond values match the visible timecodes."
            ],
            [
              {
                "b": "Text:"
              },
              " Inspect a cue with multiple lines, quotation marks, punctuation, or non-English characters."
            ],
            [
              {
                "b": "Order:"
              },
              " Confirm that cue sequence matches the timeline your application expects."
            ],
            [
              {
                "b": "Schema:"
              },
              " Check whether the destination expects a top-level array or a wrapper such as ",
              {
                "code": "{ \"cues\": [] }"
              },
              "."
            ]
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "Limitations and what is lost in conversion",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "The six listed fields do not provide a separate styling or positioning field. If your source uses formatting tags or placement instructions, test a sample and confirm what the destination supports instead of assuming its visual appearance will carry over. For unusual spacing or invalid timestamps, review the source and convert the corrected file again. If you only need dialogue without timestamps, use ",
                    {
                      "a": "SRT to TXT",
                      "href": "https://aenural.com/srt-to-txt"
                    },
                    " for a readable text version."
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Is the converter free to use?",
      "a": [
        [
          "Yes. The online tool is free and requires no signup. The current page lists a maximum input size of 10 MB and a limit of 10,000 cues per file."
        ]
      ]
    },
    {
      "q": "What does each subtitle object contain?",
      "a": [
        [
          "Each object contains ",
          {
            "code": "index"
          },
          ", ",
          {
            "code": "start"
          },
          ", ",
          {
            "code": "end"
          },
          ", ",
          {
            "code": "startMs"
          },
          ", ",
          {
            "code": "endMs"
          },
          ", and ",
          {
            "code": "text"
          },
          ". The first two time fields are readable timecode strings; the millisecond fields are integers for calculations."
        ]
      ]
    },
    {
      "q": "Are the timestamps in seconds or milliseconds?",
      "a": [
        [
          {
            "code": "start"
          },
          " and ",
          {
            "code": "end"
          },
          " use SRT timecodes. ",
          {
            "code": "startMs"
          },
          " and ",
          {
            "code": "endMs"
          },
          " use whole milliseconds, so 2,000 means two seconds. Convert only if the receiving application expects seconds."
        ]
      ]
    },
    {
      "q": "Are line breaks kept in the text field?",
      "a": [
        [
          "Yes. Line breaks remain in ",
          {
            "code": "text"
          },
          "; JSON represents them with ",
          {
            "code": "\\\\n"
          },
          ", which a parser reads as a newline."
        ]
      ]
    },
    {
      "q": "Can a regular video player open the JSON file?",
      "a": [
        [
          "Not necessarily. JSON is structured data, not a universal subtitle schema. Use the format requested by the player, such as SRT or WebVTT, for direct playback."
        ]
      ]
    },
    {
      "q": "Can I convert JSON back into SRT?",
      "a": [
        [
          "This page converts SRT into JSON. Keep the source file for playback or editing, and check field names and time units before using a separate JSON-to-SRT tool."
        ]
      ]
    },
    {
      "q": "Does conversion change my original file, and is it processed locally?",
      "a": [
        [
          "The page says the original SRT stays unchanged, but it does not specify whether processing is browser-only or server-side. No signup is not a privacy guarantee; review the ",
          {
            "a": "AENural privacy policy",
            "href": "https://aenural.com/privacy"
          },
          " before using confidential subtitles. Keep the source as your editable master."
        ]
      ]
    },
    {
      "q": "Can I use the same JSON structure in every application?",
      "a": [
        [
          "Do not assume that. Another tool may use different field names, time units, or array nesting. Check the destination's data contract and map the fields before importing a complete project."
        ]
      ]
    },
    {
      "q": "Why convert subtitles to JSON instead of another subtitle file format?",
      "a": [
        [
          "Convert subtitles to JSON when an app, script, or database needs each cue as structured data rather than a playable caption file. This srt converter reads the srt file and writes one JSON object per cue with its number, timecodes, and text."
        ]
      ]
    },
    {
      "q": "Which subtitles converter do I need, and can it go json to srt?",
      "a": [
        [
          "Among subtitle tools, this subtitles converter and caption converter page writes JSON from SRT. It does not run json to srt in reverse, so keep the original srt file if you may need a playable subtitle track again."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can turn subtitle cues into structured JSON data; keep the original file until the downloaded result has been checked with your video."]]},
    {"q": "Is this a video to script converter?", "a": [["Not by itself: this page works on a subtitle file that already exists. If you need a video to script converter workflow, first generate the transcript in the AI Caption Generator Studio, export the SRT, and then bring that file here for this step. That keeps the spoken words, timings and cue order intact."]]},
  ]
};
