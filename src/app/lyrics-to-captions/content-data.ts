// Content supplied by Faisal (Dec 11, 2026), word for word.
// Design: shared ToolContent sections (see tool-content.tsx).
import type { ToolContentData } from "@/components/tools/tool-content";

export const content: ToolContentData = {
  "intro": [
    [
      "Lyrics to captions can turn a finished song into timed text for a lyric video, social clip, or music edit. AENural's generator creates a draft from MP3 or PCM WAV audio, or lets you paste lyrics, then review and export SRT or VTT. It suits musicians, editors, cover singers, and karaoke practice."
    ],
    [
      "Use the ",
      {
        "a": "five-step workflow",
        "href": "#how-to-use-lyrics-to-captions"
      },
      " below to see how Lyrics to Captions handles an upload, language choice, draft generation, review, and export."
    ],
      [
      "If you came looking for a lyrics generator caption tool, this page turns timed song captions into a downloadable file, so lyrics to captions stays a review-and-export workflow rather than manual timing."
    ],
  ],
  "sections": [
    {
      "id": "how-to-use-lyrics-to-captions",
      "heading": "How to use Lyrics to Captions",
      "blocks": [
        {
          "kind": "steps",
          "items": [
            [
              {
                "b": "Add the audio."
              },
              " Choose an MP3 or PCM WAV file. Limit: five minutes, 30 MiB, mono or stereo, 8-48 kHz."
            ],
            [
              {
                "b": "Choose the language."
              },
              " Select the language sung in the recording. The page offers a selector but does not publish a full supported-language list."
            ],
            [
              {
                "b": "Choose caption length."
              },
              " Free use provides phrase captions; word-level captions are a Premium feature."
            ],
            [
              {
                "b": "Add lyrics if needed."
              },
              " Generate a draft from the recording, or paste your own lyrics with one line per caption. Supplied wording is preserved."
            ],
            [
              {
                "b": "Generate and export."
              },
              " Listen through the result, correct text or timing, then download SRT or VTT when every cue is complete."
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "You can import SRT or VTT, edit text, add or delete cues, and undo changes. Export stays disabled for incomplete, overlapping, or out-of-range timing."
          ]
        }
      ]
    },
    {
      "id": "prepare-audio-and-lyrics",
      "heading": "Prepare the audio and lyrics",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Start with the exact mix you plan to publish, not an early demo or a different edit. A radio edit or trimmed clip can shift lyric entrances."
          ]
        },
        {
          "kind": "p",
          "text": [
            "For automatic lyric transcription, clear lead vocals are easier to recognise than dense instruments, layered singers, heavy effects, or overlapping ad-libs. Studies describe accompaniment noise and singing's different pronunciation and prosody as transcription challenges. See the ",
            {
              "a": "2024 ACM study",
              "href": "https://smcnus.comp.nus.edu.sg/archive/pdf/2024/2024_MMSinging_revision_final.pdf"
            },
            " and research on ",
            {
              "a": "recognising lyrics in singing",
              "href": "https://link.springer.com/article/10.1155/2010/546047"
            },
            "."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Paste lyrics in performed order, including repeated choruses and audible ad-libs. Remove labels such as [Verse] or [Chorus] when they are not sung. Use a clear original where possible. This ",
            {
              "a": "MP3 versus WAV guide",
              "href": "https://aenural.com/blog/wav-vs-mp3-transcription"
            },
            " explains why converting MP3 to WAV cannot restore lost detail."
          ]
        }
      ]
    },
    {
      "id": "review-timing-and-correct-singing-errors",
      "heading": "Review timing and correct singing errors",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Lyrics to Captions produces a starting point, not a guarantee that every word and timestamp is correct. Treat the synced lyrics as a draft and listen through the first vocal entrance, repeated lines, instrumental breaks, fast phrases, backing vocals, and the ending."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Correct the text before adjusting its timing. Lines should appear when they're sung and disappear when the phrase ends. Use playback or seeking to locate the phrase, then set the caption's start and end points or enter exact timestamps. Check that each cue begins with the audible lyric, ends when the phrase finishes, and does not remain visible across a long instrumental gap."
          ]
        },
        {
          "kind": "p",
          "text": [
            "No vocal separation is provided. If a word is masked or singers overlap, compare the draft with the recording and use manual timing or text corrections rather than accepting a plausible guess."
          ]
        }
      ]
    },
    {
      "id": "choose-srt-or-vtt",
      "heading": "Choose SRT or VTT for the destination",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Choose the format requested by the editor or player. SRT is a common handoff for video editors and subtitle uploads. WebVTT is designed for timed text tracks in web video and the HTML ",
            {
              "code": "track"
            },
            " element, as explained by the ",
            {
              "a": "W3C specification",
              "href": "https://www.w3.org/TR/webvtt/"
            },
            " and ",
            {
              "a": "MDN's WebVTT guide",
              "href": "https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API/Web_Video_Text_Tracks_Format"
            },
            "."
          ]
        },
        {
          "kind": "table",
          "head": [
            [
              "Format"
            ],
            [
              "Best fit"
            ],
            [
              "Practical note"
            ]
          ],
          "rows": [
            [
              [
                "SRT"
              ],
              [
                "Video editors and subtitle uploads"
              ],
              [
                "YouTube supports basic UTF-8 SRT; styling markup is not recognised."
              ]
            ],
            [
              [
                "VTT"
              ],
              [
                "HTML video players and web delivery"
              ],
              [
                "Uses a ",
                {
                  "code": "WEBVTT"
                },
                " header and timed cues for a native web text track."
              ]
            ]
          ]
        },
        {
          "kind": "p",
          "text": [
            "YouTube's ",
            {
              "a": "supported caption formats",
              "href": "https://support.google.com/youtube/answer/2734698?hl=en"
            },
            " include SRT and WebVTT. Its ",
            {
              "a": "subtitle upload guide",
              "href": "https://support.google.com/youtube/answer/2734796?hl=en"
            },
            " explains how to upload a file with existing timing. Follow this ",
            "SRT upload workflow",
            ", select the correct language, and check the published track against the final video."
          ]
        },
        {
          "kind": "p",
          "text": [
            "What you get is timed SRT or VTT, not a finished lyric video. A full lyric video maker may also render MP4 and apply animated styles; this page focuses on subtitle handoff."
          ]
        },
        {
          "kind": "p",
          "text": [
            "AENural exports SRT and VTT from this page. Import the file into your editor, then choose the style, font, colour, position and canvas size there. Use VTT when a web player requires a native text track."
          ]
        }
      ]
    },
    {
      "id": "make-music-captions-readable",
      "heading": "Make music captions readable",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Keep each caption short enough to read at the speed of the performance. Break long lyrics at natural phrase boundaries, keep related words together, and avoid splitting a short phrase just to match a beat. See the guide to ",
            {
              "a": "readable caption lines",
              "href": "https://aenural.com/blog/subtitle-line-breaks-readable-captions"
            },
            "."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Use no more than two lines at a time, with strong contrast and enough screen time to read. U.S. ",
            {
              "a": "Section 508 guidance",
              "href": "https://www.section508.gov/create/captions-transcripts/"
            },
            " recommends synchronising captions to audio and including meaningful music information. The Australian Government's ",
            {
              "a": "video and audio guidance",
              "href": "https://www.stylemanual.gov.au/content-types/video-and-audio/requirements-and-standards-video-and-audio"
            },
            " also recommends short lines, natural breaks, and timing review. These are useful checks, not a universal character limit for every platform."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Include lyrics when they matter to the scene or a person is visibly singing; identify important music changes. For Reels, Shorts, and other short clips, keep captions clear of interface buttons and important visuals."
          ]
        }
      ]
    },
    {
      "id": "check-music-rights",
      "heading": "Check music rights before publishing",
      "blocks": [
        {
          "kind": "p",
          "text": [
            "Creating a subtitle file does not give you permission to publish the song or its lyrics. The ",
            {
              "a": "U.S. Copyright Office",
              "href": "https://www.copyright.gov/engage/docs/recording.pdf"
            },
            " distinguishes the musical work, which includes lyrics, from the separate sound recording. ",
            {
              "a": "BMI",
              "href": "https://www.bmi.com/creators/faqs?faq=how-do-i-grant-someone-access-to-my-bmi-account"
            },
            " explains that synchronising a composition with video can require a sync licence."
          ]
        },
        {
          "kind": "p",
          "text": [
            "Use your own, public-domain, or licensed music. A cover does not automatically clear the composition. Rights and exceptions vary by country and use, so check the relevant rights holders and platform rules before posting a music video."
          ]
        }
      ]
    },
    {
          "id": "song-captions-and-lyric-videos",
          "heading": "Song Captions for Lyric Videos and Social Clips",
          "blocks": [
                {
                      "kind": "p",
                      "text": [
                            "Lyrics to captions turns a song recording into timed lines you can review and export as SRT or VTT. If you searched for a lyrics generator caption tool, note the difference: this page times the lyrics you sing or paste, rather than writing a new song for you."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "Song captions and caption for songs work best when the lead vocal is clear. Captions about songs, such as a chorus clip for social media, still need each line checked against the final mix."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "A music video caption file can be prepared here, then styled in your editor. People looking for a lyric video creator free tool, a lyric video creator online free service, or an ai lyric video maker should know this page exports timed subtitle files, not a rendered lyric video."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "Lyrics video maker free and free ai lyrics video maker searches often mean animated words over a background. AENural's step is the timing underneath: a music video text generator draft in SRT or VTT that your editor can style."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "To generate lyrics from audio free of manual timing, upload MP3 or WAV within the page limits, or paste checked lyrics line by line. Singing is harder to recognise than speech, so listen through repeated choruses and ad-libs."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "Video to lyrics and video to lyrics generator searches usually start from a music clip. Extract the song audio first, then use this page to time the words; it does not import a video link."
                      ]
                },
                {
                      "kind": "p",
                      "text": [
                            "For karaoke practice, phrase captions keep each line readable, while word-level timing is a Premium feature on this page. Check that lines appear with the vocal and clear during instrumental breaks."
                      ]
                }
          ]
    }
  ],
  "faqId": "faq",
  "faqHeading": "Frequently asked questions",
  "faq": [
    {
      "q": "Do I have to paste the lyrics?",
      "a": [
        [
          "No. You can leave the field empty and let recognition suggest the words, or supply a checked lyric sheet. Any supplied text is kept, but unmatched lines need timing corrections."
        ]
      ]
    },
    {
      "q": "Why are sung words missing or incorrect?",
      "a": [
        [
          "Singing differs from speech, and instruments, accents, layered vocals, and repeated choruses can make words hard to recognise. Select the right language and check every uncertain phrase by listening."
        ]
      ]
    },
    {
      "q": "Can I create word-by-word karaoke captions?",
      "a": [
        [
          "The tool keeps measured word intervals returned by recognition, including groups that may arrive together. Free use provides phrase-level captions; word-level captions require Premium. Pasted lyrics become one caption per supplied line."
        ]
      ]
    },
    {
      "q": "Does the download include a video?",
      "a": [
        [
          "No. SRT and VTT are timed subtitle files. Import them into a video editor to add backgrounds, typography, animation, and the final music-video export."
        ]
      ]
    },
    {
      "q": "Does the page say my audio stays private?",
      "a": [
        [
          "Built for short-form edits, the page does not state whether audio is processed locally or retained. Review AENural's Privacy page before uploading unreleased or client recordings."
        ]
      ]
    },
    {
      "q": "What it costs, and what are the limits",
      "a": [
        [
          "Pricing on the page lists one song per day on the Free plan, with phrase-level captions. Premium provides a higher song allowance and word-level captions, but no Premium price is stated. Uploads are limited to five minutes and 30 MiB; automatic recognition may be limited to 30 seconds or unavailable on devices without sufficient memory or compatible acceleration. The live limit above Generate lyrics takes precedence."
        ]
      ]
    },
    {"q": "Can I make song captions for a cover or original track?", "a": [["Yes, if you have the right to publish the recording and lyrics. Upload MP3 or WAV within the stated limits, review the timing, and export SRT or VTT."]]},
    {"q": "Does it create a finished lyric video?", "a": [["No. It creates timed caption files. Import the SRT or VTT into your editor to add backgrounds, animation and the final video export."]]},
    {"q": "Can I paste my own lyrics instead of automatic recognition?", "a": [["Yes. Paste one line per caption in performed order, including repeated choruses, then review and correct the timing."]]}
  ]
};
