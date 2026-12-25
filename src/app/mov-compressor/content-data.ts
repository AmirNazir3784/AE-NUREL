// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "AENural's MOV compressor creates a smaller H.264 MP4 from a supported MOV recording. Use it when an iPhone or QuickTime clip is too large to send, upload or share. The original stays unchanged, and you can keep sound, preview the result and download a separate copy. The free tool requires no signup."
    ],
    [
      "Start with ",
      {
        "a": "a supported MOV video",
        "href": "#how-to-use-the-mov-compressor"
      },
      ", choose quality, size and sound settings, then preview the MP4 before downloading."
    ],
      [
      "As an online mov compressor, it lets you compress mov recordings in the browser and download a smaller H.264 MP4 copy, with the original file left untouched."
    ],
  ],
  "sections": [
    {
      "id": "how-to-use-the-mov-compressor",
      "heading": "How to Use the MOV Compressor",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "To compress MOV to MP4, use the upload area and follow these three steps."
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Add the file."
              },
              " Choose a ",
              {
                "code": ".mov"
              },
              " recording or drag it into the upload area. Free supports compatible files up to 100 MB, 1080p and 20 minutes; Premium supports up to 500 MB and 4K input."
            ],
            [
              {
                "b": "Choose settings."
              },
              " Select the quality and size for your destination. Keep sound enabled for speech, music or narration. Turn it off for a silent clip if you do not need an audio track."
            ],
            [
              {
                "b": "Preview and download."
              },
              " Play the H.264 MP4 and check its picture, orientation and sound. Compare the output size with the original before saving."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "The download is a separate sharing copy, not a replacement for your source. Keep the original MOV as your master if you may edit it again."
          ]
        }
      ]
    },
    {
      "id": "why-mov-files-get-large",
      "heading": "Why MOV Files Get Large",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "QuickTime MOV files use a container that can hold video, audio and other media data. The ",
            {
              "code": ".mov"
            },
            " extension does not identify one specific codec, so two recordings can have different sizes and compatibility. An iPhone video, screen recording and camera export may all use MOV while containing different streams."
          ]
        },
        {
          "kind": "p",
          "text": [
            "File size depends on duration, video bitrate, video resolution, frame rate, image detail and audio. A long 4K clip usually needs more data than a short 1080p recording because each frame contains more pixels. Fast movement, fine textures and visual noise can also require more data than a simple talking-head shot."
          ]
        },
        {
          "kind": "p",
          "text": [
            "MOV compressor output becomes smaller only when the new encoding uses less data than the source. Renaming ",
            {
              "code": ".mov"
            },
            " to ",
            {
              "code": ".mp4"
            },
            " does not compress the video or reduce its bytes; it only changes the filename extension. For other ways to ",
            {
              "a": "reduce video file size",
              "href": "https://aenural.com/reduce-video-file-size"
            },
            ", focus on duration, resolution and encoding quality."
          ]
        }
      ]
    },
    {
      "id": "choose-settings-to-reduce-mov-file-size",
      "heading": "Choose Settings to Reduce MOV File Size",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Choose settings based on where the clip will be watched. A client review needs more detail than a quick reference video in a chat, so the smallest export is not always best."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Goal"
            ],
            [
              "Setting to consider"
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
                "Higher quality and source dimensions"
              ],
              [
                "The MP4 may remain large"
              ]
            ],
            [
              [
                "Share on phones or forms"
              ],
              [
                "Start with balanced quality"
              ],
              [
                "Smaller output, with some re-encoding loss"
              ]
            ],
            [
              [
                "Meet an upload cap"
              ],
              [
                "Reduce quality or output size"
              ],
              [
                "Fine detail may become less clear"
              ]
            ],
            [
              [
                "Export a silent clip"
              ],
              [
                "Turn off sound if it is not needed"
              ],
              [
                "No audio track in the MP4"
              ]
            ]
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "Precision Controls for Compressing Apple MOV Files",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "The precision controls here are simple: choose quality, size and sound rather than entering a manual bitrate or CRF value. Lower quality generally reduces file size but can soften text, edges and movement. Two clips with the same duration and resolution can still produce different sizes because complex scenes need more bitrate than simple scenes."
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "Lowering video resolution reduces the number of pixels in each frame. Keep the source dimensions when small text matters; choose a lower resolution for a quick viewing copy. Apple also recommends exporting at a lower resolution when a video needs to be smaller."
                  ]
                }
              ]
            },
            {
              "title": "Which setting should I pick?",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Start with balanced quality for everyday sharing. Choose higher quality when fine detail matters, or a smaller size when an upload cap is strict. Preview the result before using it."
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "Keep sound in MP4 output when dialogue, music or narration matters. The tool supports one video track and at most one audio track, not a project with several separate sound streams."
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "If your source is already MP4, use AENural's ",
                    {
                      "a": "compress MP4 files",
                      "href": "https://aenural.com/compress-mp4"
                    },
                    " tool instead."
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "supported-mov-files-and-output-limits",
      "heading": "Supported MOV Files and Output Limits",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Not every ",
            {
              "code": ".mov"
            },
            " file can be processed. MOV is a container; H.264, HEVC and ProRes are examples of codecs that may be inside it. This tool accepts only files the browser can decode. HEVC support varies by browser and device, and ProRes is not supported."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The page lists an overall ceiling of 500 MB, 20 minutes and 4K. Its plan details specify Free at 100 MB, 1080p and 20 minutes, and Premium at 500 MB and 4K. Multi-gigabyte MOV files are outside that limit."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Important limitations to check:"
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              "Only one video track and at most one audio track are supported. Files with extra tracks are rejected."
            ],
            [
              "The MP4 copy does not preserve transparency, HDR, embedded subtitles or specialist color and editing metadata."
            ],
            [
              "Unsupported codecs stop with a clear message instead of producing an unreadable export."
            ]
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "Secure Online MOV Compression",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "The page confirms that no signup is required, but it does not state that processing is local or that files never leave your device. Local WebCodecs compression and cloud video processing are different privacy models; a browser interface alone is not a no-upload guarantee. Check how uploads are handled before sending sensitive footage. The page also does not promise instant compression; encoding time depends on the clip and device."
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "why-the-tool-creates-an-mp4-copy",
      "heading": "Why the Tool Creates an MP4 Copy",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The tool converts MOV to MP4, not AVI. Its output is an H.264 MP4 sharing copy, a combination widely used across browsers, operating systems and consumer devices. MP4 describes how media is packaged, while H.264 describes how the video is encoded."
          ]
        },
        {
          "kind": "p",
          "text": [
            "There is no single recommended target file size by platform. Personal Gmail accounts have a 25 MB total attachment limit; if the finished video is still too large, Gmail recommends sending it through Google Drive instead."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The aim is to create smaller MP4 files for review or delivery, not replace a full-quality edit master. The output size depends on the source and selected settings, so a smaller result is not guaranteed. Compare it with the original and keep whichever version suits the task."
          ]
        }
      ]
    }
