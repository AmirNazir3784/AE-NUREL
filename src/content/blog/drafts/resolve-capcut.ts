import { type EditorialDraft, p, steps, checklist, table, code, note } from "../draft-model.ts";

export const resolveCapcutDrafts: EditorialDraft[] = [
  {
    "slug": "davinci-resolve-import-srt",
    "title": "How to Import SRT in DaVinci Resolve and Fix Subtitle Timing",
    "seoTitle": "DaVinci Resolve SRT Import: Fix Subtitle Timing First",
    "description": "Fix out-of-sync subtitles with AENural's free Subtitle Sync Fixer and SRT Timing Adjuster before importing captions into your DaVinci Resolve timeline.",
    "category": "Subtitle Tutorials",
    "keyword": "DaVinci Resolve import SRT",
    "intent": "Fix subtitle timing and import SRT into DaVinci Resolve",
    "kind": "tutorial",
    "introduction": "Have you ever imported subtitles into DaVinci Resolve, checked the opening scene and thought everything was fine, only to discover that the captions were several seconds out of sync by the ending?\n\nThis is a frustrating problem, especially when a client has already approved the wording. The good news is that you may not need to redo the video transcription or drag hundreds of subtitle blocks individually.\n\nAENural's [Subtitle Sync Fixer](/subtitle-sync-fixer) helps correct gradual timing drift in an existing SRT file before you import it into Resolve. For constant subtitle delays, a simpler timing adjustment is usually enough.",
    "sections": [
      {
        "id": "find-out-why-your-subtitles-are-out-of-sync",
        "title": "Find out why your subtitles are out of sync",
        "blocks": [
          {
            "type": "p",
            "text": "Before changing timestamps, compare three clear spoken lines: one near the beginning, another in the middle and one near the end of the final video."
          },
          {
            "type": "table",
            "caption": "",
            "headers": [
              "What happens in Resolve",
              "Likely timing problem",
              "Recommended fix"
            ],
            "rows": [
              [
                "Every caption appears two seconds early",
                "Constant offset",
                "Shift the whole SRT file"
              ],
              [
                "Captions become increasingly late",
                "Gradual drift",
                "Use two-point subtitle synchronization"
              ],
              [
                "Captions suddenly jump after a scene change",
                "Different edit or a missing section",
                "Correct the affected cues individually"
              ]
            ]
          },
          {
            "type": "p",
            "text": "This distinction matters. Moving all captions by two seconds might fix the opening of a drifting subtitle track while making later sections worse."
          }
        ]
      },
      {
        "id": "fix-gradual-subtitle-drift-with-aenural",
        "title": "Fix gradual subtitle drift with AENural",
        "blocks": [
          {
            "type": "p",
            "text": "Suppose an external subtitle file was prepared for your interview, but the timing gradually falls out of alignment with the final footage."
          },
          {
            "type": "p",
            "text": "Here is an illustrative example of captions arriving progressively too early:"
          },
          {
            "type": "table",
            "caption": "",
            "headers": [
              "Checkpoint",
              "Original subtitle time",
              "Correct video time"
            ],
            "rows": [
              [
                "Opening",
                "00:00:15,000",
                "00:00:16,000"
              ],
              [
                "Middle",
                "00:05:15,000",
                "00:05:18,000"
              ],
              [
                "Ending",
                "00:10:15,000",
                "00:10:20,000"
              ]
            ]
          },
          {
            "type": "p",
            "text": "The required correction grows from one second to five seconds. Instead of applying one fixed shift, use AENural's free sync tool (no signup required):"
          },
          {
            "type": "steps",
            "items": [
              "Upload your SRT or VTT file to Subtitle Sync Fixer.",
              "Enter the original and correct video times for an early cue under **Early reference**.",
              "Add the corresponding times for a late cue under **Late reference**.",
              "Select **Fix sync**, review the preview and download the corrected subtitle file."
            ]
          },
          {
            "type": "p",
            "text": "The tool recalculates cue timing using both references while preserving the subtitle wording. Replay the middle section as well, since matching the endpoints doesn't prove that every caption is synchronized. For irregular timing drift, [Subtitle Edit's point-sync documentation](https://subtitleedit.github.io/subtitleedit/features/point-sync.html) explains when additional synchronization points may help."
          }
        ]
      },
      {
        "id": "adjust-srt-file-timing-for-a-constant-delay",
        "title": "Adjust SRT file timing for a constant delay",
        "blocks": [
          {
            "type": "p",
            "text": "If your captions are always early or late by the same amount, use the [SRT Timing Adjuster](/srt-timing-adjuster) instead."
          },
          {
            "type": "p",
            "text": "For example, you added a three-second introductory logo to an approved video, but the subtitle file still follows the original cut. Move the captions three seconds later and save the adjusted SRT."
          },
          {
            "type": "p",
            "text": "If only one section changed, repair the individual timestamps and text in our [online subtitle editor](/srt-editor-online). Avoid stretching an entire caption track to fix an isolated edit. Our [subtitle synchronization guide](/blog/fix-subtitles-out-of-sync) explains how to diagnose more complicated timing problems."
          }
        ]
      },
      {
        "id": "how-to-add-captions-in-davinci-resolve-from-an-srt-file",
        "title": "How to add captions in DaVinci Resolve from an SRT file",
        "blocks": [
          {
            "type": "p",
            "text": "Once the corrected subtitles are ready, bring them into your project:"
          },
          {
            "type": "steps",
            "items": [
              "Open the Edit page and select the correct timeline.",
              "Use the subtitle import command, such as **File > Import > Subtitle** where available in your version, and choose the corrected SRT.",
              "Place the imported subtitle media on a subtitle track, aligning its first cue with the corresponding moment in the video.",
              "Check the opening, middle and ending before applying track-wide styling.",
              "Adjust font, size and position using the Inspector."
            ]
          },
          {
            "type": "p",
            "text": "Blackmagic Design's [official Edit page overview](https://www.blackmagicdesign.com/products/davinciresolve/edit/) confirms SRT import, subtitle track editing and styling support. Its [Resolve editor's training guide](https://documents.blackmagicdesign.com/UserManuals/DaVinci-Resolve-18-Editors-Guide.pdf#page=465) also demonstrates the subtitle import workflow."
          }
        ]
      },
      {
        "id": "be-careful-with-the-timeline-start-timecode",
        "title": "Be careful with the timeline start timecode",
        "blocks": [
          {
            "type": "p",
            "text": "A Resolve timeline might begin at 01:00:00:00 rather than zero. An SRT cue timed twelve seconds from the start of the video should still appear twelve seconds into the matching timeline."
          },
          {
            "type": "p",
            "text": "When entering correction references in AENural, use elapsed time from the video start. Don't add the timeline's start-time offset to your SRT and then apply that same offset again when placing the subtitle track."
          }
        ]
      },
      {
        "id": "do-you-need-auto-captions-in-resolve-to-import-subtitles",
        "title": "Do you need auto captions in Resolve to import subtitles?",
        "blocks": [
          {
            "type": "p",
            "text": "No new speech recognition is needed when you already have a reviewed SRT. If you don't have one, create it with [AENural's AI Caption Generator Studio](/auto-caption-generator) before importing."
          }
        ]
      },
      {
        "id": "make-your-subtitle-handoff-smoother",
        "title": "Make your subtitle handoff smoother",
        "blocks": [
          {
            "type": "p",
            "text": "Keep the original file, the corrected SRT and the matching video revision together. When working across editing applications, synchronized subtitles are far easier to reuse than manually repaired timeline blocks."
          },
          {
            "type": "p",
            "text": "Start with [AENural's Subtitle Sync Fixer](/subtitle-sync-fixer) and choose the correction that matches your timing problem before returning to Resolve."
          }
        ]
      }
    ]
  },
  {
    "slug": "davinci-resolve-subtitle-export",
    "title": "DaVinci Resolve Subtitle Export: Turn One SRT Into Multiple Deliverables",
    "seoTitle": "DaVinci Resolve Subtitle Export: SRT, VTT & TXT",
    "description": "Export an SRT from DaVinci Resolve, then use AENural's free converters to create WebVTT captions and readable TXT transcripts without re-rendering.",
    "category": "Subtitle Tutorials",
    "keyword": "DaVinci Resolve export subtitles",
    "intent": "Export one SRT from DaVinci Resolve and convert it to VTT and TXT deliverables",
    "kind": "tutorial",
    "introduction": "Imagine delivering a finished tutorial to a client. They want subtitles for YouTube, captions for their website's video player and a plain-text transcript for their content team. All three requests come from the same approved video, yet each requires a different file.\n\nRather than reopening DaVinci Resolve for every request, export a reviewed SRT file once. With [AENural's SRT to VTT converter](/srt-to-vtt) and other free subtitle conversion tools, you can prepare the remaining deliverables directly in your browser without generating the captions again.",
    "sections": [
      {
        "id": "how-to-export-subtitles-as-an-srt-from-davinci-resolve",
        "title": "How to export subtitles as an SRT from DaVinci Resolve",
        "blocks": [
          {
            "type": "p",
            "text": "Before exporting, confirm that the caption track matches the final video. If you're still preparing the track, our [DaVinci Resolve SRT import guide](/blog/davinci-resolve-import-srt) covers the earlier stages."
          },
          {
            "type": "p",
            "text": "For a separate subtitle export, follow this workflow:"
          },
          {
            "type": "steps",
            "items": [
              "Open the **Deliver** page with the final timeline selected.",
              "Choose your render settings and locate **Subtitle Settings** in the Video section.",
              "Enable **Export Subtitle** and select **As a separate file**.",
              "Choose SRT and confirm the required subtitle track.",
              "Add the job to the render queue, render and locate the exported SRT alongside the video."
            ]
          },
          {
            "type": "p",
            "text": "Menu labels can differ between releases. Blackmagic Design's [editor training guide](https://documents.blackmagicdesign.com/UserManuals/DaVinci-Resolve-18-Editors-Guide.pdf#page=472) demonstrates these settings."
          },
          {
            "type": "p",
            "text": "Choose **Burn into video** for a separate video version if permanently visible text is required. Keep the clean version and the editable subtitle file as well."
          }
        ]
      },
      {
        "id": "convert-your-srt-to-vtt-for-website-videos",
        "title": "Convert your SRT to VTT for website videos",
        "blocks": [
          {
            "type": "p",
            "text": "A client may request a VTT file because their website uses a native HTML5 video player. [Blackmagic's current Edit page documentation](https://www.blackmagicdesign.com/products/davinciresolve/edit/) lists WebVTT among Resolve's subtitle export formats. But if you have already delivered an SRT, there's no need to reopen the project just to create another format."
          },
          {
            "type": "p",
            "text": "Open the AENural converter, upload the SRT and download the resulting VTT. It's free, requires no signup and accepts files up to 10 MB and 10,000 cues."
          },
          {
            "type": "p",
            "text": "Here's a simple example of the format conversion:"
          },
          {
            "type": "table",
            "caption": "",
            "headers": [
              "Detail",
              "SRT",
              "WebVTT"
            ],
            "rows": [
              [
                "File extension",
                ".srt",
                ".vtt"
              ],
              [
                "Example timestamp",
                "00:00:12,500",
                "00:00:12.500"
              ],
              [
                "Required header",
                "None",
                "WEBVTT"
              ],
              [
                "Typical destination",
                "Video editors and caption uploads",
                "Website video players"
              ]
            ]
          },
          {
            "type": "p",
            "text": "The timestamp still represents exactly the same moment. The converter preserves the caption wording and cue times while adapting the file structure."
          },
          {
            "type": "p",
            "text": "For a website implementation, [MDN's HTML track element documentation](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/track) explains how to attach WebVTT captions to a video."
          }
        ]
      },
      {
        "id": "turn-exported-subtitles-into-a-readable-transcript",
        "title": "Turn exported subtitles into a readable transcript",
        "blocks": [
          {
            "type": "p",
            "text": "Your subtitle export can also become a useful writing resource. Perhaps the content team needs interview quotes, lesson notes or copy for a blog post."
          },
          {
            "type": "p",
            "text": "Use AENural's [SRT to TXT converter](/srt-to-txt) to extract the existing dialogue without carrying over timestamps or cue numbers. Choose one cue per line for easier proofreading, or paragraph text for a more continuous reading experience."
          },
          {
            "type": "p",
            "text": "Unlike a new video transcription, this process reuses the words already contained in your approved subtitles. Check the extracted transcript before publishing because conversion does not correct errors or identify missing speakers."
          },
          {
            "type": "p",
            "text": "Keep the original SRT, since a plain TXT file cannot serve as synchronized captions."
          }
        ]
      },
      {
        "id": "what-if-a-client-sends-vtt-instead-of-srt",
        "title": "What if a client sends VTT instead of SRT?",
        "blocks": [
          {
            "type": "p",
            "text": "Sometimes a website team returns an updated WebVTT caption track, but your editing workflow requires SubRip. AENural's [VTT to SRT converter](/vtt-to-srt) can prepare the required format while preserving cue text and timing."
          },
          {
            "type": "p",
            "text": "WebVTT-specific styling and positioning information may be removed during conversion. Keep the original VTT if its display settings matter."
          }
        ]
      },
      {
        "id": "deliver-the-right-file-for-each-destination",
        "title": "Deliver the right file for each destination",
        "blocks": [
          {
            "type": "table",
            "caption": "",
            "headers": [
              "Client requirement",
              "Suggested deliverable"
            ],
            "rows": [
              [
                "Selectable YouTube captions",
                "SRT"
              ],
              [
                "Embedded website video player",
                "VTT"
              ],
              [
                "Interview quotes or lesson notes",
                "TXT"
              ],
              [
                "Fixed caption design for social media",
                "Video with burned-in subtitles"
              ]
            ]
          },
          {
            "type": "p",
            "text": "YouTube's [supported subtitle file requirements](https://support.google.com/youtube/answer/2734698) confirm that basic UTF-8 SRT files are accepted without styling markup. If you spot a last-minute spelling mistake, correct the master using our [online subtitle editor](/srt-editor-online), then regenerate the relevant conversion copies. For a burned-in video, update the Resolve project and render that version again."
          }
        ]
      },
      {
        "id": "one-approved-subtitle-file-fewer-repeated-exports",
        "title": "One approved subtitle file, fewer repeated exports",
        "blocks": [
          {
            "type": "p",
            "text": "Save a clearly named SRT master alongside the finished video. For example, use `lesson-02-v3-en.srt`, `lesson-02-v3-en.vtt` and `lesson-02-v3-en.txt` to identify the matching revision and language. Open each file before delivery."
          },
          {
            "type": "p",
            "text": "AENural's subtitle converters make it easier to reuse the work you have already completed. Start with the [free SRT to VTT converter](/srt-to-vtt) when you need website-ready captions, and keep your DaVinci Resolve project for changes that actually require editing or rendering the video."
          }
        ]
      }
    ]
  },
  {
    "slug": "davinci-resolve-subtitle-track-style",
    "title": "DaVinci Resolve Subtitle Styles: Make Your Captions Easier to Read",
    "seoTitle": "DaVinci Resolve Subtitle Styles for Readable Captions",
    "description": "Make DaVinci Resolve subtitles easier to read. Use AENural's free Subtitle Editor to fix line breaks, check reading speed and prepare captions for styling.",
    "category": "Auto Captions",
    "keyword": "DaVinci Resolve subtitle styles",
    "intent": "Make DaVinci Resolve subtitles easier to read by fixing wording, line breaks and reading speed before styling",
    "kind": "workflow",
    "introduction": "You've found a font you love, picked the perfect caption position and applied the same style across your DaVinci Resolve timeline. Then one long sentence appears, wraps onto three lines and covers part of your shot.\n\nThe obvious solution is to reduce the font size. But what if the problem is the subtitle text itself?\n\nBefore changing your entire DaVinci Resolve subtitle track style, try [AENural's free online Subtitle Editor](/srt-editor-online). It gives you a separate space to refine your captions, check reading speed and correct awkward line breaks without spending your editing session adjusting individual text boxes.",
    "sections": [
      {
        "id": "why-good-subtitle-design-starts-with-the-words",
        "title": "Why good subtitle design starts with the words",
        "blocks": [
          {
            "type": "p",
            "text": "Imagine watching a cooking tutorial on your phone. A subtitle disappears while you're still reading it. Even beautiful typography won't solve that problem."
          },
          {
            "type": "p",
            "text": "This is particularly common with video captions created using an AI caption generator. The transcript may be accurate, but its sentences still need to be arranged for comfortable reading."
          },
          {
            "type": "p",
            "text": "Check three things before styling:"
          },
          {
            "type": "checklist",
            "items": [
              "**Long captions:** Text that occupies too much of the frame.",
              "**Awkward breaks:** Words that belong together but appear on separate lines.",
              "**Fast captions:** Too much information displayed for too little time."
            ]
          },
          {
            "type": "p",
            "text": "Fixing these issues first allows you to keep a larger, more legible font throughout your project instead of shrinking every subtitle to accommodate a few difficult sentences."
          }
        ]
      },
      {
        "id": "how-to-improve-subtitle-readability-with-aenural",
        "title": "How to improve subtitle readability with AENural",
        "blocks": [
          {
            "type": "p",
            "text": "Open the [Subtitle Editor](/tools/srt-editor) and upload an SRT file or VTT file. Edit individual captions, correct timestamps and use find and replace for repeated spelling errors. Undo and redo are also available."
          },
          {
            "type": "p",
            "text": "To fix a difficult caption:"
          },
          {
            "type": "steps",
            "items": [
              "Identify a crowded caption using its text and reading-speed indicator.",
              "Move the line break to a logical phrase boundary where necessary.",
              "Listen to the corresponding audio in Resolve before adjusting the cue's start or end time.",
              "If a sentence needs splitting, create shorter cues aligned with the speech.",
              "Download the corrected SRT and keep it as a separate revision."
            ]
          },
          {
            "type": "p",
            "text": "For example, consider this original line break:"
          },
          {
            "type": "quote",
            "text": "Please send the revised file to the\nediting team."
          },
          {
            "type": "p",
            "text": "A more natural arrangement would be:"
          },
          {
            "type": "quote",
            "text": "Please send the revised file\nto the editing team."
          },
          {
            "type": "p",
            "text": "The wording and timing remain unchanged, but the second version is easier to follow because it keeps the phrase together. This approach follows the [DCMP captioning guidance on logical line division](https://dcmp.org/learn/captioningkey/597DCMP)."
          }
        ]
      },
      {
        "id": "check-reading-speed-before-choosing-a-font-size",
        "title": "Check reading speed before choosing a font size",
        "blocks": [
          {
            "type": "p",
            "text": "Characters per second (CPS) measures how quickly someone needs to read a subtitle. A caption containing 64 characters displayed for two seconds has a reading speed of 32 CPS."
          },
          {
            "type": "p",
            "text": "For comparison, [Netflix's English (USA) timed-text guidelines](https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide) specify up to 20 CPS for adult programming. That is a delivery-specific benchmark, not a universal rule."
          },
          {
            "type": "p",
            "text": "AENural displays reading-speed information beside individual cues, helping you identify which captions deserve closer attention. Simply adding a line break will not reduce the amount of text viewers must read. If the timing allows, give the sentence more screen time or divide it into appropriately timed cues."
          },
          {
            "type": "p",
            "text": "Our [subtitle reading speed guide](/blog/subtitle-reading-speed-cps) explains how to interpret these indicators without introducing synchronization problems."
          }
        ]
      },
      {
        "id": "apply-a-consistent-subtitle-track-style-in-davinci-resolve",
        "title": "Apply a consistent subtitle track style in DaVinci Resolve",
        "blocks": [
          {
            "type": "p",
            "text": "Once the wording and timing are ready, bring the revised subtitles into your project. If you're unfamiliar with the process, follow our [DaVinci Resolve SRT import guide](/blog/davinci-resolve-import-srt)."
          },
          {
            "type": "p",
            "text": "On the Edit page, select your subtitle track and open the Inspector. As described in [Blackmagic Design's official Edit page overview](https://www.blackmagicdesign.com/products/davinciresolve/edit), the track controls allow you to customize typography, size, color and placement."
          },
          {
            "type": "p",
            "text": "Start with a medium-weight sans-serif font and enough contrast to remain readable on bright and dark shots. If one cue still looks different, check its individual style before changing the whole track. Reserve overrides for genuine exceptions, such as avoiding a lower-third graphic."
          },
          {
            "type": "p",
            "text": "AENural edits the subtitle content and timing; Resolve remains responsible for its visual appearance."
          }
        ]
      },
      {
        "id": "adapt-the-same-captions-for-vertical-and-horizontal-video",
        "title": "Adapt the same captions for vertical and horizontal video",
        "blocks": [
          {
            "type": "p",
            "text": "A caption that fits a widescreen YouTube tutorial might become crowded in a vertical Reel or Short. Before reducing the font, revisit the line breaks and check the caption position against the new frame."
          },
          {
            "type": "p",
            "text": "Our [vertical video caption placement guide](/blog/vertical-video-caption-placement) shows how to avoid covering faces, key actions and interface overlays."
          },
          {
            "type": "p",
            "text": "Keep a clean timed-text master for both versions. Standard SRT files do not reliably preserve custom fonts, backgrounds or animations."
          }
        ]
      },
      {
        "id": "make-readability-your-first-styling-decision",
        "title": "Make readability your first styling decision",
        "blocks": [
          {
            "type": "p",
            "text": "Whether you generate auto captions or write them manually, prioritize comfortable reading."
          },
          {
            "type": "p",
            "text": "Fix wording, timing and line breaks with AENural's Subtitle Editor, then let Resolve handle the design. Your captions should feel like a natural part of the video, not another task your audience has to complete."
          }
        ]
      }
    ]
  },
{
  slug:"import-srt-capcut-desktop-web",title:"How to Import SRT Into CapCut: Desktop, Web and Mobile Differences",seoTitle:"Import SRT Into CapCut: Desktop and Web Guide",description:"Follow CapCut's documented SRT import paths, understand mobile limitations and check imported timing before styling the captions.",category:"Subtitle Tutorials",keyword:"import SRT CapCut",intent:"Import existing subtitles using the appropriate CapCut platform",kind:"tutorial",
  introduction:"CapCut's current help documents SRT import on Desktop and Web, while direct subtitle-file import is not supported in its Mobile app. Choose the right import workflow for your SRT file, then check the captions against the matching video. Generating captions, importing SRT and exporting subtitles are separate capabilities.",
  sections:[
{
  "id": "aenural-capcut-handoff",
  "title": "Prepare the SRT in AENural, then use the correct import control",
  "blocks": [
    {
      "type": "steps",
      "items": [
        "Open [AENural’s Subtitle Editor](/srt-editor-online), select **Upload subtitle file** and choose the SRT source. Review **Subtitle text**, **Start** and **End**, then select **Download SRT** if you make corrections.",
        "On CapCut Desktop, open the matching project and use **Captions > Add Captions** to import your reviewed subtitle file, following the current Desktop help.",
        "On CapCut Web, open **Captions** on the left, choose **Upload caption file** and select the SRT. The official Web instructions do not support a TXT import here.",
        "After import, inspect the individual timed blocks against your video. Do this before applying a template across the whole track."
      ]
    },
    {
      "type": "p",
      "text": "A short compatibility fixture can narrow a rejection. Use [the original two-cue sample](/blog/srt-vs-vtt-subtitle-formats/sample.srt) in a disposable project: its first cue starts at 1.250 seconds and its last ends at 6.500. If it imports, return to the real file and inspect its syntax, encoding and time origin. The fixture is not meant to match your footage."
    },
    {
      "type": "p",
      "text": "CapCut’s Mobile app currently lacks direct SRT/TXT import according to its own help. That limitation is different from whether it can generate captions from speech. Use a supported Desktop/Web workflow rather than searching the mobile text panel for a feature the documentation does not offer. Keep account and version differences recorded during the real import test. Recheck after a template changes the caption’s line wrapping or size."
    }
  ]
},
    {id:"platform-choice",title:"Choose the supported import surface",blocks:[table("Official import guidance checked 4 November 2026",["Platform","Documented path"],[["Desktop","Captions > Add Captions, then import the file."],["Web","Captions, then the caption-file upload control for SRT."],["Mobile","No direct SRT/TXT import in the current help article; consider a supported Desktop/Web project workflow."]]),p("CapCut's [subtitle-import help](https://www.capcut.com/help/how-to-import-subtitles) distinguishes these platforms and notes that Web accepts SRT rather than TXT. Check your current account and release because product options can change; do not assume an old mobile screenshot proves a desktop feature is missing.")]},
    {id:"prepare-import",title:"Prepare the subtitle and video together",blocks:[steps("Keep the original SRT and use the exact video edit it was timed against.","Open the relevant CapCut project and use its documented caption-file import control.","Confirm text appears as timed caption content, then compare an opening, middle and final line with the audio.","Review text and timing before applying a visual template or track-wide style."),p("Check the actual file extension and plain-text syntax if import fails. A transcript saved with .srt at the end is not a timed subtitle file. Use the [Subtitle Editor](/srt-editor-online) for cue-level corrections, or the [invalid-SRT checklist](/blog/fix-invalid-srt-file).")]},
    {id:"project-handoff",title:"Preserve editable project content",blocks:[p("If you move a project between supported CapCut surfaces, confirm the captions remain editable after the transfer. Exporting a finished video and reimporting that video is a different operation: text already rendered into the picture is not restored as independent caption blocks."),p("Keep the SRT source outside the project as well. That gives you a reviewed timed-text master if a template, sync operation or future application update changes how project captions are represented."),note("Import is not proof of re-export","An application can accept a subtitle file while applying different conditions to subtitle-file export. Test the final deliverable before committing to a long project.")]},
    {id:"final-check",title:"Review the actual destination",blocks:[checklist("The complete subtitle text imported in the correct language.","Caption timing matches the final video edit.","Long lines and special characters remain readable.","A separate export test confirms the file or video needed for delivery."),p("For generation from speech instead of an existing file, use the separate [CapCut auto-caption workflow](/blog/capcut-auto-captions-review). Keep these entry points distinct so you do not replace already reviewed captions with a new automatic transcript unnecessarily.")]}
  ]
},
  {
    "slug": "capcut-auto-captions-review",
    "title": "CapCut Auto Captions: A Free Gemini-Powered Alternative From AENural",
    "seoTitle": "CapCut Auto Captions Alternative | AENural Gemini AI",
    "description": "Looking for a CapCut auto captions alternative? Use AENural's Gemini-powered AI Caption Studio to generate, edit, style and export video subtitles.",
    "category": "Auto Captions",
    "keyword": "CapCut auto captions alternative",
    "intent": "Use AENural Gemini Caption Studio as a CapCut auto captions alternative",
    "kind": "comparison",
    "introduction": "You're ready to post a Reel, but the automatic captions missed a sentence, spelled your name incorrectly or appeared at the wrong moment. Suddenly, finishing a short clip takes longer than editing the video itself.\n\nCapCut auto captions can be useful, but they're not your only option. [AENural's AI Caption Generator Studio](/auto-caption-generator) uses Google's Gemini AI to turn spoken dialogue into editable, word-timed captions. You can generate subtitles, customize their appearance and export them directly from your browser, even if you edit your videos in a different application.",
    "sections": [
      {
        "id": "what-makes-aenural-s-gemini-powered-captions-different",
        "title": "What makes AENural's Gemini-powered captions different?",
        "blocks": [
          {
            "type": "p",
            "text": "AENural combines video transcription, caption editing and visual styling in one workspace. The studio extracts the soundtrack from your video in the browser and sends the extracted audio to Gemini for transcription, rather than uploading the entire video picture."
          },
          {
            "type": "p",
            "text": "Google's [Gemini audio understanding documentation](https://ai.google.dev/gemini-api/docs/audio) explains how its AI can analyze audio and produce text responses."
          },
          {
            "type": "p",
            "text": "For creators, that means the studio works as a video transcript generator while keeping the recognized words connected to their timing. You get a working subtitle draft instead of having to type each line from scratch. You can also review the wording before deciding how the captions should look."
          }
        ]
      },
      {
        "id": "how-to-generate-ai-captions-with-aenural-studio",
        "title": "How to generate AI captions with AENural Studio",
        "blocks": [
          {
            "type": "p",
            "text": "**1. Upload your finished video**"
          },
          {
            "type": "p",
            "text": "Open Caption Studio and select your video. Supported browser-decodable formats include MP4, MOV and WebM. You can work with files up to 500 MB and 30 minutes long."
          },
          {
            "type": "p",
            "text": "For the smoothest subtitle workflow, use the final video cut so later edits don't shift the original caption timing."
          },
          {
            "type": "p",
            "text": "**2. Generate your captions with Gemini**"
          },
          {
            "type": "p",
            "text": "Start the caption generation. The studio uses Gemini to transcribe video to text and prepare timed captions. Listen to the recording while reviewing the generated transcript, especially where people speak quickly or background noise competes with dialogue."
          },
          {
            "type": "p",
            "text": "**3. Edit and style the text**"
          },
          {
            "type": "p",
            "text": "Correct names, numbers, missed words and punctuation. Then choose a caption style and customize the font, color, placement and motion."
          },
          {
            "type": "p",
            "text": "For TikTok, Instagram Reels or YouTube Shorts, try short word groups with a clear visual emphasis. Longer videos may benefit from simple, stable subtitle lines. Our [vertical video caption placement guide](/blog/vertical-video-caption-placement) explains how to keep captions away from faces and app controls."
          },
          {
            "type": "p",
            "text": "**4. Export the result**"
          },
          {
            "type": "p",
            "text": "Download a captioned MP4 or WebM if your browser supports video encoding, or export an SRT or VTT subtitle file for further editing. The free studio requires no account or purchase, and rendered video exports carry an AENural watermark."
          }
        ]
      },
      {
        "id": "capcut-auto-captions-vs-aenural-caption-studio",
        "title": "CapCut auto captions vs. AENural Caption Studio",
        "blocks": [
          {
            "type": "p",
            "text": "Both tools help turn speech into on-screen text, but which fits your project better?"
          },
          {
            "type": "table",
            "caption": "",
            "headers": [
              "Feature",
              "AENural Caption Studio",
              "CapCut"
            ],
            "rows": [
              [
                "Main workflow",
                "Browser-based caption generation and styling",
                "Captions within a video-editing project"
              ],
              [
                "Text and timing",
                "Editable, word-timed captions",
                "Automatic captions with editing controls"
              ],
              [
                "Subtitle export",
                "SRT and VTT",
                "Available options vary by platform and version"
              ],
              [
                "Finished video",
                "Captioned MP4 or WebM, subject to browser support",
                "Render through the video editor"
              ]
            ]
          },
          {
            "type": "p",
            "text": "If you're already editing a complex timeline in CapCut, its built-in caption tools can be convenient. If your footage is finished and you mainly need an online subtitle generator, AENural offers a dedicated captioning workflow."
          },
          {
            "type": "p",
            "text": "Check [CapCut's official auto captions guide](https://www.capcut.com/help/how-to-recognise-subtitles) and its [caption export troubleshooting page](https://www.capcut.com/help/captions-fail-to-export) for current platform-specific options."
          }
        ]
      },
      {
        "id": "don-t-skip-the-caption-review",
        "title": "Don't skip the caption review",
        "blocks": [
          {
            "type": "p",
            "text": "Even a helpful video caption generator can misunderstand speech. Imagine a product tutorial where the speaker says, \"This does not require payment,\" but the generated caption leaves out \"not.\" One missing word completely changes the message."
          },
          {
            "type": "p",
            "text": "Replay uncertain phrases, check that captions follow speaker changes and watch the exported clip on a phone. If you notice an error after downloading the SRT file, our [online subtitle editor](/srt-editor-online) lets you correct the text and timestamps without regenerating everything."
          }
        ]
      },
      {
        "id": "can-i-use-aenural-captions-in-capcut-or-after-effects",
        "title": "Can I use AENural captions in CapCut or After Effects?",
        "blocks": [
          {
            "type": "p",
            "text": "Yes. Export the reviewed SRT for a compatible editor. Our [CapCut SRT import guide](/blog/import-srt-capcut-desktop-web) covers Desktop and Web workflows."
          },
          {
            "type": "p",
            "text": "For custom motion graphics, use the SRT as a timing reference or a compatible text-layer importer in After Effects. Our [After Effects caption animation guide](/blog/after-effects-caption-text-animators) explains how to animate the text."
          }
        ]
      },
      {
        "id": "try-a-different-way-to-create-auto-captions",
        "title": "Try a different way to create auto captions",
        "blocks": [
          {
            "type": "p",
            "text": "A clean, accurate caption track shouldn't require endless manual typing. Give [AENural's free AI caption generator](/auto-caption-generator) a short clip, review the Gemini-generated words, choose a style and export the format that suits your project. Start small and see how it fits your editing routine."
          }
        ]
      }
    ]
  },
{
  slug:"capcut-srt-export-missing",title:"CapCut SRT Export Missing? Check Caption Type, Platform and Export Mode",seoTitle:"CapCut SRT Export Missing: A Diagnostic Guide",description:"Distinguish automatic captions from ordinary text, check caption export settings and preserve a timed master when CapCut's export options differ.",category:"Subtitle Tutorials",keyword:"CapCut export SRT missing",intent:"Diagnose inability to export a timed caption file",kind:"troubleshooting",
  introduction:"If you cannot export an [SRT file](/srt-editor-online) from CapCut, check whether the text was created as recognized captions, whether you selected caption export instead of only video export, and what your current platform/account supports. Do not rename a TXT file or assume ordinary text layers can be exported as a timed subtitle track.",
  sections:[
{
  "id": "validate-capcut-fallback",
  "title": "Inspect what you actually managed to export",
  "blocks": [
    {
      "type": "steps",
      "items": [
        "If CapCut offers an SRT, save it and open [AENural’s Subtitle Editor](/srt-editor-online). Select **Upload subtitle file** and choose that exact export.",
        "Check that its numbered cues contain **Start**, **End** and **Subtitle text**, including a recently corrected line. Compare them with the intended video, then save **Download SRT** only if you make a further correction.",
        "If the only export is TXT, open it as plain text first. Determine whether it contains genuine per-cue timing or only a reading transcript before attempting a conversion."
      ]
    },
    {
      "type": "p",
      "text": "CapCut’s help suggests TXT as an alternative in some export failures, but a timing-free transcript cannot recreate measured cue boundaries by itself. AENural’s SRT-to-TXT converter works in the opposite direction and does not reconstruct lost CapCut timing. Keep the project and any earlier timed master until the required output is confirmed."
    },
    {
      "type": "p",
      "text": "For a reproducible support note, record platform, version, caption origin, visible export choices and the result of the short test. Leave credentials and private recordings out of public reports. A precise description is more useful than repeatedly renaming the same file or regenerating an already edited transcript."
    }
  ]
},
    {id:"identify-text-type",title:"Identify what kind of text you have",blocks:[p("Recognized captions, manually typed text, imported subtitles and decorative template text can look similar in a video preview. Their export behavior can differ. Inspect how the content was created before treating a missing SRT as a file-system problem."),p("CapCut's [caption-export troubleshooting page](https://www.capcut.com/help/captions-fail-to-export), checked on 4 November 2026, says export requires automatically recognized captions and documents SRT/TXT caption-export controls. Follow the help for the actual platform and verify the options displayed on your account.")]},
    {id:"export-mode",title:"Check the output mode",blocks:[steps("Duplicate or save the editable project before changing caption content.","Open export settings and look specifically for Caption Export, rather than assuming Video Export creates an SRT too.","Choose SRT when a timed caption file is required. Choose TXT only when a readable transcript is the intended output.","Export a short test and open the resulting file independently before repeating the workflow for a long project."),p("A video export can contain the words as pixels while leaving you without a separate subtitle file. A TXT export may contain only words and no timing. Neither can be made into a valid timed subtitle simply by changing the extension.")]},
    {id:"when-options-differ",title:"When your interface differs from a tutorial",blocks:[{type:"decisions",items:[{label:"The current app shows a plan/access restriction",action:"Record the actual restriction",detail:"Use a supported alternative or deliverable; do not assume every feature is free."},{label:"Your text is not recognized caption content",action:"Preserve its existing text and times",detail:"Do not overwrite the only edited copy by regenerating speech blindly."},{label:"The file exports but cannot be saved correctly",action:"Check the path and file contents",detail:"Use the official troubleshooting guidance and a short descriptive filename."}]},p("An old forum post can establish that somebody encountered a problem, not that the same behavior applies to your current version. Record platform, full version and caption source so a support request describes a reproducible case.")]},
    {id:"fallback-without-guessing",title:"Keep a useful fallback",blocks:[p("Keep a reviewed SRT outside the project when you have one. For newly generated captions, test export before detailed design work. If timing has been lost, plan a real timing pass rather than distributing a paragraph's words evenly and calling it synchronized."),checklist("The output actually contains start/end timestamps.","Its language and full cue range are correct.","Caption count and text match the intended revision.","The file plays with the final video in the receiving application."),p("Use [SRT to TXT](/srt-to-txt) when your next task is reading text, or the [Subtitle Editor](/srt-editor-online) for a valid timed file. Those tasks do not recover missing CapCut project data automatically.")]}
  ]
}
];
