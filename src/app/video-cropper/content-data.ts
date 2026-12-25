// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "A video cropper removes unwanted edges, focuses on a subject, or adapts footage to another screen shape. AENural's free online tool combines preset ratios and pixel controls, letting you preview and export a separate copy."
    ],
    [
      "Use the ",
      {
        "a": "cropper above",
        "href": "#how-to-use-aenurals-video-cropper"
      },
      " to add a video, set the frame, preview the result, and download your cropped copy."
    ],
      [
      "Use this vid cropper when you need to crop an mp4 or another supported format to a different aspect ratio, such as 9:16 for vertical video or 1:1 for a square post."
    ],
  ],
  "sections": [
    {
      "id": "how-to-use-aenurals-video-cropper",
      "heading": "How to use AENural's video cropper",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Add a file, choose a frame, review the settings, and export. Use a preset or enter pixel positions for more control."
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Add your video."
              },
              " Choose or drop an MP4, MOV, M4V, WebM, or MKV file. The browser must be able to decode the video codec inside it."
            ],
            [
              {
                "b": "Set the frame."
              },
              " Select Free, 9:16, 1:1, 4:5, 16:9, or 3:2. Drag the frame over the content you want to keep, or enter its X and Y position."
            ],
            [
              {
                "b": "Preview the crop."
              },
              " Check the displayed crop dimensions, output size, and format. Reset frame restores the full source; Undo returns to an earlier crop."
            ],
            [
              {
                "b": "Export a copy."
              },
              " Keep sound enabled for audio, or switch it off for a silent file. Download the result before closing or reloading the page."
            ]
          ]
        }
      ]
    },
    {
      "id": "choose-the-right-aspect-ratio",
      "heading": "Choose social media aspect ratios",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Video cropper presets speed framing, but subject position should decide where the box sits. Aspect ratio compares width with height; it cannot guarantee every detail fits."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Ratio"
            ],
            [
              "Useful destination"
            ],
            [
              "Framing tip"
            ]
          ],
          "rows": [
            [
              [
                "9:16"
              ],
              [
                "Vertical video for TikTok, Instagram Reels, and YouTube Shorts"
              ],
              [
                "Keep faces, products, and text inside the tall frame."
              ]
            ],
            [
              [
                "1:1"
              ],
              [
                "Square feed posts"
              ],
              [
                "Center the main subject and leave breathing room."
              ]
            ],
            [
              [
                "4:5"
              ],
              [
                "Portrait feed posts"
              ],
              [
                "Use the extra height when a square crop feels tight."
              ]
            ],
            [
              [
                "16:9"
              ],
              [
                "Widescreen video, presentations, and players"
              ],
              [
                "Keep horizontal context when the scene needs it."
              ]
            ],
            [
              [
                "3:2"
              ],
              [
                "General landscape framing"
              ],
              [
                "Choose it when the source does not suit widescreen."
              ]
            ],
            [
              [
                "Free"
              ],
              [
                "A custom shape or exact crop"
              ],
              [
                "Set the box around the content to retain."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Popular uses include turning a landscape clip vertical, creating square or portrait posts, and removing unwanted edges. To crop video to 9:16, move the frame over the subject instead of accepting the center automatically. Set it to 1:1 for a square post or to 4:5 for portrait.\\n\\nUse 9:16 for TikTok, for Instagram Reels, and for YouTube Shorts. YouTube's ",
            {
              "a": "Shorts upload guidance",
              "href": "https://support.google.com/youtube/answer/12779649?hl=en"
            },
            " accepts square or vertical videos."
          ]
        },
        {
          "kind": "p",
          "text": [
            "When posting with captions, check faces, hands, and text after reframing. Burned-in captions can be cut off, so review the ",
            "caption placement guide",
            "."
          ]
        }
      ]
    },
    {
      "id": "cropping-vs-resizing",
      "heading": "Cropping vs resizing: what changes?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Cropping vs resizing is a practical distinction. Cropping removes parts outside the selected frame; resizing changes pixel dimensions and can preserve the full picture by fitting or padding it. Trimming changes the video's duration, not its frame."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Edit"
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
                "Crop"
              ],
              [
                "Removes the edges outside the chosen frame."
              ],
              [
                "You want to focus on a subject or change the visible shape."
              ]
            ],
            [
              [
                "Resize"
              ],
              [
                "Changes output dimensions while retaining the full image when fitted or padded."
              ],
              [
                "You need a particular resolution without cutting off the scene."
              ]
            ],
            [
              [
                "Trim"
              ],
              [
                "Changes the start or end time."
              ],
              [
                "You need a shorter clip, not a different frame."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "Cropping may not meet an upload-size target. Related tools include AENural's ",
            {
              "a": "video compressor",
              "href": "https://aenural.com/video-compressor"
            },
            " for resolution, quality, and file-size changes."
          ]
        }
      ]
    },
    {
      "id": "supported-formats-and-export-limits",
      "heading": "Video cropper features at a glance: formats and export limits",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "You can crop MP4, MOV, M4V, WebM, and MKV files when their codecs are browser-decodable. The extension identifies the container, not necessarily the codec inside it, so two files with the same extension may behave differently. See ",
            {
              "a": "MDN's video codec guide",
              "href": "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Video_codecs"
            },
            " for common browser formats."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Limit"
            ],
            [
              "Free plan"
            ],
            [
              "Premium"
            ]
          ],
          "rows": [
            [
              [
                "Input size"
              ],
              [
                "Up to 100 MB"
              ],
              [
                "Up to 500 MB"
              ]
            ],
            [
              [
                "Input resolution"
              ],
              [
                "Up to 1080p"
              ],
              [
                "Up to 4K"
              ]
            ],
            [
              [
                "Duration"
              ],
              [
                "Up to 20 minutes"
              ],
              [
                "Up to 20 minutes"
              ]
            ],
            [
              [
                "Daily use"
              ],
              [
                "3 videos across AENural video tools"
              ],
              [
                "Unlimited videos"
              ]
            ],
            [
              [
                "Output size"
              ],
              [
                "Up to 256 MB"
              ],
              [
                "Up to 256 MB"
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "The page allows one video track and one audio track. On a PC or Mac, desktop Chrome or Edge are good starting points; hardware performance and browser memory still affect exports. If you crop MOV or crop WebM footage and it will not open, try H.264 MP4. For a smaller result, ",
            {
              "a": "reduce video file size",
              "href": "https://aenural.com/reduce-video-file-size"
            },
            " after cropping."
          ]
        }
      ]
    },
    {
      "id": "picture-quality-sound-and-original-file",
      "heading": "Picture quality, sound, and the original file",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "For video quality and technical encoding, no export is guaranteed without losing quality: AENural re-encodes each crop, so some change is possible. Its bitrate is detail-focused, not lossless. The tool never upscales, and its resolution setting limits the shorter edge."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The Keep sound setting is on by default. Compatible AAC audio in MP4 and Opus audio in WebM can be copied; other supported audio may be converted. If the selected audio cannot be retained, export stops with an error. To export with sound, leave the setting enabled; switch it off for a silent file."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The download is a separate video, not an overwrite of the source. Preview the exported result before sharing it, especially when the crop contains small text, fine detail, or quick movement."
          ]
        }
      ]
    },
    {
      "id": "common-cropping-problems-and-fixes",
      "heading": "Common cropping problems and fixes",
      "blocks": [
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "The subject is cut off."
              },
              " Move the frame and check several moments, not only the opening image. The page does not advertise automatic subject detection or subject tracking, so choose a position that keeps the action visible."
            ],
            [
              {
                "b": "Black bars remain."
              },
              " To remove black bars from a recording, move the crop edges inside them. If a player adds empty space, it is not part of the source file."
            ],
            [
              {
                "b": "The file will not open."
              },
              " Check the codec as well as the extension. Try a current desktop browser and a standard H.264 MP4 if the original uses an unsupported codec."
            ],
            [
              {
                "b": "The export is too large."
              },
              " Cropping changes the frame, not necessarily the bitrate. Re-encoding may produce a larger file than an efficient source, so use compression when size is the main goal."
            ],
            [
              {
                "b": "The crop looks soft."
              },
              " Check crop dimensions before export; a narrow selection contains fewer pixels. On phone screens, inspect the framing at actual viewing size."
            ]
          ]
        }
      ]
    }