,
    {
        "id": "mov-file-compression-in-practice",
        "heading": "MOV file compression in practice",
        "blocks": [
            {
                "kind": "p",
                "text": [
                    "Good mov file compression starts with a size target rather than a guess. When you compress .mov files from a phone or camera, the source bitrate is often far higher than a chat or upload limit allows, so entering a budget in MB lets the export trade bitrate for bytes in a controlled way."
                ]
            },
            {
                "kind": "p",
                "text": [
                    "Compressing a mov does not change its duration or framing; it re-encodes the picture and sound into a smaller MP4. If you only need to compress an mov file for one upload, keep the source resolution first and lower it only if the target cannot be met at acceptable quality."
                ]
            }
        ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently Asked Questions",
  "faq": [
    {
      "q": "Will the compressed file still be MOV?",
      "a": [
        [
          "No. The tool creates an H.264 MP4 sharing copy. Your original MOV is not overwritten."
        ]
      ]
    },
    {
      "q": "Does every iPhone or QuickTime MOV work?",
      "a": [
        [
          "No. The browser must decode the codecs inside the file. HEVC support varies, and ProRes is not supported."
        ]
      ]
    },
    {
      "q": "Can I compress a 4K MOV?",
      "a": [
        [
          "Premium supports compatible 4K MOV files up to 500 MB. Free is limited to 1080p and 100 MB, with a 20-minute duration limit."
        ]
      ]
    },
    {
      "q": "Can I keep multiple audio tracks or subtitles?",
      "a": [
        [
          "No. Only one audio track is supported, and embedded subtitle tracks are not preserved. Files with extra tracks are rejected."
        ]
      ]
    },
    {
      "q": "Does the MOV compressor always create a smaller file?",
      "a": [
        [
          "No. The result depends on the source codec, quality and resolution. If the MP4 is not smaller, try another setting or keep the original."
        ]
      ]
    },
    {
        "q": "Can I compress mov file free with this tool?",
        "a": [
            [
                "Yes. As a free mov file compressor within the free limits, it supports compatible files up to 100 MB, 1080p and 20 minutes, with no signup. Premium raises the input limit to 500 MB and supports 4K input."
            ]
        ]
    },
    {
        "q": "How to compress a mov file on mac without installing software?",
        "a": [
            [
                "Open this page in an updated Mac browser, add the MOV file, and set a target size in MB. The export is an MP4 copy, so check that the receiving app accepts MP4 before you share it."
            ]
        ]
    },
    {
        "q": "What does .mov compression change, and what stays the same?",
        "a": [
            [
                "Mov compression lowers the bitrate, and optionally the resolution, so the copy takes fewer bytes. The duration, framing and selected sound stay in place, while the original MOV file is never overwritten."
            ]
        ]
    },
    {"q": "Can I shorten video file size here?", "a": [["Yes, if by shorten video you mean make the file smaller in MB: turn a large MOV into a smaller shareable copy. Compression reduces bitrate and file size, but it does not trim the duration or remove scenes, so the video stays the same length."]]},
  ]
};
