// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "AENural’s video compressor creates a smaller copy of a large clip for sharing, uploading or storage. Add an MP4, MOV, M4V, WebM or MKV file, adjust its output settings, then preview the result before downloading. Your original stays unchanged."
    ],
    [
      "To get started, ",
      {
        "a": "follow these three steps",
        "href": "#using-aenurals-tool"
      },
      ": add a supported file, choose settings, then compare and download the new copy."
    ],
      [
      "Use it as a free video compressor online when a clip is too large to upload, email or store: set a target size in MB, compare the smaller copy with the original, then download it."
    ],
  ],
  "sections": [
    {
      "id": "using-aenurals-tool",
      "heading": "Using AENural’s tool",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Add a video."
              },
              " Choose a file or drag it into the workspace. The listed formats work when your browser supports the codec inside the file."
            ],
            [
              {
                "b": "Choose settings."
              },
              " Select quality, resolution, a target size in MB if needed, and whether to keep sound. Keep the source dimensions when detail matters more than the smallest file."
            ],
            [
              {
                "b": "Compress and review."
              },
              " Start the export, compare the compressed copy with the original, then download it if the picture and audio look right."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "If the framing needs work, use AENural’s ",
            {
              "a": "video cropper",
              "href": "https://aenural.com/video-cropper"
            },
            " before exporting. Cropping changes what appears inside the frame; resizing changes its pixel dimensions. The compressor page does not list a trim control, so shorten clips in an editor first if the full duration is unnecessary."
          ]
        }
      ]
    },
    {
      "id": "how-video-compression-changes-file-size",
      "heading": "How video compression changes file size",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Compression re-encodes a video's visual data to use fewer bits while keeping it watchable. File size depends on duration, bitrate, resolution, frame rate, codec and scene complexity."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Bitrate is the amount of data used for each second of video. Higher bitrates usually preserve more detail but create larger files; lower bitrates reduce size and can introduce softness or blocking. MDN’s ",
            {
              "a": "video codec guide",
              "href": "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Video_codecs"
            },
            " explains this quality-size trade-off and the effect of resolution and frame rate."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Simple talking-head footage may shrink more easily than sports, film grain or busy screen recordings. Already compressed footage may save little space or even grow after another encode."
          ]
        }
      ]
    },
    {
      "id": "video-compressor-settings-explained",
      "heading": "Video compressor settings explained",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Video compressor settings should match the destination and the detail viewers need. For a strict upload ceiling, choose ",
            {
              "b": "Target a size"
            },
            " and enter a budget in MB. AENural reserves room for audio and container information, measures the exported file, and can make a second pass at a lower bitrate if the first result is too large."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Treat the target as a maximum, not a promise of an exact file size. If the clip cannot fit at acceptable quality, the tool explains what to change instead of marking an oversized export as successful. The dedicated target-size control is more flexible than fixed platform presets when compressing for a specific platform: enter the maximum shown by the destination. For a strict 10 MB requirement, use the dedicated ",
            {
              "a": "10 MB compression tool",
              "href": "https://aenural.com/compress-video-to-10mb"
            },
            "."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Goal"
            ],
            [
              "Setting to try"
            ],
            [
              "Trade-off"
            ]
          ],
          "rows": [
            [
              [
                "Preserve detail"
              ],
              [
                "Higher quality and source resolution"
              ],
              [
                "The file may remain larger."
              ]
            ],
            [
              [
                "Meet a file-size cap"
              ],
              [
                "Target a size in MB"
              ],
              [
                "Lower bitrate can soften detail."
              ]
            ],
            [
              [
                "Reduce pixel count"
              ],
              [
                "Choose a lower resolution"
              ],
              [
                "Fine text and edges may be less clear."
              ]
            ],
            [
              [
                "Create a silent copy"
              ],
              [
                "Turn off Keep sound"
              ],
              [
                "The exported video has no audio."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Keep sound enabled when speech, music or ambient audio belongs in the final file. ",
            {
              "b": "Keep sound"
            },
            " is selected by default. Compatible AAC audio in MP4 or Opus audio in WebM can be copied without re-encoding; other supported audio may be converted to the output format."
          ]
        }
      ]
    },
    {
      "id": "supported-formats-browsers-and-file-limits",
      "heading": "Supported formats, browsers and file limits",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "A file extension does not guarantee codec support. The browser must decode the source and encode the output; an MP4 containing HEVC or AV1 may behave differently from one containing H.264. Updated desktop Chrome or Edge is a sensible starting point, and AENural checks support before processing. Codec support and available memory vary by browser and device, so the page does not promise that every phone or browser will handle every file."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Format or plan"
            ],
            [
              "Current details"
            ]
          ],
          "rows": [
            [
              [
                "MP4, MOV, M4V, WebM, MKV"
              ],
              [
                "Accepted when the browser supports the contained video codec."
              ]
            ],
            [
              [
                "Output"
              ],
              [
                "Choose MP4 or WebM in the tool settings."
              ]
            ],
            [
              [
                "AVI and ProRes"
              ],
              [
                "Not promised by the current tool page."
              ]
            ],
            [
              [
                "Free"
              ],
              [
                "3 videos per day across AENural video tools, up to 100 MB per input and 1080p."
              ]
            ],
            [
              [
                "Premium"
              ],
              [
                "Unlimited videos, inputs up to 500 MB and 4K with the best quality mode."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "The page also lists a 20-minute duration limit, one video track and at most one audio track. Output is capped at 256 MB for browser memory safety, so the 500 MB input allowance does not mean a 500 MB export is available."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For codec context, MDN identifies H.264 as a widely supported choice for MP4, while VP9 and AV1 are commonly paired with WebM. The container name alone does not tell you which video stream is inside the file."
          ]
        }
      ]
    },
    {
      "id": "get-a-smaller-file-without-sacrificing-important-detail",
      "heading": "Get a smaller file without sacrificing important detail",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Start with higher quality and the source resolution. If the export exceeds your budget, lower the resolution or quality and compare the same frame. Do not downscale by habit: if the target is already achievable, reducing resolution discards detail without a useful size saving."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Check small interface labels, slides, subtitles and product details after compression. Burned-in text is part of the picture, so it can soften when the video is scaled or heavily compressed."
          ]
        }
      ]
    },
    {
      "id": "audio-subtitles-and-the-original-file",
      "heading": "Audio, subtitles and the original file",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The tool checks the timeline, aspect ratio and selected audio after export. It supports one video track and at most one audio track. If the browser cannot retain sound, processing stops and suggests another format or intentional muting."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Embedded subtitles, descriptive metadata and specialist HDR or colour workflows are not guaranteed to survive. Keep separate SRT or VTT files alongside the video. AENural’s ",
            {
              "a": "caption readability guide",
              "href": "https://aenural.com/blog/compress-captioned-video-readable-text"
            },
            " explains how to inspect burned-in text and subtitle sidecars."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The export is separate, so the source file is not overwritten. Preview and download the compressed copy before leaving the page because reloading clears the workspace. The current page describes choosing and exporting a video; it does not advertise a batch queue or ZIP export."
          ]
        }
      ]
    }