,
    {
        "id": "crop-for-the-frame-you-need",
        "heading": "Crop for the frame you need",
        "blocks": [
            {
                "kind": "p",
                "text": [
                    "Cropping changes what appears inside the frame, while resizing changes the pixel dimensions of the whole picture. Choose a preset ratio first, position the frame over the subject, and check faces, captions and product details near the edges before exporting."
                ]
            }
        ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Is it free and without watermark?",
      "a": [
        [
          "The free plan has no sign-up and no watermark. It includes three videos per day across AENural's video tools; Premium removes that limit."
        ]
      ]
    },
    {
      "q": "Does cropping change my original video?",
      "a": [
        [
          "No. The crop creates a separate file and leaves the source unchanged. Download the result before refreshing or closing the page."
        ]
      ]
    },
    {
      "q": "Can I crop MP4, MOV, and WebM files?",
      "a": [
        [
          "Yes, when the browser can decode the codec inside the file. M4V and MKV are also listed as supported input containers."
        ]
      ]
    },
    {
      "q": "Can I export with sound?",
      "a": [
        [
          "Yes. Keep sound is enabled by default. Compatible AAC or Opus audio can be copied, while other supported audio may be converted."
        ]
      ]
    },
    {
      "q": "Is the export lossless?",
      "a": [
        [
          "No. The cropped video is re-encoded, so some quality change is possible. Preview the result and compare it with the original before publishing."
        ]
      ]
    },
    {
      "q": "Are videos processed locally?",
      "a": [
        [
          "The page does not explicitly promise local processing or no uploads. For privacy and security, confirm current handling details before using confidential footage."
        ]
      ]
    },
    {
        "q": "Does cropping also trim or shorten my video?",
        "a": [
            [
                "No. This tool crops the picture area and keeps the full duration; it does not trim, clip or shorten the timeline. If a clip is also too long, trim it in an editor first, then crop the trimmed copy here."
            ]
        ]
    }
  ]
};
