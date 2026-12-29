import { type EditorialDraft, p, steps, checklist, table, code, note, flow } from "../draft-model.ts";

export const captionCraftDrafts: EditorialDraft[] = [
{
  slug:"srt-to-mp4-subtitle-video-explained",title:"SRT to MP4 Explained: A Subtitle Video Is Not Your Captioned Footage",seoTitle:"SRT to MP4: Subtitle Video vs Captioned Footage",description:"Understand what an SRT-to-MP4 export contains, why it may be silent, and how to choose between subtitle video, sidecar captions and burned-in text.",category:"Subtitle Tutorials",keyword:"SRT to MP4",intent:"Distinguish a subtitle-only video from adding captions to existing footage",kind:"comparison",
  introduction:"An SRT file contains timed text, not the original footage or audio. A subtitle-only MP4 renders that text into a new video. To put captions permanently onto your existing recording, use an editing or encoding workflow that combines both sources. Check the output type before choosing a converter.",
  sections:[
    {id:"three-deliverables",title:"Choose the deliverable you actually need",blocks:[table("Different outputs from the same subtitle source",["Deliverable","Contains","Typical purpose"],[["SRT sidecar","Text and timing, with no video or audio.","A compatible player displays selectable captions."],["Subtitle-only MP4","Rendered text on a video background.","A separate visual caption asset or timing reference."],["Captioned original video","Your footage plus rendered captions, and intended audio.","Permanent captions in the finished video image."]]),p("Two files ending in .mp4 can contain very different things. Inspect the picture, duration and audio rather than assuming an MP4 extension means the original recording has been captioned.")]},
    {id:"aenural-output",title:"What AENural's SRT-to-MP4 tool makes",blocks:[p("The current [SRT to MP4 tool](/srt-to-mp4) creates a silent video of caption text on a solid background. It does not include your original video or audio. Its interface offers its supported output choices and limits; treat it as a subtitle-video tool, not a general footage importer."),flow("Two separate production paths","Timed subtitle file","Subtitle-only render OR footage-plus-subtitles edit","Inspect the resulting media"),p("Suppose your first cue begins at 5 seconds and the last ends at 42 seconds. The initial gap belongs to that subtitle timeline. If you place the rendered asset over another video at the wrong start position, its text will not magically realign to the speech.")]},
    {id:"compositing-limits",title:"Check the background before treating it as an overlay",blocks:[p("A solid-background caption video is not automatically transparent. Putting it above footage may cover the picture. A blending or keying operation can change appearance and may also damage text edges. Test the intended editor workflow before rendering a long asset."),p("If you need permanent captions, a compatible subtitle import and burn-in workflow can avoid that extra compositing step. [HandBrake's subtitle documentation](https://handbrake.fr/docs/en/1.11.0/advanced/subtitles.html) distinguishes hard-burned subtitles from selectable subtitle tracks. Choose deliberately; neither is interchangeable with a silent caption reference."),note("Keep the editable text","Rendering turns subtitle appearance into pixels. Retain the SRT master so a wording change does not require recreating the transcript from the video image.")]},
    {id:"render-with-aenural",title:"Make a subtitle-only MP4 in AENural",blocks:[steps("Open [SRT to MP4](/srt-to-mp4), select **Choose SRT file** and load your reviewed subtitles. This particular tool accepts up to 500 cues on a two-minute timeline; it does not import your camera recording.","Under **Resolution**, choose 480p or 720p. Under **Background**, choose black with white text or white with dark text. These are the current options; this renderer does not offer a transparent background or 4K export.","Check the displayed duration, measured from zero to the last cue's end, then select **Render MP4**. Keep the tab open while the progress indicator runs.","When **MP4 ready** appears, play the preview and select **Download MP4**. If you change the background or resolution, render again to create a matching output."),p("To follow a small example, use [the two-cue subtitle sample](/blog/srt-vs-vtt-subtitle-formats/sample.srt). It ends at 6.5 seconds, so expect a short silent caption video, including the gap before its first cue. Hearing no sound is expected here. If you need the presenter's speech and original picture, choose a footage-plus-subtitles workflow instead of trying to recover them from this SRT-only export.")]},
    {id:"test-the-result",title:"Verify the file before delivery",blocks:[checklist("Open the exported video independently and confirm what its picture contains.","Check whether audio is expected and actually present.","Inspect the opening gap, several cue transitions and the final caption.","Compare output dimensions, background and readability with the intended use."),p("For selectable web captions, use [SRT to VTT](/srt-to-vtt) instead. For text corrections, edit the subtitle master before rendering. Matching the task to the output prevents a technically valid download from becoming the wrong production asset.")]}
  ]
},
{
  slug:"subtitle-line-breaks-readable-captions",title:"Subtitle Line Breaks: Make Captions Easier to Read Without Rewriting Them",seoTitle:"Subtitle Line Breaks: A Practical Editing Guide",description:"Break caption lines at meaningful phrases, preserve speaker turns, and test actual rendering instead of treating one character count as a universal rule.",category:"Subtitle Tutorials",keyword:"subtitle line breaks",intent:"Improve visual segmentation of existing caption text",kind:"tutorial",
  introduction:"For readable video captions, [break lines](/srt-editor-online) at meaningful phrase boundaries while preserving the speaker's words. Keep names and short grammatical units together where practical, then test the result at the delivered video size. Line length, font width and timing interact; a fixed character count alone cannot guarantee readable captions.",
  sections:[
    {id:"break-for-meaning",title:"Read the sentence before moving the break",blocks:[{type:"caption-example",label:"Original illustrative line-break comparison",variants:[{label:"Awkward",text:"We spoke to Dr.\nMaya Chen after the recording."},{label:"Clearer",text:"We spoke to Dr. Maya Chen\nafter the recording."}]},p("The second version keeps the name together and separates a meaningful phrase. It is an editorial example, not a universal instruction to make the first line longer. A narrower frame or larger font may require different segmentation."),p("Avoid leaving a short function word stranded when a more natural break is available. Read the complete sentence aloud, then inspect how each line is understood on its own. A visually balanced block can still be confusing if it separates a name, a number from its unit, or a tightly connected phrase.")]},
    {id:"line-and-cue",title:"A line break is different from a cue boundary",blocks:[table("Choose the smaller necessary change",["Problem","Possible change","What must remain true"],[["A sentence fits the duration but wraps awkwardly","Move the line break inside the cue.","Words and cue times remain intact."],["Too much text for one display interval","Split into multiple timed cues.","Each piece follows the audio and stays readable."],["Two speakers share a block","Review speaker segmentation.","Readers can identify who says each line."]]),p("An SRT newline is not the same as the ASS sequence `\\N`. Aegisub documents its own wrapping behavior in [script properties](https://aegisub.org/docs/latest/properties/). Do not paste format-specific escape codes into another format and assume they will be interpreted rather than displayed.")]},
    {id:"edit-and-test",title:"Use a short visual review pass",blocks:[steps("Keep the wording and timestamps unchanged for the first pass.","Find long, awkward or uneven blocks in the [Subtitle Editor](/srt-editor-online). Read the complete thought before moving a break.","Check the subtitle in the target frame and font. Let the actual rendering reveal whether it still fits.","If the text remains too dense, review timing and cue segmentation separately rather than shrinking every caption."),p("Delivery style guides can impose specific limits. Netflix's [English timed-text guide](https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide) is a platform-specific reference, not a rule for every social post or language. Follow your actual client's specification when one exists.")]},
    {id:"move-break-aenural",title:"Move a line break in the Subtitle Editor",blocks:[steps("Open [AENural's Subtitle Editor](/srt-editor-online) and select **Upload subtitle file**. Choose the SRT or VTT that matches your recording.","Locate the relevant cue and click inside **Subtitle text**. Remove the existing line break and press Enter at the intended phrase boundary. Keep the words in their original order.","Leave **Start** and **End** unchanged for this first pass. Changing a line break inside the text field does not require changing the cue's display interval.","Select **Download SRT** or **Download VTT**, then load that export in your intended player to inspect its actual wrapping."),p("To follow along, download [the two-cue practice SRT](/blog/caption-readability/walkthrough.srt) and open Subtitle 2. Its dialogue is an invented editing example. For the Dr. Maya Chen example above, place one ordinary line break after Chen. Do not add a blank line between caption blocks in a separate text editor unless you intend to end the cue. AENural's text field lets you work on the caption wording without manually rebuilding the surrounding file structure."),p("The Subtitle Editor is not a preview of every destination font and video frame. A receiving player can wrap text differently from the text field. If it adds an unwanted third line, revisit the frame width, font or segmentation in the delivery workflow rather than assuming the exported newline guarantees a particular appearance.")]},
    {id:"review-special-cases",title:"Review names, numbers and small screens",blocks:[checklist("Names, dates, measurements and technical terms remain unambiguous.","No accidental blank line splits one cue into malformed blocks.","Speaker changes remain clear.","The smallest intended playback size is comfortable without zooming."),p("Repeat this check after translating or changing aspect ratio: different word lengths and line widths can undo an earlier layout decision. Keep the original text available so improving the display never silently becomes rewriting the speaker.")]}
  ]
},
{
  slug:"subtitle-timestamps-frame-rate-explained",title:"Subtitle Timestamps and Frame Rate: When Does FPS Actually Matter?",seoTitle:"Subtitle Timestamps vs Frame Rate Explained",description:"Understand milliseconds, frame-based timecode and real speed changes before applying a frame-rate correction to subtitles.",category:"Subtitle Tutorials",keyword:"subtitle frame rate",intent:"Explain when frame rate affects subtitle timing",kind:"reference",
  introduction:"An SRT file uses elapsed times, not frame numbers. A video being labeled 24 or 30 fps does not by itself mean its subtitles need scaling. Frame rate matters when the media's playback speed, timecode interpretation or frame-to-time mapping changes. Identify the actual change before transforming the subtitle timeline.",
  sections:[
    {id:"time-is-not-frame",title:"Separate elapsed time from frame-based timecode",blocks:[code("Illustrative representations","SRT: 00:00:12,500 means 12.500 elapsed seconds.\nA frame-based display such as HH:MM:SS:FF needs its timebase to interpret FF."),p("Do not read the final three digits in SRT as a frame count. They represent milliseconds. Likewise, do not copy a frame-number field into a milliseconds field without conversion. Label screenshots and notes with the time format they actually show."),p("Aegisub's [variable-frame-rate documentation](https://aegisub.org/docs/latest/video/) discusses the mapping between video frames and time. This distinction is important when a timeline display and a subtitle timestamp appear to disagree even though they refer to the same moment.")]},
    {id:"speed-versus-resample",title:"A frame-rate conversion may or may not change duration",blocks:[table("Ask what happened to the media",["Change","Likely subtitle implication"],[["Frames were resampled while duration stayed the same","Elapsed-time subtitles may already be correct; verify playback."],["The same frames play faster or slower","Subtitle times may require a speed-related transform."],["A new scene was inserted or removed","The affected section needs an edit-aware correction, not simply a global ratio."],["Only a player display setting changed","Do not alter subtitle times until an actual synchronization error is observed."]]),p("Avoid applying a familiar ratio merely because two exports show different fps labels. Measure recognizable speech near the start and end. If they already align, an unnecessary transform creates the error you were trying to prevent.")]},
    {id:"calculate-a-real-change",title:"Calculate only a known speed change",blocks:[p("For an illustrative constant-speed change, suppose 100.000 seconds of source content becomes 96.000 seconds in the final video with no cuts. A corresponding source time would be multiplied by 0.96, plus any separately measured offset. At 50.000 source seconds, that predicts 48.000 final seconds."),p("That model assumes a single constant speed across the section. Speed ramps, inserted pauses and different edits violate it. Aegisub's [export filters](https://aegisub.org/docs/latest/exporting/) include a frame-rate transform; its existence is not evidence that every mismatch should use it."),note("Verify the model in the middle","Two matching endpoints do not prove that every internal cue is correct. Check additional recognizable lines before accepting a whole-file transform.")]},
    {id:"measure-in-aenural",title:"Use measured reference points in AENural",blocks:[p("When a known speed change produces gradual drift, use the [Subtitle Sync Fixer](/subtitle-sync-fixer) to map real subtitle times to real video times. This avoids choosing a ratio merely from an export's fps label. Keep a subtitle master before applying a correction."),steps("Load your subtitles and choose an **Early reference**. Enter the line's existing **Subtitle time** and its actual video position under **Should appear at**.","Choose a **Late reference** for a recognizable line well away from the first. Enter its existing and correct times using the same elapsed-time convention.","Select **Fix sync**, inspect the correction summary and download the corrected subtitles. Replay an independent middle line as well as your two references."),p("In the illustrative speed-change example, a line at source 50 seconds should occur at final 48 seconds. If that middle point does not fit after matching your endpoints, investigate edits or a changing speed instead of repeatedly rescaling the file."),p("For one cue, the [Subtitle Editor](/srt-editor-online) exposes explicit **Start** and **End** fields. Enter millisecond timestamps there, not a frame count copied from a different timeline display. AENural's reference fields do not automatically infer missing timebase information from a screenshot.")]},
    {id:"choose-the-fix",title:"Choose the repair from the symptom",blocks:[checklist("Confirm the exact final video version and duration.","Identify whether the error is constant, steadily changing or section-specific.","Keep the original subtitle file before changing times.","Verify the corrected result in the actual receiving player."),p("For measured delay or drift, follow the existing [subtitle synchronization guide](/blog/fix-subtitles-out-of-sync). This article explains why a frame-rate label alone is insufficient; the repair should follow observed timing evidence, not a guessed fps conversion.")]}
  ]
},
{
  slug:"open-closed-captions-subtitles-difference",title:"Open Captions, Closed Captions and Subtitles: Choose the Right Delivery",seoTitle:"Open vs Closed Captions vs Subtitles",description:"Separate caption content from its delivery method. Compare permanent text, selectable tracks and translation subtitles without blanket platform claims.",category:"Auto Captions",keyword:"open vs closed captions",intent:"Choose caption delivery and understand subtitle terminology",kind:"comparison",
  introduction:"Open captions are permanently visible in the video image. Closed captions are displayed through a track or player control that viewers can usually turn on or off. Subtitles often provide dialogue translation. For video captions, the file extension alone does not decide how the text is delivered. When evaluating a closed caption generator, check whether it exports a timed track for selectable delivery; permanently rendered text is a different output. Decide what information readers need and how it will be delivered.",
  sections:[
    {id:"two-decisions",title:"Make two decisions, not one",blocks:[table("Content and delivery are separate",["Question","Examples"],[["What does the text communicate?","Dialogue translation, same-language speech, speaker identity and meaningful sounds."],["How is it displayed?","Permanent pixels in video, a selectable sidecar track or an embedded supported track."]]),p("Publishers also use subtitles for same-language text in some regions. Confirm what information the recipient expects instead of inferring it from the name alone. A permanently rendered translation and a selectable same-language caption file solve different combinations of these questions. Avoid assuming that all burned-in text is incomplete or that every selectable file includes the audio information readers need.")]},
    {id:"choose-delivery",title:"Compare practical trade-offs",blocks:[{type:"decisions",items:[{label:"Appearance must travel with the video image",action:"Consider open captions",detail:"The design remains visible, but viewers cannot switch off those pixels or choose a different caption font."},{label:"Viewers need control or language choices",action:"Consider selectable tracks",detail:"The player must support the files, labels and settings you deliver."}]},p("For several languages, selectable tracks can avoid multiple captioned picture exports. For a short social clip, permanent text may fit the delivery brief. Confirm the specific platform workflow rather than claiming that every social app requires one method."),p("[HandBrake's subtitle guide](https://handbrake.fr/docs/en/1.11.0/advanced/subtitles.html) explains hard burn and subtitle pass-through. Compatibility depends on the subtitle type and output container, so a copied file is not automatically a working selectable track.")]},
    {id:"content-quality",title:"Check the information, whichever delivery you choose",blocks:[p("[W3C's caption guidance](https://www.w3.org/WAI/media/av/captions/) describes captions as including speech and relevant non-speech audio. A correct transcript of dialogue may still omit an off-screen alarm, laughter that changes the meaning, or the identity of a speaker who is not visible."),p("Accessibility is more than selecting a delivery checkbox. Avoid broad legal claims based on one file type; requirements depend on the content and applicable standard. For an accessibility or contractual deliverable, have the relevant requirements reviewed explicitly."),checklist("Speech is accurate and synchronized.","Readers can identify speakers where necessary.","Meaningful sounds are represented without overloading the captions.","Text is readable and does not obscure important visual information.")]},
    {id:"prepare-aenural-deliverables",title:"Prepare the timed-text part with AENural",blocks:[p("Suppose you are delivering a workshop recording to a website and a social editor. The website needs a selectable English track; the editor also wants the reviewed text for a permanently captioned cut. You can share one corrected timed master while exporting the requested formats separately."),steps("Open the [Subtitle Editor](/srt-editor-online), select **Upload subtitle file** and inspect the wording, speaker identification and **Start**/**End** times. Correct the timed master before producing delivery copies.","Select **Download SRT** when the receiving editor requests SubRip. For a native HTML caption track, use **Download VTT** or the dedicated [SRT to VTT converter](/srt-to-vtt).",
      "Test the selectable track in the actual receiving player. Confirm its language label and on/off control work. For permanent text, have the video editor render captions with the original footage and intended audio."),p("Do not use AENural's subtitle-only SRT-to-MP4 renderer as a substitute for that final compositing step. It produces a separate silent text video, not the workshop's original picture with captions attached. Describing the deliverable clearly saves a client from receiving a valid file that solves a different task.")]},
    {id:"handoff-example",title:"Write an unambiguous delivery request",blocks:[code("Illustrative handoff request","Deliver: clean video + reviewed English SRT\nAlso deliver: vertical video with permanent English captions\nKeep: editable subtitle master and project\nReview: both outputs against the same approved video version"),p("Specify language, content expectations and display method separately. Use the [Subtitle Editor](/srt-editor-online) to review timed text and the receiver's supported workflow for rendering or attaching it. That is clearer than asking for 'an MP4 with subtitles' and discovering later that each collaborator meant a different output.")]}
  ]
},
{
  slug:"speaker-labels-sound-cues-captions",title:"Speaker Labels and Sound Cues: What Belongs in Useful Captions?",seoTitle:"Speaker Labels and Sound Cues in Captions",description:"Add verified speaker identities and meaningful non-speech cues without guessing identities, revealing plot information early or cluttering every line.",category:"Auto Captions",keyword:"caption speaker labels",intent:"Select meaningful speaker and non-speech caption content",kind:"reference",
  introduction:"In video captions, add a speaker label when readers cannot reliably tell who is talking, and include non-speech sounds when they matter to understanding the scene. An automatic caption generator may miss a speaker change or meaningful sound. Use verified identities and concise descriptions. Do not guess a person's name, reveal information before the video does, or label every sound simply because it can be heard.",
  sections:[
    {id:"identify-the-need",title:"Ask what a reader would otherwise miss",blocks:[p("A caption should help someone follow the same information available through the audio. When a visible presenter speaks alone, repeatedly printing their name may add little. When an off-screen guest interrupts or several people share a shot, identification may be essential."),code("Original illustrative contrast","Unclear:\nYes, that is the final version.\n\nWith useful context:\n[GUEST] Yes, that is the final version.\n\nMeaningful sound:\n[alarm sounds]"),p("These labels are examples, not a required style for every publisher. Choose one consistent convention and follow a client's style guide when supplied. A neutral role such as HOST is preferable to an invented identity.")]},
    {id:"verify-identity",title:"Verify the speaker before naming them",blocks:[steps("Create a speaker key from approved credits, introductions or production notes.","Listen for speaker changes and compare them with the picture; do not infer identity solely from voice characteristics.","Use a consistent role or neutral identifier where a name is unavailable.","Review interruptions and off-screen speech separately, because automatic diarization may confuse them."),p("For narrative content, do not identify an unseen character before the story reveals who they are. A technically correct name can still give away information the audience has not yet received. Coordinate such decisions with the editor or content owner.")]},
    {id:"choose-sounds",title:"Describe meaningful sound without narrating everything",blocks:[table("An editorial decision test",["Situation","Question to ask"],[["A notification interrupts a conversation","Does the sound explain the speaker's reaction?"],["Background music changes mood","Would a concise cue help readers understand that change?"],["A clearly visible action makes a routine noise","Would describing it add information or only repeat the picture?"],["A sound source is uncertain","Can it be described accurately without naming an unverified cause?"]]),p("[W3C's transcribing guidance](https://www.w3.org/WAI/media/av/transcribing/) discusses speech, speaker identification and relevant audio. Use it as a starting point for content decisions, not as permission to invent emotional or technical descriptions that the recording cannot establish.")]},
    {id:"add-labels-aenural",title:"Add verified labels to the actual captions",blocks:[steps("Open [AENural's Subtitle Editor](/srt-editor-online), select **Upload subtitle file** and load your current SRT or VTT. Keep the speaker key beside the recording.","Find a cue where the reader needs identification. In **Subtitle text**, add your agreed label before the spoken words, such as [GUEST]. Use a verified name only when it is known at that point in the video.","Read the complete cue, including the new label. Check the displayed CPS indicator and line length; the added characters require reading time too.","Use **Download SRT** or **Download VTT** and replay the relevant transition in the receiving player. Compare the label with the actual speaker change."),p("For an illustrative interview, a host asks a question and an off-screen guest answers. Add the guest label at the switch if the identity would otherwise be unclear. Once that speaker is established, repeating a long label on every sentence can make the captions harder to follow."),p("If you hear a noise but cannot verify its source, describe what is audible rather than assigning a cause. Write a concise cue at the moment the sound matters. The editor lets you enter text; it does not authenticate a person's identity or decide which sounds are essential.")]},
    {id:"check-reading-load",title:"Review the added reading load",blocks:[p("Labels and sound descriptions use display time too. If a long speaker label causes every cue to wrap, simplify the convention or identify the speaker at the transition instead of repeatedly adding the same prefix. Preserve necessary meaning before polishing appearance."),checklist("Names and roles match verified source information.","Labels are consistent across the whole video.","Sound cues describe what can be established, not a guessed cause.","Added context stays synchronized and readable."),p("Use the [Subtitle Editor](/srt-editor-online) for the final text pass. For a podcast, keep the speaker key with the episode's subtitle master so future clips and translations use the same verified names.")]}
  ]
},
{
  slug:"subtitle-reading-speed-cps",title:"Subtitle Reading Speed: Calculate CPS Before Shortening Your Captions",seoTitle:"Subtitle Reading Speed: CPS With Worked Examples",description:"Calculate characters per second, identify dense cues and choose between duration, segmentation and careful editing without imposing a universal speed rule.",category:"Subtitle Tutorials",keyword:"subtitle reading speed",intent:"Measure and improve dense caption display intervals",kind:"reference",
  introduction:"Characters per second (CPS) tells you how much text viewers must read while video captions are visible. Divide the character count by the cue's duration, then check the recording and delivery rules. An automatic subtitle generator can produce correctly recognized words that still move too quickly to read. CPS flags crowded captions; it does not decide which words to cut or how to retime them.",
  sections:[
    {id:"calculate-cps",title:"Calculate the display rate",blocks:[code("Illustrative calculation","Caption count: 60 characters under your chosen counting convention\nStart: 10.000 seconds; end: 13.000 seconds\nDuration: 3.000 seconds\nCPS: 60 ÷ 3 = 20"),table("Same illustrative text, different durations",["Characters","Duration","CPS"],[["60","2 seconds","30"],["60","3 seconds","20"],["60","4 seconds","15"]]),p("The arithmetic is only meaningful when the count is defined. Tools can differ in their treatment of spaces, markup, line breaks and Unicode characters. Compare values produced under the same convention and use your client's specified method when there is one.")]},
    {id:"no-universal-limit",title:"Use a delivery target in its proper context",blocks:[p("Netflix's [English (USA) timed-text guide](https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide) contains audience-specific reading-speed requirements for its deliveries. Those are not automatic rules for every language, video platform or education project. Check the actual receiving brief before copying a threshold into your workflow."),p("Technical vocabulary, unfamiliar names, simultaneous graphics and a small playback area can increase the effort required even when CPS looks acceptable. Do not describe an automatically passing number as proof that a caption is comfortable for the intended viewer.")]},
    {id:"choose-an-edit",title:"Choose the least harmful correction",blocks:[{type:"decisions",items:[{label:"There is unused time around the line",action:"Review its duration",detail:"Extend only while the text still matches the scene and does not collide with another caption."},{label:"One block contains multiple natural phrases",action:"Review segmentation",detail:"Split at a meaningful boundary and align both pieces to the speech."},{label:"The delivery requires concise text",action:"Review wording explicitly",detail:"Preserve meaning; do not silently turn a verbatim caption task into a summary."}]},p("Simply shrinking the font addresses neither reading speed nor timing. Likewise, increasing every duration by the same amount can create overlaps or leave an earlier sentence on screen during a new speaker's turn. Inspect dense cues in context.")]},
    {id:"inspect-cps-aenural",title:"Check and adjust CPS in AENural",blocks:[steps("Open the [Subtitle Editor](/srt-editor-online) and select **Upload subtitle file**. Each cue displays its CPS value and a reading-speed label beside the subtitle heading.","Inspect **Subtitle text**, **Start** and **End** together. The indicator counts visible Unicode characters after removing markup and collapsing whitespace, then divides by duration. A raw string-length calculation may disagree.","Replay the line in the recording before changing its end. Extend **End** only if the extra time belongs to that thought and does not conflict with the next cue.","Select **Download SRT** or **Download VTT**, then check the changed passage with its neighbors in the receiving player."),p("AENural labels values above 17 CPS as **Caution** and above 20 as **Fast**. Those are review prompts built into this editor, not a promise of compliance with every client's specification. Values at the boundaries also matter: exactly 20 is not above 20, so avoid rounding a displayed number and assuming it determines the underlying classification."),p("Try [the practice SRT](/blog/caption-readability/walkthrough.srt): Subtitle 1 contains the invented sentence “Please save the subtitle master before exporting this video.” Its 60 characters appear from 10 to 13 seconds, showing **20.0 CPS · Caution**. Set **End** to **00:00:14,000** to see **15.0 CPS · Comfortable**. That arithmetic helps only if the extra second is available. If the next speaker starts immediately, extending the cue can hide their line or show the old sentence over new speech. Review segmentation or an explicitly approved wording edit instead of changing every cue's duration automatically.")]},
    {id:"review-results",title:"Verify more than the warning count",blocks:[steps("Flag dense cues using one consistent counting method.","Watch each flagged passage with its surrounding speech and picture.","Make a deliberate timing, segmentation or approved wording change.","Recalculate and replay the passage, checking adjacent cue boundaries."),p("Use an unchanged copy for comparison. The [Subtitle Editor](/srt-editor-online) is useful for individual text and timing corrections. Keep a note of any editorial shortening so later reviewers can distinguish an intentional change from a transcription mistake. An original master makes it easier to reverse an overaggressive edit.")]}
  ]
},
{
  slug:"vertical-video-caption-placement",title:"Where to Place Captions in Vertical Video Without Hiding the Action",seoTitle:"Vertical Video Caption Placement and Safe Areas",description:"Plan captions around faces, graphics and changing platform overlays. Test a vertical export at real playback size instead of relying on one universal safe-area template.",category:"Auto Captions",keyword:"vertical video caption placement",intent:"Choose readable caption placement for portrait video",kind:"workflow",
  introduction:"Place vertical-video captions where they remain readable without covering faces, key actions or interface controls. Test the actual exported frame in the intended posting surface. There is no single pixel margin that guarantees safety across every app, device and overlay state, so treat templates as guides rather than proof.",
  sections:[
    {id:"map-the-frame",title:"Map the important regions before styling",blocks:[{type:"illustration",name:"portrait"},flow("A placement review sequence","Mark essential picture content","Place a representative caption","Preview platform overlays","Watch the complete shot"),p("Start with the busiest shot, not only the clean opening frame. Note where a person's face, hands, demonstration area, name card and important on-screen text appear. A caption position that works on a static talking head may hide the product as soon as it enters the shot."),p("Keep decorative titles separate from dialogue captions in your planning. If both appear at once, give them distinct regions and check the combined reading load. Do not assume every viewer watches the video in an uncluttered full-screen player.")]},
    {id:"test-a-real-block",title:"Test a representative long caption",blocks:[steps("Choose a real, longer caption from the video, including punctuation and any speaker label.","Set a readable size and background/outline treatment before adjusting its position.","Check both one-line and wrapped two-line states around faces and graphics.","Preview the upload surface on the devices and orientations that matter to your audience."),p("Use the actual line wrapping rather than a placeholder word such as 'Caption'. Long names, translated text and different font weights can change the block's size enough to invalidate a layout that seemed safe."),note("Illustration is not a measured platform safe area","A portrait template can communicate a design intention, but platform controls change. Validate against the current posting surface and keep a clean master for future exports.")]},
    {id:"readability",title:"Check contrast against moving footage",blocks:[p("A white caption that looks clear over a dark wall can disappear over a bright shirt or window. Test the sequence, not a single still. A restrained backing plate or outline may help, but avoid using so much decoration that it distracts from the words."),p("[W3C's media-player guidance](https://www.w3.org/WAI/media/av/player/) discusses caption presentation and user control. Selectable tracks can expose viewer preferences, whereas permanently rendered captions fix appearance in the image. Account for that difference when choosing how to deliver the portrait version.")]},
    {id:"crop-before-placement",title:"Crop the picture before judging caption placement",blocks:[p("If you are making a portrait version from landscape footage, use the [Video Cropper](/video-cropper) to prepare the framing before committing to caption placement. A crop changes which picture areas remain visible. It does not automatically reposition text that was already burned into the original pixels."),p("For example, imagine a presenter holds a small product near the lower edge halfway through the shot. A bottom-centred caption may cover the demonstration even if the opening frame looks clean. Review the whole shot, move editable captions in your video editor, then check a long cue over that moment."),p("Keep the reviewed SRT or VTT separately from the picture export. For selectable captions, the receiving player and viewer settings can influence placement. For permanent captions, the video editor determines the final position. AENural's plain subtitle editor changes words and timings; it is not a universal social-platform safe-area preview.")]},
    {id:"delivery-check",title:"Make a separate portrait review pass",blocks:[checklist("No caption covers information needed to understand the demonstration.","The longest block fits at the smallest intended playback size.","Titles, interface overlays and captions do not compete for the same space.","Caption timing and words still match after the portrait edit."),p("Check the final encoded export too. Preserve the full-frame master so a later layout change does not require starting the edit again.")]}
  ]
},
  {
    "slug": "choose-free-caption-software",
    "title": "How to Choose Free Caption Software: The One-Minute Clip Test",
    "seoTitle": "How to Choose Free Caption Software | AENural",
    "description": "Compare free caption software using a one-minute video sample. Test accuracy, styling, privacy and exports with AENural's Gemini-powered Caption Studio.",
    "category": "Auto Captions",
    "keyword": "free caption software",
    "intent": "Choose free caption software with a one-minute clip test",
    "kind": "comparison",
    "introduction": "Finding free caption software is easy. Finding a tool that actually saves editing time is another story. Some generators produce text quickly, but correcting the words, adjusting the layout and downloading a usable file can take longer than expected.\n\nBefore committing to a tool, try it with a one-minute video from your own workflow. [AENural's AI Caption Generator Studio](/auto-caption-generator), powered by Google Gemini, is a useful place to start. It lets you create, edit and style timed captions in your browser without paying for a subscription.\n\nHere's what to look for during that trial.",
    "sections": [
      {
        "id": "1-measure-the-time-spent-correcting-captions",
        "title": "1. Measure the time spent correcting captions",
        "blocks": [
          {
            "type": "p",
            "text": "Free video transcription is only useful if the results can be corrected efficiently. Instead of comparing advertised accuracy percentages, choose a 60-second clip containing a long sentence, a brand name, a number and some background noise."
          },
          {
            "type": "p",
            "text": "Generate the subtitles and note how long it takes to reach a version you're comfortable publishing. With AENural, Gemini handles the speech recognition, while you can review and adjust the resulting word-timed text."
          },
          {
            "type": "p",
            "text": "Imagine you produce 12 clips each week. If a caption maker saves you five minutes per clip, that's an hour of editing time back every week. It's an illustrative calculation, not a guaranteed performance figure, but a useful way to judge the value of your own test."
          }
        ]
      },
      {
        "id": "2-check-whether-the-software-fits-your-content",
        "title": "2. Check whether the software fits your content",
        "blocks": [
          {
            "type": "p",
            "text": "Not every video needs animated words. A product demonstration, a university lecture and a short comedy clip have different captioning needs."
          },
          {
            "type": "p",
            "text": "AENural's studio gives you control over typeface, text color, placement and motion. It also offers silence and filler-word cleanup if you need to tighten a talking-head clip. Preview any cuts before exporting, because a natural pause may be part of the story."
          },
          {
            "type": "p",
            "text": "For accessible videos, check whether your closed captioning software lets you add relevant sound descriptions and identify speakers. The [W3C accessibility guidance](https://www.w3.org/WAI/media/av/captions/) explains why captions need to communicate meaningful audio information, not just dialogue."
          }
        ]
      },
      {
        "id": "3-understand-what-s-actually-free",
        "title": "3. Understand what's actually free",
        "blocks": [
          {
            "type": "p",
            "text": "A free AI caption generator should explain its limits before you spend time editing. AENural offers its transcription, styling and advanced caption controls without a purchase or account requirement."
          },
          {
            "type": "p",
            "text": "The studio accepts supported media files within its 500 MB and 30-minute limits. Browser-rendered captioned videos include an AENural watermark. You can also download SRT and VTT subtitle files, which are separate timed-text deliverables."
          },
          {
            "type": "p",
            "text": "If the free option doesn't fit your client's branding requirements, check the subtitle-file workflow before deciding whether to continue."
          }
        ]
      },
      {
        "id": "4-test-the-output-your-audience-needs",
        "title": "4. Test the output your audience needs",
        "blocks": [
          {
            "type": "p",
            "text": "An attractive preview is not the final deliverable. Download a file and open it independently to see whether it works for your publishing destination."
          },
          {
            "type": "table",
            "caption": "",
            "headers": [
              "Your project",
              "What to export"
            ],
            "rows": [
              [
                "Instagram Reel or TikTok",
                "Captioned MP4 or WebM, where browser encoding is supported"
              ],
              [
                "YouTube video",
                "SRT file for selectable subtitles"
              ],
              [
                "Website video player",
                "VTT for a compatible player"
              ],
              [
                "Client editing handoff",
                "Reviewed SRT or VTT, plus the matching video"
              ]
            ]
          },
          {
            "type": "p",
            "text": "YouTube's [supported caption formats](https://support.google.com/youtube/answer/2734698) explain which subtitle files the platform accepts. Our [open and closed captions guide](/blog/open-closed-captions-subtitles-difference) can also help you decide between permanent and selectable text."
          }
        ]
      },
      {
        "id": "5-find-out-how-the-tool-handles-your-footage",
        "title": "5. Find out how the tool handles your footage",
        "blocks": [
          {
            "type": "p",
            "text": "An online video caption generator may process your media differently from an installed editing application."
          },
          {
            "type": "p",
            "text": "AENural extracts audio in your browser and sends that audio to Gemini for transcription, while the video picture stays on your device. Before processing confidential client recordings, review the [AENural privacy policy](/privacy) and make sure you have permission to share the audio."
          },
          {
            "type": "p",
            "text": "For your first trial, use a non-sensitive recording. An inexpensive workflow should still respect your client's confidentiality requirements."
          }
        ]
      },
      {
        "id": "do-you-need-software-for-generating-captions-or-editing-them",
        "title": "Do you need software for generating captions or editing them?",
        "blocks": [
          {
            "type": "p",
            "text": "If your main goal is to transcribe video to text and create new subtitles, Caption Studio is designed for that job. If you already have a timed subtitle file, another transcription pass may be unnecessary."
          },
          {
            "type": "p",
            "text": "For quick browser-based corrections, try AENural's [SRT editor](/srt-editor-online). An established open-source application such as [Subtitle Edit](https://subtitleedit.github.io/subtitleedit/) is another option for detailed subtitle editing."
          }
        ]
      },
      {
        "id": "your-caption-software-decision-checklist",
        "title": "Your caption software decision checklist",
        "blocks": [
          {
            "type": "checklist",
            "items": [
              "Can you correct words and adjust timing easily?",
              "Are your chosen style and language readable on the actual video?",
              "Can you export the required file without unexpected charges?",
              "Are the watermark, file limits and data handling suitable for your project?"
            ]
          },
          {
            "type": "p",
            "text": "A tool doesn't need every feature to be the right choice. It needs to deliver what you publish, with a reasonable amount of effort."
          },
          {
            "type": "p",
            "text": "Try the same one-minute clip in [AENural's free caption generator](/auto-caption-generator) and make the decision based on your actual editing experience, not a list of promises."
          }
        ]
      }
    ]
  }
];