,
    {
        "id": "common-video-compression-jobs",
        "heading": "Common video compression jobs",
        "blocks": [
            {
                "kind": "p",
                "text": [
                    "Because it runs in your browser, AENural also works as an online file compressor for supported video files. It is a video tool, not a general compressor for documents, archives or images, so check the format and codec notes above before you start."
                ]
            },
            {
                "kind": "p",
                "text": [
                    "For messaging apps with strict upload caps, compress video for text message delivery by entering a target size in MB instead of guessing a quality level. If you are working out how to send video to text message threads without the upload failing, export the smaller copy first, preview it, and send that file."
                ]
            },
            {
                "kind": "p",
                "text": [
                    "The same approach covers how to shrink movie files for storage: lower the bitrate through a size target first, keep the source resolution while detail still matters, and only reduce resolution if the file still will not fit."
                ]
            }
        ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Can I compress a video to an exact file size?",
      "a": [
        [
          "Enter a budget in MB with ",
          {
            "b": "Target a size"
          },
          ". The tool accounts for audio and container space, checks the actual output and may retry at a lower bitrate. If it still cannot fit, it tells you what to adjust rather than marking an oversized file as successful."
        ]
      ]
    },
    {
      "q": "Why will an MP4 file not open?",
      "a": [
        [
          "MP4 is a container, not a guarantee that its codec is supported. A file with an unsupported stream can fail even when its extension is listed. Try an updated desktop browser or prepare the source in a compatible format."
        ]
      ]
    },
    {
      "q": "Does compression always preserve the original quality?",
      "a": [
        [
          "No. Most web compression is lossy, so some detail is traded for a smaller file. Adobe’s ",
          {
            "a": "compression tips",
            "href": "https://helpx.adobe.com/ph_il/media-encoder/desktop/encoding-quick-start-and-basics/compression-tips.html"
          },
          " warn that repeated re-encoding can reduce quality or create a larger file."
        ]
      ]
    },
    {
      "q": "Does the export have a watermark, and is processing local?",
      "a": [
        [
          "AENural states that exports have no watermark. Its privacy page describes subtitle tools and saved caption projects, but not the video tool’s file-transfer path. Review the current policy before uploading confidential footage; browser-based does not necessarily mean local-only."
        ]
      ]
    },
    {
        "q": "Can I compress video file online free?",
        "a": [
            [
                "Yes, within the free limits listed above: 3 videos per day across AENural video tools, up to 100 MB per input and 1080p. Premium raises the input limit to 500 MB and allows 4K."
            ]
        ]
    },
    {
        "q": "What if I need an extreme video compressor for a very small target?",
        "a": [
            [
                "Set a small target size in MB and preview the result carefully. Very small targets mean a much lower bitrate, so detail and burned-in text can soften; if the clip cannot fit at acceptable quality, the tool explains what to change instead of calling an oversized export a success."
            ]
        ]
    },
    {"q": "Can I shorten video file size here?", "a": [["Yes, if by shorten video you mean make the file smaller in MB: set a target size in MB and preview the smaller copy. Compression reduces bitrate and file size, but it does not trim the duration or remove scenes, so the video stays the same length."]]},
  ]
};
