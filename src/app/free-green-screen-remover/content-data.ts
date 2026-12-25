// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "AENural's free green screen remover helps you key out a solid green backdrop, place a new scene behind your subject and export a video for editing. The online tool includes screen-colour controls, a matte preview and background choices without an account or watermark."
    ],
    [
      "Add your clip, select the screen colour, refine the cutout, choose a background and export. Follow ",
      {
        "a": "the five steps",
        "href": "#use-free-green-screen-remover"
      },
      " to complete the edit."
    ],
      [
      "Use this green screen remover when your footage was filmed against a solid green backdrop: key out the screen colour, place a new scene behind the subject, and export the finished video."
    ],
  ],
  "sections": [
    {
      "id": "use-free-green-screen-remover",
      "heading": "How to use the free green screen remover",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Add a video."
              },
              " Choose a clip or load a sample. Supported inputs are MP4, MOV, M4V, WebM and MKV, up to 500 MB, 20 minutes and 4K."
            ],
            [
              {
                "b": "Choose the screen colour."
              },
              " Select Green or use Auto-detect. If patches remain, pause on a representative frame and sample the screen colour yourself."
            ],
            [
              {
                "b": "Adjust removal strength."
              },
              " Raise it until the backdrop disappears, but stop if parts of the subject begin to vanish. Matching clothing, props or reflections can be removed too."
            ],
            [
              {
                "b": "Check the edges."
              },
              " Inspect hair, shoulders and moving hands in the Matte preview. Play through the whole clip because later frames may reveal edge problems that are not visible at the start."
            ],
            [
              {
                "b": "Choose a background and export."
              },
              " Select a colour, two-colour gradient or image, choose the output size and format, then export. Keep sound enabled if you want supported audio in the result."
            ]
          ]
        }
      ]
    },
    {
      "id": "refine-cutout-background",
      "heading": "Refine the cutout and change the video background",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Chroma key removes pixels that resemble a selected colour. It suits presenter clips, product demos and tutorials filmed against green. It is not automatic person detection: this chroma key video editor is intended for footage filmed against a reasonably consistent green screen, not an ordinary room or outdoor scene. Adobe's ",
            {
              "a": "Ultra Key guide",
              "href": "https://helpx.adobe.com/premiere/desktop/add-video-effects/effects-and-transitions-library/apply-and-customize-chromakey-using-the-ultra-key-effect.html"
            },
            " and the ",
            {
              "a": "OBS chroma key reference",
              "href": "https://obsproject.com/kb/chroma-key-filter"
            },
            " explain how key colour, similarity, edge smoothness and spill controls affect a cutout."
          ]
        },
        {
          "kind": "p",
          "text": [
            "The Matte preview is a diagnostic guide. White areas remain visible, black areas are removed and gray areas are partly transparent. If the subject has holes, reduce Removal strength or sample a more accurate shade. Increase chroma key edge softness carefully because excessive softness can make the outline look hazy; edge softness is a Premium feature."
          ]
        },
        {
          "kind": "p",
          "text": [
            "To replace the green screen with an image, choose Image and add a JPG, PNG or WebP file. The background image limit is 20 MB and 24 megapixels, with neither side longer than 8,192 pixels. Fill frame crops image edges to cover the video, while Fit entire image preserves the full picture and fills unused space with a padding colour.\\n\\nA solid colour or animated gradient can also change video background without an image. After export, ",
            {
              "a": "crop the video",
              "href": "https://aenural.com/video-cropper"
            },
            " to set a vertical, square or widescreen frame."
          ]
        }
      ]
    },
    {
      "id": "free-premium-export-options",
      "heading": "Free features, Premium options and export formats",
      "blocks": [
        {
          "kind": "cards",
          "items": [
            {
              "title": "Free access, sign-up and watermark",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "Free use requires no account and adds no watermark; blue-screen and transparent-frame features are Premium."
                  ]
                }
              ]
            },
            {
              "title": "Tool specifications and feature comparison",
              "blocks": [
                {
                  "kind": "table",
                  "head": [
                    [
                      "Feature"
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
                        "Green screen removal"
                      ],
                      [
                        "Included"
                      ],
                      [
                        "Included"
                      ]
                    ],
                    [
                      [
                        "Blue screen removal"
                      ],
                      [
                        "Not included"
                      ],
                      [
                        "Included"
                      ]
                    ],
                    [
                      [
                        "Removal strength"
                      ],
                      [
                        "Adjustable"
                      ],
                      [
                        "Adjustable"
                      ]
                    ],
                    [
                      [
                        "Edge softness"
                      ],
                      [
                        "Not included"
                      ],
                      [
                        "Included"
                      ]
                    ],
                    [
                      [
                        "Spill removal"
                      ],
                      [
                        "Included"
                      ],
                      [
                        "Included"
                      ]
                    ],
                    [
                      [
                        "Colour, gradient or image background"
                      ],
                      [
                        "Included"
                      ],
                      [
                        "Included"
                      ]
                    ],
                    [
                      [
                        "Transparent PNG frame"
                      ],
                      [
                        "Not included"
                      ],
                      [
                        "Included"
                      ]
                    ],
                    [
                      [
                        "MP4 or WebM video export"
                      ],
                      [
                        "Includes chosen background"
                      ],
                      [
                        "Includes chosen background"
                      ]
                    ]
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "A key export detail is easy to miss: MP4 and WebM downloads contain the selected background, not a transparent video layer. Transparent PNG export is for a still frame, not the full moving clip, and it is Premium. If another editor needs an overlay with an alpha channel, do not assume an MP4 or WebM from this page will provide one."
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "prepare-clean-chroma-key-footage",
      "heading": "Prepare footage for cleaner green screen video results",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Free green screen remover results depend on the source footage as much as the slider settings. Light the screen evenly, avoid strong shadows and do not wear green that matches the backdrop. Adobe recommends even lighting and clothing that does not share the screen colour; OBS warns that a high similarity setting can remove pixels you intended to keep."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Watch for green spill, the reflected screen colour visible on hair, skin or clothing edges. Spill removal can reduce the fringe, but it cannot restore detail lost to heavy motion blur or compression. A patchy screen, strong shadows or a subject standing very close to the backdrop can make a clean key harder to achieve."
          ]
        },
        {
          "kind": "p",
          "text": [
            "This is not a general video background removal system. It will not reliably isolate a person from a plain wall, busy room or outdoor scene with no consistent key colour. Matching objects may disappear with the backdrop, so inspect the result before exporting."
          ]
        }
      ]
    },
    {
      "id": "supported-files-export-limits",
      "heading": "Supported files, browsers and export limits",
      "blocks": [
        {
          "kind": "cards",
          "items": [
            {
              "title": "Browser compatibility",
              "blocks": [
                {
                  "kind": "p",
                  "text": [
                    "AENural accepts MP4, MOV, M4V, WebM and MKV, but the browser must support the codecs inside them. MDN distinguishes the container from the codec, so a familiar extension alone does not guarantee decoding. The page recommends updated desktop Chrome or Edge."
                  ]
                },
                {
                  "kind": "table",
                  "head": [
                    [
                      "Setting"
                    ],
                    [
                      "Published limit or behaviour"
                    ]
                  ],
                  "rows": [
                    [
                      [
                        "Input size and length"
                      ],
                      [
                        "Up to 500 MB and 20 minutes"
                      ]
                    ],
                    [
                      [
                        "Input resolution"
                      ],
                      [
                        "Up to 4K"
                      ]
                    ],
                    [
                      [
                        "Output resolution"
                      ],
                      [
                        "Original size up to UHD 4K or DCI 4K, or 1080p, 720p or 480p"
                      ]
                    ],
                    [
                      [
                        "Output file size"
                      ],
                      [
                        "Up to 256 MB"
                      ]
                    ],
                    [
                      [
                        "Tracks"
                      ],
                      [
                        "One video track and at most one audio track"
                      ]
                    ],
                    [
                      [
                        "Sound"
                      ],
                      [
                        "Keep sound is on by default; compatible AAC or Opus audio is copied, other supported audio may be converted"
                      ]
                    ]
                  ]
                },
                {
                  "kind": "p",
                  "text": [
                    "The original file remains unchanged, but the export is newly encoded. A 4K export can take more time and memory; the finished file can be larger or lose some detail. The tool does not upscale smaller footage, and embedded subtitles, descriptive metadata and specialist HDR workflows are not guaranteed to survive. Preview the result before sharing it.\\n\\nIf the exported file is too large to send, ",
                    {
                      "a": "compress the video",
                      "href": "https://aenural.com/video-compressor"
                    },
                    "."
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
        "id": "green-screen-removal-not-general-background-removal",
        "heading": "Green screen removal, not general background removal",
        "blocks": [
            {
                "kind": "p",
                "text": [
                    "As a green screen background remover, the tool keys out one consistent screen colour. That is what video green screen removal means here: even lighting and a plain green backdrop give the cleanest edges, while matching clothing or props can disappear with the screen."
                ]
            },
            {
                "kind": "p",
                "text": [
                    "People searching for a greenscreen remover or a way to green screen remove a backdrop are describing the same chroma-key job. Greenscreen removal works because the backdrop colour is distinct from the subject, so sample the actual screen shade if patches remain."
                ]
            },
            {
                "kind": "p",
                "text": [
                    "If you arrived looking to bg remove video footage, this page can help only when the background is a green screen: it is not a general video bg remover for ordinary rooms, walls or outdoor scenes, and it does not isolate a person automatically."
                ]
            }
        ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Can I remove green screen from video without a green backdrop?",
      "a": [
        [
          "No. The tool uses chroma key and needs a reasonably consistent green screen. For ordinary footage without a colour backdrop, use a person-segmentation or AI background remover instead."
        ]
      ]
    },
    {
      "q": "Can I download a transparent video?",
      "a": [
        [
          "No, not from the listed MP4 or WebM exports. Those files include the chosen background. Premium users can export a transparent PNG of a selected frame, which is a still image rather than a transparent video."
        ]
      ]
    },
    {
      "q": "Why does part of my subject disappear?",
      "a": [
        [
          "The removal setting may be too strong, or the sampled screen colour may be inaccurate. Lower the strength, sample a cleaner patch of green and inspect the matte again. Avoid wearing or holding objects in the key colour."
        ]
      ]
    },
    {
      "q": "Does the tool keep the video's sound?",
      "a": [
        [
          "Keep sound is enabled by default. The page supports one audio track at most; compatible AAC or Opus audio is copied, while other supported audio may be converted. If the selected tracks cannot be retained, export stops."
        ]
      ]
    },
    {
      "q": "Are uploaded videos processed only on my device?",
      "a": [
        [
          "The page does not say whether processing is local or server-based, so do not assume a no-upload workflow. AENural's ",
          {
            "a": "privacy policy",
            "href": "https://aenural.com/privacy"
          },
          " describes subtitle and transcription workflows, not this tool's video-file handling. Check it before uploading confidential footage."
        ]
      ]
    },
    {
        "q": "Is this a background remover for videos without a green screen?",
        "a": [
            [
                "No. Unlike a general background remover video free tools advertise for any scene, this tool needs a reasonably consistent green backdrop to key out. For footage filmed in an ordinary room, use a person-segmentation or AI background remover instead."
            ]
        ]
    },
    {
        "q": "How does green screen video removal handle blue screens?",
        "a": [
            [
                "Green screen keying is the free workflow on this page; blue-screen removal is listed as a Premium feature. Either way, the backdrop must be one consistent colour, and the MP4 or WebM export contains your chosen replacement background rather than a transparent video layer."
            ]
        ]
    }
  ]
};
