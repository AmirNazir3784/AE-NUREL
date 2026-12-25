// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "AI eye contact can help a recorded presenter look toward the camera when their eyes drift to a script, monitor, or notes. AENural’s browser-based tool adjusts the speaker’s gaze, lets you compare the result, and exports a corrected video."
    ],
    [
      {
        "a": "Open the AI Eye Contact tool",
        "href": "#use-the-tool"
      },
      " to add a clip and review the correction."
    ],
      [
      "This eye contact ai tool applies ai eye contact correction to recorded clips, so a presenter who glanced at notes can appear to look back at the lens."
    ],
  ],
  "sections": [
    {
      "id": "how-ai-eye-contact-correction-works",
      "heading": "AI Eye Contact Correction: How It Works",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "AI gaze correction estimates where a person is looking and changes the eye region so the gaze appears closer to the lens. NVIDIA describes its Maxine model as estimating gaze direction and synthesizing a redirected eye patch; that explains one documented approach, not the technology used by AENural."
          ]
        },
        {
          "kind": "p",
          "text": [
            "It changes apparent eye direction, not head position, lighting, framing, or delivery. It can correct a small glance, but not turn a side profile into a front-facing shot."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Use it to refine recorded footage, not to replace good camera placement. It suits interviews, tutorials, product demos, and other talking head video with a clearly visible speaker."
          ]
        }
      ]
    },
    {
      "id": "use-the-tool",
      "heading": "Use the Tool in Three Steps",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "AENural lists this correction tool for video as free in its ",
            {
              "a": "AI tools directory",
              "href": "https://aenural.com/tools"
            },
            ". The upload panel accepts clips up to 30 seconds and 500 MB, with 4K input supported."
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Add the clip."
              },
              " Choose a file or drag it into the upload area. Begin with a short section where the speaker glances slightly away. A single speaker video is easier to assess than a crowded frame."
            ],
            [
              {
                "b": "Compare the correction."
              },
              " Pause on an off-camera glance and compare original frames with the corrected version. Check that the eyes move toward the lens without changing the expression."
            ],
            [
              {
                "b": "Adjust and export."
              },
              " Start with automatic correction. Lower Correction strength if the gaze looks fixed, or turn off Automatic adjustment and use the vertical and horizontal controls for manual offsets. Choose Original for output up to 4K, then select MP4 or WebM if the browser supports the codec."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "This practical eye-contact correction workflow uses a preview, not a frame count alone. Scrub before downloading, especially around blinks and head movement."
          ]
        }
      ]
    },
    {
      "id": "which-clips-work-best",
      "heading": "Who Can Use This Feature? Which Clips Work Best?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "A suitable clip shows a front-facing speaker with both eyes visible, steady lighting, and a face large enough to inspect. Modest glances are easier to correct than long side looks, steep head turns, or eyes hidden by hair, hands, or glasses glare."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural may leave frames unchanged when it cannot detect one usable face and both open eyes. Blinks, small faces, multiple people, reflections, and steep angles can reduce the number of corrected frames. The guidance recommends one speaker facing forward with enough light to see the eyes."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For side-by-side footage, crop around the person you want to correct. AENural’s ",
            {
              "a": "Video Cropper",
              "href": "https://aenural.com/video-cropper"
            },
            " can isolate one speaker, but it cannot restore hidden eyes or recover detail lost to motion blur."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Good correction software starts with the source footage, not the slider. Fix eye contact in video only when the face stays visible and the gaze shift is small; correction in video is limited by what the camera captured."
          ]
        }
      ]
    },
    {
      "id": "compare-strength",
      "heading": "Compare Strength and Keep the Result Natural",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "AI eye contact correction works best for small gaze shifts, not dramatic changes in eye direction. Start with the lowest strength that makes the speaker appear to look at the lens, then compare the original and corrected frames at normal speed."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Check iris position, eyelids, blinks, glasses edges, and nearby skin. Strong adjustments can soften detail or create artifacts; quick head movements can make the gaze look disconnected. If the eye contact effect changes the person’s expression, reduce the strength or leave that moment untouched."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Test a normal look, a short glance at notes, and a blink or head turn. Keep the original file so you can compare versions. If the correction looks less natural, use a selective cut or record another take."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For eye contact for presentations, place notes near the camera. This shortens the eye movement needed and makes correction less noticeable. Adjust gaze strength with small manual offsets rather than forcing a large direction correction. To correct gaze in video, review the result at full speed."
          ]
        }
      ]
    },
    {
      "id": "export-the-corrected-video",
      "heading": "Export the Corrected Video",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Choose Original when you want to retain the source resolution, up to 4K. Smaller source files are not enlarged, so a 1080p input will not become true 4K simply because you select Original."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Keep sound selected if you want the source audio in the export. MP4 video export and WebM video export depend on codec support in the browser and source file. Test the downloaded file in the player or editor you plan to use, because a file extension alone does not guarantee every editing app supports its codec."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural does not retain HDR, embedded subtitles, or specialist color metadata. If the video needs captions, add or verify them after gaze correction. If the final file is too large to upload or share, use the ",
            {
              "a": "Video Compressor",
              "href": "https://aenural.com/video-compressor"
            },
            " as a separate step and review the compressed result before publishing."
          ]
        }
      ]
    },
    {
      "id": "recorded-vs-live",
      "heading": "Recorded Video Correction vs Live Camera Effects",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Choose file-based correction when the recording already exists and you want to inspect it before export. Live camera effects run during a call or stream."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Workflow"
            ],
            [
              "What it changes"
            ],
            [
              "Best use"
            ]
          ],
          "rows": [
            [
              [
                "AENural file correction"
              ],
              [
                "An uploaded recording that you can compare and export"
              ],
              [
                "Recorded tutorials, interviews, and presentations"
              ]
            ],
            [
              [
                "NVIDIA Broadcast"
              ],
              [
                "A live webcam feed through a virtual camera"
              ],
              [
                "Calls and streams on supported Windows hardware"
              ]
            ],
            [
              [
                "Windows Studio Effects"
              ],
              [
                "A live camera feed on compatible Windows devices with an NPU"
              ],
              [
                "Meetings and live presentations"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "NVIDIA positions Broadcast Eye Contact for video conferencing, while Microsoft documents Windows Studio Effects for compatible NPU devices. Microsoft distinguishes Standard mode, which adjusts a downward gaze toward the screen but not left or right movement, from Teleprompter mode for more active script reading. See ",
            {
              "a": "Microsoft’s Studio Effects documentation",
              "href": "https://learn.microsoft.com/en-us/windows/apps/develop/windows-integration/studio-effects"
            },
            ". These live effects do not replace a tool for correcting a saved file."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For an existing clip, use a video editor or file-based tool that lets you review and export a separate copy. For a live meeting, check your computer’s supported camera effects first."
          ]
        }
      ]
    }
