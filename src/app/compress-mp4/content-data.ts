// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "Compress MP4 online free with AENural when a clip is too large for a form, message or shared folder. If you need an MP4 compressor online, the tool creates H.264 output with quality controls, a file size target and sound settings. It accepts MP4, M4V, MOV, WebM and MKV inputs."
    ],
    [
      {
        "a": "Jump to the three-step workflow",
        "href": "#how-to-compress-mp4"
      },
      " to see how to add a file, choose settings, and save the result."
    ],
      [
      "If you are learning how to compress mp4 video to smaller size, start with a file-size target rather than guessing: this mp4 compressor lets you online compress mp4 files in the browser and compare the copy before downloading."
    ],
  ],
  "sections": [
    {
      "id": "how-to-compress-mp4",
      "heading": "How to compress MP4 with AENural",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Follow these three steps: add the source, adjust the result, then inspect the export. The page lists up to 500 MB, 20 minutes and 4K input; its FAQ says Free plan inputs are limited to 1080p, while Premium can keep supported 4K source dimensions."
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Add a video."
              },
              " Choose a file or drag it into the upload area. Supported formats are MP4, M4V, MOV, WebM and MKV."
            ],
            [
              {
                "b": "Choose settings."
              },
              " Set quality or a size preference, then decide whether to keep sound. Match the file size target to the destination limit."
            ],
            [
              {
                "b": "Preview and download."
              },
              " Check picture, duration, aspect ratio and selected sound before saving."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "The export is a separate copy, so keep the source until you have checked the result."
          ]
        }
      ]
    },
    {
      "id": "choose-quality-or-size",
      "heading": "Choose quality controls or a file size target",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Which setting should I pick? Use quality controls when appearance matters more than exact megabytes. Choose a file size target when a form or messaging service has a strict ceiling."
          ]
        },
        {
          "kind": "p",
          "text": [
            "A tight limit can require a lower bitrate, smaller resolution or less audio data. For talking-head footage, protect facial detail; for screen recordings, check small interface text before reducing resolution. Decide what viewers must see and hear, then choose the settings around that priority."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Setting"
            ],
            [
              "What it prioritizes"
            ],
            [
              "When to use it"
            ]
          ],
          "rows": [
            [
              [
                "Quality"
              ],
              [
                "Visual detail and a consistent look"
              ],
              [
                "Keep a finished clip looking clean when no exact size is required."
              ]
            ],
            [
              [
                "File size target"
              ],
              [
                "A specific output budget in MB"
              ],
              [
                "Prepare a file for a form, email or upload limit."
              ]
            ],
            [
              [
                "Resolution settings"
              ],
              [
                "Fewer pixels in each frame"
              ],
              [
                "Reduce a large 4K or 1080p source for phone viewing."
              ]
            ],
            [
              [
                "Sound settings"
              ],
              [
                "Keeping or removing the audio track"
              ],
              [
                "Keep sound for speech or music; disable it only for a clip that can be silent."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "If you need to get a clip to 10 MB, use the dedicated ",
            {
              "a": "10 MB compressor",
              "href": "https://aenural.com/compress-video-to-10mb"
            },
            ". If the destination accepts more, allow extra room for detail."
          ]
        }
      ]
    },
    {
      "id": "what-affects-file-size",
      "heading": "What affects an MP4 file size?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Compress MP4 means re-encoding the media, not changing its filename. File size depends on bitrate, resolution, duration, scene motion and audio. Bitrate settings control data per second: reducing the rate can reduce file size but may remove detail."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Resolution changes the pixels in every frame. Moving from 4K to 1080p or 720p can save space, but small text and fine edges may become harder to read. A static slide usually needs less data than fast motion or grainy low-light footage."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Duration matters at a fixed size target: a two-minute clip has less data per second than a 20-second clip. If the picture becomes too soft, raise the target, lower resolution, trim unused footage or remove audio only when it adds no value."
          ]
        }
      ]
    },
    {
      "id": "formats-codecs-browser-compatibility",
      "heading": "Formats, codecs and browser compatibility",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "MP4 is a container, not a codec. It can hold video and audio streams encoded in different ways, so two .mp4 files may not behave alike. AENural exports H.264 video; compatible AAC audio is retained, while other supported audio may be converted to AAC."
          ]
        },
        {
          "kind": "p",
          "text": [
            "HEVC or AV1 video inside an MP4 works only if the browser can decode that codec. The tool checks support before processing, because a file extension alone does not guarantee compatibility. If a file is rejected, try a compatible browser or export H.264 from your editor."
          ]
        },
        {
          "kind": "p",
          "text": [
            "H.264 is a practical choice for broad playback compatibility. Other codecs can compress more efficiently, but support varies by browser, operating system and player."
          ]
        }
      ]
    },
    {
      "id": "what-export-preserves",
      "heading": "What the export preserves",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "AENural checks duration, aspect ratio and selected sound after export. Embedded subtitles, HDR and specialist metadata are not preserved, so keep the original for editing or archiving."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Burned-in captions are part of the picture; selectable subtitle tracks are separate data. Lower resolution can blur small text. Review the ",
            {
              "a": "captioned-video guide",
              "href": "https://aenural.com/blog/compress-captioned-video-readable-text"
            },
            " before shrinking a subtitle-heavy clip."
          ]
        }
      ]
    },
    {
      "id": "where-smaller-mp4-helps",
      "heading": "Where a smaller MP4 helps",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "A smaller file is easier to attach, upload, send or store. Use the tool to shrink video files when an upload cap is the main obstacle."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Smaller exports can reduce upload time. For WhatsApp, use the ",
            {
              "a": "WhatsApp video tool",
              "href": "https://aenural.com/compress-video-for-whatsapp"
            },
            " and set the budget according to the limit shown in your app, since limits can vary by delivery method. For long-term storage, keep a high-quality master rather than choosing the smallest possible file. A desktop encoder is more suitable when you need detailed control over tracks, chapters or archival settings."
          ]
        }
      ]
    },
    {
      "id": "check-result-before-sharing",
      "heading": "Check the result before sharing",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "A smaller file is useful only if it still works for its destination. Before sending the export, check these details:"
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "File size:"
              },
              " confirm the downloaded file is below the limit, not just the estimated target."
            ],
            [
              {
                "b": "Picture:"
              },
              " watch a section with motion, faces or small text at normal playback size."
            ],
            [
              {
                "b": "Sound:"
              },
              " listen to dialogue and music, especially near the beginning and end."
            ],
            [
              {
                "b": "Playback:"
              },
              " open the saved MP4 in the app or browser your recipient is likely to use."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "If the clip is for a client, course or public post, keep the original alongside the compressed copy. That gives you a clean source if you need to export again with different quality controls."
          ]
        }
      ]
    }
