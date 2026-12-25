// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "The SRT to MP4 converter on AENural turns timed subtitle text into a new MP4 video with a solid background. It creates a subtitle-only visual asset, not a version of your existing footage with captions added."
    ],
    [
      "Use the online converter to convert an SRT file into a silent caption video: ",
      {
        "a": "open converter",
        "href": "https://aenural.com/srt-to-mp4"
      },
      ", choose resolution and background, render, preview and download. This subtitle video generator does not add your original footage or audio."
    ],
      [
      "Use SRT to MP4 when you want to add SRT to MP4, hardcode subtitles or burn subtitles into video; it is a way to add subtitles to video free online and add subtitles to video free without a separate editor."
    ],
  ],
  "sections": [
    {
      "id": "what-this-tool-creates",
      "heading": "What this tool creates",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "An SRT file stores words and timestamps, not pictures or sound. AENural renders those timed lines as visible text on a solid background, creating a silent caption video from the subtitle file alone."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Deliverable"
            ],
            [
              "What it contains"
            ],
            [
              "Best use"
            ]
          ],
          "rows": [
            [
              [
                "SRT sidecar"
              ],
              [
                "Editable text and cue timing"
              ],
              [
                "A player or editor that accepts subtitle files"
              ]
            ],
            [
              [
                "Subtitle-only MP4"
              ],
              [
                "Captions on a solid background, no audio"
              ],
              [
                "A visual caption asset or reference clip"
              ]
            ],
            [
              [
                "Captioned original video"
              ],
              [
                "Your footage, audio and captions"
              ],
              [
                "A finished video with permanent subtitles"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "An MP4 extension identifies a media container, not proof that your footage or soundtrack is inside it. Check the picture and audio before delivery."
          ]
        }
      ]
    },
    {
      "id": "how-the-srt-to-mp4-converter-works",
      "heading": "How the SRT to MP4 converter works",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Open the converter."
              },
              " Go to the tool and select the file picker."
            ],
            [
              {
                "b": "Add your subtitle file."
              },
              " Choose a valid ",
              {
                "code": ".srt"
              },
              " file. The page lists a 10 MB input limit, 500 subtitle cues and a two-minute timeline on the Free plan."
            ],
            [
              {
                "b": "Choose output settings."
              },
              " Select 480p or 720p and review the background option for your plan. Free exports use black; Premium also offers white."
            ],
            [
              {
                "b": "Render and download."
              },
              " Start rendering, keep the page open, then play the preview and download the MP4."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "The original SRT remains unchanged, so keep it as your editable master. If the file is rejected, check its structure and save a clean copy; this guide to ",
            {
              "a": "fix invalid SRT",
              "href": "https://aenural.com/blog/fix-invalid-srt-file"
            },
            " covers common file problems."
          ]
        }
      ]
    },
    {
      "id": "srt-and-mp4-formats-explained",
      "heading": "SRT and MP4 formats explained",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "SRT is a plain-text subtitle format. Each block contains a sequence number, start and end times, subtitle text and a blank line before the next cue. It contains no video frames or audio."
          ]
        },
        {
          "kind": "p",
          "text": [
            "SRT to MP4 converter output is a video stream made by subtitle text rendering into frames, not by renaming the subtitle file. MP4 is a media container; this tool creates a silent H.264 video track. See the ",
            {
              "a": "SubRip format notes",
              "href": "https://wwws.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml"
            },
            " and ",
            {
              "a": "MP4 container guide",
              "href": "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Containers"
            },
            "."
          ]
        }
      ]
    },
    {
      "id": "choose-the-right-subtitle-video-workflow",
      "heading": "Choose the right subtitle video workflow",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The phrase “SRT to MP4” can describe three deliverables. Choose by what you need to hand over, not only by the extension."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Workflow"
            ],
            [
              "Existing video needed?"
            ],
            [
              "Can captions be turned off?"
            ],
            [
              "Result"
            ]
          ],
          "rows": [
            [
              [
                "Subtitle-only MP4"
              ],
              [
                "No"
              ],
              [
                "No separate caption control"
              ],
              [
                "Silent caption video on a solid background"
              ]
            ],
            [
              [
                "Burn-in / hard subtitles"
              ],
              [
                "Yes"
              ],
              [
                "No"
              ],
              [
                "Captions become part of the original picture"
              ]
            ],
            [
              [
                "Soft / selectable subtitles"
              ],
              [
                "Yes"
              ],
              [
                "Yes, in a compatible player"
              ],
              [
                "Video with a separate subtitle track"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "A subtitle-only MP4 suits a visual caption layer or review clip. It can help editors that do not support SRT import or template and motion workflows that accept video layers more easily than timed text. For social or client delivery, remember that this file contains captions on a background, not the finished footage."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural's caption video background is solid, not transparent, so placing it above footage may cover the image. For permanent captions, use a desktop workflow in FFmpeg or HandBrake that accepts both files."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The ",
            {
              "a": "FFmpeg subtitles filter",
              "href": "https://www.ffmpeg.org/ffmpeg-filters.html"
            },
            " draws text over source footage. ",
            {
              "a": "HandBrake's subtitle guide",
              "href": "https://handbrake.fr/docs/en/latest/advanced/subtitles.html"
            },
            " explains hard-burned versus selectable tracks. Other workflows may use an MP4, MKV or WebM container for a selectable track; this tool makes a separate caption video."
          ]
        }
      ]
    },
    {
      "id": "background-resolution-and-plan-limits",
      "heading": "Background, resolution and plan limits",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The current page lists these caption video export options:"
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Setting"
            ],
            [
              "Free"
            ],
            [
              "Premium"
            ]
          ],
          "rows": [
            [
              [
                "Videos"
              ],
              [
                "1 per day"
              ],
              [
                "Unlimited"
              ]
            ],
            [
              [
                "Subtitle cues"
              ],
              [
                "Up to 500"
              ],
              [
                "Up to 500"
              ]
            ],
            [
              [
                "Timeline"
              ],
              [
                "Up to 2 minutes"
              ],
              [
                "Up to 5 minutes"
              ]
            ],
            [
              [
                "Resolution"
              ],
              [
                "480p or 720p"
              ],
              [
                "480p or 720p"
              ]
            ],
            [
              [
                "Background"
              ],
              [
                "Black"
              ],
              [
                "Black or white"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Free uses a black background with white text. Premium also offers a white background with dark text. Neither option is transparent, and the page does not list 4K output."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Keep the SRT master: changing rendered words means editing the subtitle file and exporting again. If the MP4 is too large to share, use AENural's ",
            {
              "a": "reduce video size",
              "href": "https://aenural.com/reduce-video-file-size"
            },
            " tool."
          ]
        }
      ]
    },
    {
      "id": "browser-compatibility-and-h264-rendering",
      "heading": "Browser compatibility and H.264 rendering",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Rendering depends on browser video encoding, not simply opening an SRT. AENural requires H.264 video encoding through WebCodecs on HTTPS and recommends an updated Chrome or Edge browser."
          ]
        },
        {
          "kind": "p",
          "text": [
            "WebCodecs support is not universal. ",
            {
              "a": "MDN's VideoEncoder documentation",
              "href": "https://developer.mozilla.org/en-US/docs/Web/API/VideoEncoder"
            },
            " marks the API as limited availability and secure-context only. The WebCodecs browser check runs when you press Render; if encoding is unavailable, try 480p or a supported browser."
          ]
        }
      ]
    },
    {
      "id": "troubleshoot-timing-files-and-exports",
      "heading": "Troubleshoot timing, files and exports",
      "blocks": [
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "The file will not load:"
              },
              " confirm it is an SRT text file. Check cue numbers, timestamps and blank-line separators."
            ],
            [
              {
                "b": "The file exceeds a limit:"
              },
              " the page lists 10 MB and 500 cues. Split or shorten it before rendering."
            ],
            [
              {
                "b": "The video starts with a blank screen:"
              },
              " the timeline runs from zero to the last cue's end, so a later first cue leaves an opening gap."
            ],
            [
              {
                "b": "Captions are early or late:"
              },
              " rendering follows the SRT times; it does not repair sync. Correct the source timestamps with a subtitle timing tool, then export again."
            ],
            [
              {
                "b": "There is no sound or footage:"
              },
              " that is expected for a silent caption video made from an SRT alone."
            ]
          ]
        }
      ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Can I add subtitles to an existing MP4?",
      "a": [
        [
          "No. This tool makes a separate silent caption video. Use an editor or FFmpeg with both files to burn captions into footage."
        ]
      ]
    },
    {
      "q": "Is the MP4 transparent or switchable?",
      "a": [
        [
          "No. It uses a solid black or white background, not an alpha channel or a selectable subtitle track."
        ]
      ]
    },
    {
      "q": "Does it create word-by-word captions or work without an SRT?",
      "a": [
        [
          "No. It renders existing subtitle cues; it does not transcribe speech, create captions from audio or generate word-level karaoke timing. Prepare an SRT file first."
        ]
      ]
    },
    {
      "q": "Does it upload my file?",
      "a": [
        [
          "The tool page says your original SRT stays unchanged and no signup is required, but its converter description does not specify file handling. Check the site's privacy information before using confidential subtitle text."
        ]
      ]
    },
    {
      "q": "Does it work in every browser?",
      "a": [
        [
          "No. It needs compatible H.264 encoding through WebCodecs on HTTPS. Try an updated Chrome or Edge browser."
        ]
      ]
    },
    {
      "q": "Is it free, and do I need an account?",
      "a": [
        [
          "The Free plan needs no signup and allows one video per day, 500 cues and a two-minute timeline. Premium allows unlimited videos and a five-minute timeline."
        ]
      ]
    },
    {
      "q": "How to add srt file to mp4 output here?",
      "a": [
        [
          "If you are working out how to add srt file to mp4 output, upload the srt file above, choose a background and resolution, and render. The tool does not insert srt into mp4 footage you already have; it creates a new silent MP4 with the captions visible on a solid background, which is how to put srt file into mp4 form as a caption-only video."
        ]
      ]
    },
    {
      "q": "Can I merge MP4 and SRT files into my existing video?",
      "a": [
        [
          "Not on this page. It cannot merge mp4 and srt files, combine mp4 and srt files, or combine srt and mp4 files into your original footage. Use a video editor for that job, or render the caption video here and place it over your footage in the editor; keeping mp4 and srt sources separate until that step preserves your originals."
        ]
      ]
    },
    {
      "q": "How to apply srt to mp4 when I need visible captions?",
      "a": [
        [
          "Knowing how to apply srt to mp4 captions here means rendering each cue as visible text so you can add srt subtitles to mp4 output that plays anywhere. That is the practical way to burn in captions for a caption-only clip, rather than relying on a player to load a separate subtitle track."
        ]
      ]
    },
    {
      "q": "How to add captions to a video for free with this tool?",
      "a": [
        [
          "People asking how to add captions to a video often need a shareable clip where the words cannot be switched off. You can add captions here, add captions to videos you prepare as caption-only exports, and add captions to video free of charge within the plan limits. The same workflow lets you add captions to videos free, add captions to video for free, or simply add captions free when a separate caption file would be lost in sharing."
        ]
      ]
    },
    {
      "q": "When is adding subtitles to video free here the right choice?",
      "a": [
        [
          "Adding subtitles to video free here suits previews, social clips, and checking cue timing on a plain background. If you want to add subtitles to videos free as finished footage, render this caption video first and composite it over your original in an editor. Among subtitle tools, this subtitles converter and caption converter page is the one that turns a caption file in SRT subtitle file format into video; use it to convert subtitles when a playable file matters more than a selectable track, and keep the srt converter output beside the source srt file."
        ]
      ]
    },
    {"q": "What is an SRT file, and how does it differ from a VTT file?", "a": [["If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is a plain-text subtitle file with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. On this page you can render the captions as a silent caption-only MP4; keep the original file until the downloaded result has been checked with your video."]]},
    {"q": "Is this a video to script converter?", "a": [["Not by itself: this page works on a subtitle file that already exists. If you need a video to script converter workflow, first generate the transcript in the AI Caption Generator Studio, export the SRT, and then bring that file here for this step. That keeps the spoken words, timings and cue order intact."]]},
  ]
};