,
    {
        "id": "when-eye-contact-correction-helps",
        "heading": "When eye contact correction helps most",
        "blocks": [
            {
                "kind": "p",
                "text": [
                    "The clearest use for ai video eye contact correction is a talking-head recording where the speaker reads from a script beside the camera. A small gaze shift can be redirected toward the lens; a side profile or a face turned fully away cannot be rebuilt into a front-facing shot."
                ]
            },
            {
                "kind": "p",
                "text": [
                    "Think of it as an ai eye fixer for direction, not for delivery: it changes where the eyes appear to look, not head position, lighting or expression. Used gently, an eye direction changer online free workflow like this one keeps the result natural instead of staring."
                ]
            }
        ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently Asked Questions",
  "faq": [
    {
      "q": "Can it fix two people in one frame?",
      "a": [
        [
          "The tool is designed for one clearly visible speaker. When several faces appear, it may not identify which eyes to adjust. Crop to one speaker before processing, or edit the split-screen layout first."
        ]
      ]
    },
    {
      "q": "Why are some frames left unchanged?",
      "a": [
        [
          "Frames without one usable face and both open eyes may be kept as they are. Blinks, a small face, a steep head angle, multiple speakers, or reflections can make the eyes difficult to track."
        ]
      ]
    },
    {
      "q": "Can I keep 4K resolution and sound?",
      "a": [
        [
          "Yes. Choose Original for output up to 4K and leave Keep sound selected. Smaller source video is not upscaled."
        ]
      ]
    },
    {
      "q": "Which formats can I export?",
      "a": [
        [
          "MP4 and WebM are available depending on codec support. If one format fails, try the other supported option or check whether your browser can decode the source video."
        ]
      ]
    },
    {
      "q": "What if the gaze looks unnatural?",
      "a": [
        [
          "Reduce Correction strength and adjust gaze strength in small increments, comparing several frames rather than one still image. Use the manual horizontal and vertical controls, or turn off automatic adjustment to set the offsets yourself."
        ]
      ]
    },
    {
        "q": "Can I fix eye contact in video after recording?",
        "a": [
            [
                "Yes, that is what this page is for. Add the recorded clip, adjust the correction strength, compare frames at full speed, and export a corrected copy; the original recording stays unchanged."
            ]
        ]
    },
    {
        "q": "Is this ai eye contact correction online free to use?",
        "a": [
            [
                "AENural lists this correction tool for video as free, and it runs in the browser without installing an editor. As an eye contact ai free option it suits short presenter clips where the face stays clearly visible."
            ]
        ]
    },
    {
        "q": "Will eyes to camera ai free correction work on a photo?",
        "a": [
            [
                "No. This tool corrects recorded video and exports a video file; it is not a photo editor. For the most natural result, start with footage where the speaker already faces roughly toward the camera."
            ]
        ]
    }
  ]
};