,
    {
        "id": "compressing-one-mp4",
        "heading": "Compressing one MP4 at a time",
        "blocks": [
            {
                "kind": "p",
                "text": [
                    "When you need to compress an mp4 for a single upload, add the file, set a target size in MB or a quality level, and preview the export. The original stays unchanged, so you can try a second pass with different settings if the first copy is still too large or looks too soft."
                ]
            }
        ]
    }
  ],
  "faqId": "troubleshooting-faqs",
  "faqHeading": "Troubleshooting and frequently asked questions",
  "faq": [
    {
      "q": "Why is the compressed file larger?",
      "a": [
        [
          "An efficient source may have little room to shrink, and re-encoding can produce a larger file. AENural reports the measured result and warns when it grows. Try a lower resolution or smaller target, then compare it with the original."
        ]
      ]
    },
    {
      "q": "Can I compress a video without losing quality?",
      "a": [
        [
          "No setting can guarantee zero quality loss after re-encoding. A high-quality setting and original resolution help retain detail, but the result depends on the source and bitrate. Check faces, motion and small text in the preview."
        ]
      ]
    },
    {
      "q": "Can I keep 4K resolution?",
      "a": [
        [
          "Premium users can choose Keep source size for supported 4K files; Free plan inputs are limited to 1080p. Lower output resolution saves space but retains less detail."
        ]
      ]
    },
    {
      "q": "Is video processing local to my browser?",
      "a": [
        [
          "The page states free access with no signup; watermark status and video processing location are not specified. Its Privacy page describes subtitle tools, not this video workflow, so do not treat it as a guarantee that video files never leave your device. Review the current privacy information before selecting confidential footage."
        ]
      ]
    },
    {
      "q": "How much smaller will the file get?",
      "a": [
        [
          "There is no fixed reduction percentage. A source with a high bitrate may shrink substantially, while an already efficient MP4 may barely change or grow after re-encoding. Compare the measured result with the original instead of assuming every export will be smaller."
        ]
      ]
    },
    {
      "q": "Does it support batch compression?",
      "a": [
        [
          "The current page describes adding one video and does not advertise batch processing. Use separate runs unless the live interface displays a multi-file option."
        ]
      ]
    },
    {
        "q": "How to shorten an mp4 — will compression do it?",
        "a": [
            [
                "No. Compression reduces the file size, not the duration, so the exported MP4 keeps the full timeline. If you need a shorter clip as well as a smaller file, trim it in an editor first, then compress the trimmed copy here."
            ]
        ]
    },
    {"q": "Can I shorten video file size here?", "a": [["Yes, if by shorten video you mean make the file smaller in MB: reduce an MP4 while keeping the full timeline. Compression reduces bitrate and file size, but it does not trim the duration or remove scenes, so the video stays the same length."]]},
  ]
};
