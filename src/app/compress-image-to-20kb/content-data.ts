// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "To compress image to 20KB for a strict upload field, use the AENural compressor above. It accepts JPG, PNG, WebP and BMP files up to 50 MB and 40 megapixels, then checks the export against a 20,000-byte ceiling. The free JPEG option needs no signup."
    ],
    [
      "Choose a file, keep 20 KB as the target, select a format accepted by the form, review the dimensions and preview, then download. ",
      {
        "a": "Follow the five-step guide",
        "href": "#how-to-compress-image-to-20kb-online"
      },
      " for the settings to check before submitting a photo or signature."
    ]
  ],
  "sections": [
    {
      "id": "how-to-compress-image-to-20kb-online",
      "heading": "How to compress image to 20KB online",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Choose an image."
              },
              " Select one still JPG, PNG, WebP or BMP file, up to 50 MB and 40 megapixels. Animated GIFs are not accepted."
            ]
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Set the target."
              },
              " Choose 20 KB if the form gives that maximum. Other presets are 50, 100 and 200 KB; custom whole-number targets run from 1 to 1,000 KB. Check any minimum too."
            ]
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Choose a format."
              },
              " Free export is JPEG; WebP requires Premium. Confirm the form accepts the selected extension."
            ]
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Review dimensions."
              },
              " For fixed pixel requirements, disable ",
              {
                "b": "Allow smaller dimensions"
              },
              " and set ",
              {
                "b": "Maximum edge"
              },
              " at least as large as the original longest edge. If the file cannot fit at those dimensions, the tool stops with guidance instead of silently shrinking it."
            ]
          ]
        },
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Preview and download."
              },
              " Check the measured size and inspect the finished picture, face, signature or text at the size it will appear on the form. Download only after it meets the stated rules, and keep the original."
            ]
          ]
        }
      ]
    },
    {
      "id": "what-does-a-20kb-image-limit-mean",
      "heading": "What does a 20 KB image limit mean?",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Compress image to 20KB means reaching a maximum of 20,000 bytes on this page, not producing exactly 20,000 bytes. A smaller result is valid; the tool does not add padding."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "File-size term"
            ],
            [
              "Byte count"
            ],
            [
              "What to check"
            ]
          ],
          "rows": [
            [
              [
                "AENural 20 KB target"
              ],
              [
                "20,000 bytes"
              ],
              [
                "The file must not exceed this ceiling."
              ]
            ],
            [
              [
                "20 KiB"
              ],
              [
                "20,480 bytes"
              ],
              [
                "A binary unit equal to 20 × 1,024 bytes."
              ]
            ],
            [
              [
                "10 KB to 20 KB range"
              ],
              [
                "10,000 to 20,000 bytes"
              ],
              [
                "The result must meet both limits."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "NIST distinguishes decimal kilo (1,000) from binary kibi (1,024). This can explain why a file near 20 KB fails a strict upload check. AENural uses 20,000 bytes, below 20 KiB. See ",
            {
              "a": "NIST's binary-prefix explanation",
              "href": "https://pml.nist.gov/cuu/Units/binary.html"
            },
            " for the unit definitions."
          ]
        },
        {
          "kind": "p",
          "text": [
            "A 20KB photo size may be requested for a signature, small profile picture, thumbnail or application attachment. Exam, job, university and identity forms set their own rules, so check the receiving portal before using this guide for online form uploads. Read the requirements for passport photo uploads before you prepare the picture. For passport photo submissions, 20 KB is not universal: the ",
            {
              "a": "U.S. Department of State's visa image requirements",
              "href": "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html"
            },
            " specify JPEG, square dimensions from 600 × 600 to 1,200 × 1,200 pixels, and a maximum of 240 kB."
          ]
        }
      ]
    },
    {
      "id": "choose-jpg-png-webp-or-bmp",
      "heading": "Choose JPG, PNG, WebP or BMP",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "The right format depends on the picture and the destination form. AENural accepts all four as input; free export is JPEG and WebP export requires Premium."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Format"
            ],
            [
              "Accepted input"
            ],
            [
              "AENural export"
            ],
            [
              "Practical use"
            ]
          ],
          "rows": [
            [
              [
                "JPG / JPEG"
              ],
              [
                "Yes"
              ],
              [
                "Yes, free"
              ],
              [
                "Photographs; lossy compression, no transparency."
              ]
            ],
            [
              [
                "PNG"
              ],
              [
                "Yes"
              ],
              [
                "JPEG free, WebP Premium"
              ],
              [
                "Lossless, supports transparency; photos may need conversion or smaller dimensions."
              ]
            ],
            [
              [
                "WebP"
              ],
              [
                "Yes"
              ],
              [
                "Yes, Premium"
              ],
              [
                "Lossy or lossless compression with transparency; confirm the form accepts .webp."
              ]
            ],
            [
              [
                "BMP"
              ],
              [
                "Yes"
              ],
              [
                "JPEG free, WebP Premium"
              ],
              [
                "Accepted as a source, then exported in an available format."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "JPEG is practical for photos when the form accepts it. If a transparent PNG is exported as JPEG, choose a white or black background because JPEG has no alpha channel. WebP can retain transparency, but the form must allow it. See the ",
            {
              "a": "MDN image-format guide",
              "href": "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types"
            },
            " and ",
            {
              "a": "Google's WebP documentation",
              "href": "https://developers.google.com/speed/webp/docs/compression"
            },
            "."
          ]
        }
      ]
    },
    {
      "id": "reduce-photo-file-size-without-losing-quality",
      "heading": "How to reduce photo file size without losing quality",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "A 20 KB target cannot guarantee that a detailed photo will look unchanged. JPEG is lossy, so fine hair, sharp edges, handwriting and small print may soften. Aim to keep important details clear at the size the form displays."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For a cleaner result, prepare the source first:"
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              "Start with the original file, not a copy compressed several times."
            ],
            [
              "Crop unused background so the file budget focuses on the subject."
            ],
            [
              "Resize to the required pixel dimensions, keeping the aspect ratio unless the form says otherwise."
            ],
            [
              "Reduce dimensions only if the portal allows it."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "To reduce photo file size, crop a signature scan to its ink and remove blank margins. An image size reducer changes file bytes, while resizing changes pixel dimensions; the controls solve different problems. A simple signature or flat graphic may fit more easily than a detailed photograph."
          ]
        }
      ]
    },
    {
      "id": "check-the-image-before-uploading",
      "heading": "Check the image before uploading",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "A successful size check does not prove that an external portal will accept the picture. Use this checklist for passport photo, exam, job and signature submissions:"
          ]
        },
        {
          "kind": "checks",
          "items": [
            [
              {
                "b": "File-size range and extension:"
              },
              " Check both the maximum and minimum, plus whether the form accepts JPG, JPEG, PNG or WebP."
            ],
            [
              {
                "b": "Dimensions and framing:"
              },
              " Follow exact width and height, background colour, crop, face placement or signature position."
            ],
            [
              {
                "b": "Preview and file handling:"
              },
              " Inspect faces, signature strokes and small text. Animated files are rejected, and the exported copy does not retain source EXIF or other metadata, so keep the original if you need camera or location details."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "For sensitive documents, read the site's published privacy information before choosing an online compressor. Do not assume every service processes files on your device; check the image tool's own terms. For another utility, browse the ",
            {
              "a": "AENural tools",
              "href": "https://aenural.com/tools"
            },
            " directory."
          ]
        }
      ]
    }
  ],
  "faqId": "frequently-asked-questions",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Is the output exactly 20 KB, and can I choose another size?",
      "a": [
        [
          "No. The target is at most 20,000 bytes, so the file may be smaller. You can also select 50 KB, 100 KB or 200 KB, or enter a custom whole-number target from 1 to 1,000 KB."
        ]
      ]
    },
    {
      "q": "Can I compress a PNG to 20 KB?",
      "a": [
        [
          "Yes. PNG is accepted as input. Free export is JPEG, while WebP is Premium; choose a background colour if a transparent PNG is exported as JPEG."
        ]
      ]
    },
    {
      "q": "Can I keep the original width and height?",
      "a": [
        [
          "Yes, if the file can meet the target at those dimensions. Disable ",
          {
            "b": "Allow smaller dimensions"
          },
          " and set ",
          {
            "b": "Maximum edge"
          },
          " to at least the original longest edge. If the target cannot be reached, the tool stops with guidance."
        ]
      ]
    },
    {
      "q": "Will the result work for a passport photo or signature?",
      "a": [
        [
          "Only if it meets the receiving form's full rules. Check the required pixels, format, background, minimum size and subject placement; the file-size check alone cannot guarantee acceptance."
        ]
      ]
    },
    {
      "q": "Does the tool support animated GIFs, batch files or EXIF data?",
      "a": [
        [
          "It accepts still JPG, PNG, WebP and BMP images, not animated GIFs. The free tool handles one image at a time, with no batch processing or multiple-image upload; the exported copy does not retain source EXIF or other source metadata."
        ]
      ]
    }
  ]
};
