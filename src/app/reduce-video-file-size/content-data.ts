// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "Large recordings can be difficult to email, upload, or store. If you need to reduce video file size, compression creates a smaller copy while leaving the original available."
    ],
    [
      {
        "a": "Open the video size reducer",
        "href": "#how-to-reduce-video-file-size-online"
      },
      " to follow the upload, settings, and download process."
    ],
      [
      "Think of it as a video file size shrinker for the moments an upload or attachment limit gets in the way, including how to reduce video size for email without cutting the clip shorter."
    ],
  ],
  "sections": [
    {
      "id": "how-to-reduce-video-file-size-online",
      "heading": "How to reduce video file size online",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The Aenural tool lets you compress video online without installing an editor. Add an MP4, M4V, MOV, WebM, or MKV file, choose the quality, size, and sound settings, then preview the result before downloading it."
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Add your video."
              },
              " Select a file from your device or drag it into the upload area. Check that the clip is in a supported format and within the size and duration limits shown on the page."
            ],
            [
              {
                "b": "Choose the settings."
              },
              " Select a quality or size option that suits the destination. Keep the sound if people need to hear the recording, or remove audio that adds no value."
            ],
            [
              {
                "b": "Preview and download."
              },
              " Play the compressed copy, check that speech and important details remain clear, and download it only when the result looks right. Your original file is preserved."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "The duration limit is 20 minutes. Free supports inputs up to 100 MB and 1080p, with three videos per day across Aenural's video tools. Premium supports up to 500 MB and 4K. Free accepts one video track and up to one audio track; output is capped at 256 MB."
          ]
        }
      ]
    },
    {
      "id": "video-compression-settings",
      "heading": "Which compression settings should you choose?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Reduce video file size by adjusting the settings that contribute most to the final data. Choose according to clip length, motion, destination, and detail."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Setting"
            ],
            [
              "What it changes"
            ],
            [
              "Practical choice"
            ]
          ],
          "rows": [
            [
              [
                "Bitrate"
              ],
              [
                "Data used for each second of video"
              ],
              [
                "Lower it gradually; fast action and detailed scenes need more data."
              ]
            ],
            [
              [
                "Resolution"
              ],
              [
                "Number of pixels in each frame"
              ],
              [
                "Use 720p for many phone and chat uses; keep 1080p when fine detail matters."
              ]
            ],
            [
              [
                "Frame rate"
              ],
              [
                "Frames shown each second"
              ],
              [
                "Keep the recorded frame rate for smooth motion; reduce it only when the destination allows it."
              ]
            ],
            [
              [
                "Audio"
              ],
              [
                "Sound data in the file"
              ],
              [
                "Keep speech or music; remove an unnecessary track to save space."
              ]
            ],
            [
              [
                "Format"
              ],
              [
                "The container and encoding used for playback"
              ],
              [
                "Choose MP4 or WebM based on destination compatibility. Renaming an extension does not re-encode a file."
              ]
            ]
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "What decides how small it gets",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Duration, bitrate, resolution, frame rate, sound, and scene complexity all affect the result. Talking-head clips and static screen recordings often compress better than sports, concerts, or busy scenes. Fine text, grain, and fast movement need more data, so check a preview before choosing the smallest setting."
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "choose-a-target-size",
      "heading": "Choose a size for email, messaging, or uploads",
      "blocks": [
        {
          "kind": "cards",
          "items": [
            {
              "title": "Hitting a size limit: the arithmetic",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Estimate size with ",
                    {
                      "b": "MB ≈ total bitrate in Mbps × seconds ÷ 8"
                    },
                    ". A 60-second clip with a 25 MB budget needs about 3.3 Mbps total before audio and container overhead, so leave a margin below strict limits. A long clip has fewer bits per second than a short clip at the same total size, so a 10 MB limit may require lower resolution or less detail."
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "Start with the recipient's current upload limit and aim slightly below it. As of December 2026, personal Gmail allows attachments up to 25 MB; larger files can be sent through Drive. Work and school limits may differ. See ",
                    {
                      "a": "Gmail attachment guidance",
                      "href": "https://support.google.com/mail/answer/6584?hl=en"
                    },
                    "."
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "For email, a short clip may fit after a modest bitrate reduction. For WhatsApp or a form, leave room under the stated limit. To compress video to 10 MB, use the ",
                    {
                      "a": "10 MB video tool",
                      "href": "https://aenural.com/compress-video-to-10mb"
                    },
                    "."
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "If you need a copy for Discord, check the current account limit first. For a sharp full-length video, sharing a cloud link may be better than forcing it into a very small attachment."
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "online-or-desktop-compression",
      "heading": "Online compressor or desktop software?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "An online compressor suits a quick file without installing software. Desktop software such as HandBrake is better for large archives, batch jobs, offline work, or detailed encoding control. See HandBrake's ",
            {
              "a": "official quality guide",
              "href": "https://handbrake.fr/docs/en/latest/workflow/adjust-quality.html"
            },
            " for its quality controls."
          ]
        },
        {
          "kind": "cards",
          "items": [
            {
              "title": "What separates a good compressor from a bad one",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Judge the output by three things: whether it stays clear, whether it meets the size limit, and how long processing takes. A tool that reaches a tiny size but makes text unreadable has not solved the problem."
                  ]
                }
              ]
            },
            {
              "title": "Privacy and security considerations",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Online services handle files differently. Check the provider's privacy terms and retention policy before uploading private, client, or work footage; use local desktop software when the file must stay on your device."
                  ]
                },
                {
                  "kind": "table",
                  "head": [
                    [
                      "Option"
                    ],
                    [
                      "Best for"
                    ],
                    [
                      "Trade-off"
                    ]
                  ],
                  "rows": [
                    [
                      [
                        "Online tool"
                      ],
                      [
                        "A quick copy for email, messaging, or a form"
                      ],
                      [
                        "Check the service's file limits and privacy terms before uploading sensitive footage."
                      ]
                    ],
                    [
                      [
                        "Desktop software"
                      ],
                      [
                        "Large files, batches, and advanced encoding choices"
                      ],
                      [
                        "Requires installation and more time to learn."
                      ]
                    ]
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "fix-compression-problems",
      "heading": "Fix common video compression problems",
      "blocks": [
        {
          "kind": "cards",
          "items": [
            {
              "title": "Why is the compressed file larger?",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "A file already using an efficient codec or low bitrate may not shrink. Re-encoding can increase its size if the export uses more data than the source. Try a smaller preset or lower resolution, then compare the measured result."
                  ]
                }
              ]
            },
            {
              "title": "Why does the picture look blurry?",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "The bitrate may be too low for the scene. Raise quality or keep a higher resolution, then inspect faces, text, edges, and motion in a short test. Higher resolutions and frame rates create larger recordings, so capture only what your destination needs."
                  ]
                }
              ]
            },
            {
              "title": "What happens to sound, subtitles, and metadata?",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Keep audio when dialogue or music matters. The Free plan accepts one video and up to one audio track. Embedded subtitles, HDR, and specialist metadata are not preserved, so keep the original for editing or archiving."
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
,
    {
        "id": "a-quick-video-downsize",
        "heading": "A quick video downsize for storage and sharing",
        "blocks": [
            {
                "kind": "p",
                "text": [
                    "A quick video downsize is often enough for storage: set a target size in MB, keep the source resolution while the detail still matters, and compare the export with the original before you delete or archive anything. If the copy looks soft, raise the target and export again — the source file is never overwritten."
                ]
            }
        ]
    }
  ],
  "faqId": "faq",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Can I reduce video size without losing quality?",
      "a": [
        [
          "You can make a video smaller without an obvious difference on a phone, but lossy compression cannot guarantee identical quality. Compare the preview with the original and adjust if you see artifacts."
        ]
      ]
    },
    {
      "q": "Will compression shorten my video?",
      "a": [
        [
          "No. Aenural retains and checks the complete timeline. If you need only part, trim the clip in an editor first."
        ]
      ]
    },
    {
      "q": "Does changing MP4 to MOV make a file smaller?",
      "a": [
        [
          "No. Changing the extension does not change the codec or video data. To compress MP4 or compress MOV footage, re-encode it with settings that use less data."
        ]
      ]
    },
    {
      "q": "Which video formats can I use?",
      "a": [
        [
          "It accepts MP4, M4V, MOV, WebM, and MKV inputs, with MP4 or WebM output. Browser codec support and settings affect compatibility, so test the download in its destination app."
        ]
      ]
    },
    {
      "q": "How much smaller will my video become?",
      "a": [
        [
          "There is no fixed percentage. A 4K source may be reduced to a lower resolution, while a smaller source may keep its dimensions. The selected output settings determine the final size, so check the exported file."
        ]
      ]
    },
    {
      "q": "How do I compress a video for WhatsApp?",
      "a": [
        [
          "Choose a target that fits the current sharing limit, then use the ",
          {
            "a": "WhatsApp video tool",
            "href": "https://aenural.com/compress-video-for-whatsapp"
          },
          " to prepare a chat-ready copy."
        ]
      ]
    },
    {
        "q": "How to reduce video file size in mac browsers?",
        "a": [
            [
                "Open this page in an updated Mac browser such as Chrome or Edge, add the video, and set a target size in MB. Because the tool runs in the browser, there is nothing to install, but the browser still has to support the codec inside your file."
            ]
        ]
    },
    {"q": "Can I shorten video file size here?", "a": [["Yes, if by shorten video you mean make the file smaller in MB: choose a smaller file size without cutting the clip. Compression reduces bitrate and file size, but it does not trim the duration or remove scenes, so the video stays the same length."]]},
  ]
};
