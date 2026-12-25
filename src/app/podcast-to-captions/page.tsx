import { PodcastWorkspace } from "@/features/audio-captions/podcast-workspace";
import { pageMetadata } from "@/lib/site-metadata";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { MoreTools } from "@/components/tools/more-tools";
import { relevantRoutes } from "@/lib/discovery";
import { tools } from "@/lib/tools";

export const metadata = pageMetadata("Podcast to Captions", "Turn English podcast audio into timed captions. Upload MP3 or WAV, review the transcript, and download SRT or VTT.", "/podcast-to-captions");
export default function PodcastPage() {
  return (
    <>
      <PodcastWorkspace />
      <section style={{ width: "min(92vw,1500px)", marginInline: "auto" }}>
        <h2>Podcast Audio to Captions, SRT and VTT</h2>
        <p>Podcast to Captions turns an English podcast recording into timed caption lines. Upload an MP3 or WAV file up to 5 minutes and 30 MiB, generate the draft, review the words and timing, then download SRT or VTT. Nothing is uploaded to AENural's servers; processing runs in your browser.</p>
        <p>If you need audio to captions or MP3 to captions for an episode clip, this page is built for spoken recordings rather than songs. A captions generator workflow keeps each phrase tied to its moment, so listeners can follow with the sound off.</p>
        <p>As an online caption generator and caption generator online tool, it needs no separate subtitle software for a first draft. Automatic caption generator output still needs a review pass for names, numbers and overlapping speakers.</p>
        <p>Use it to generate captions for a podcast trailer, interview clip or episode excerpt, then export SRT for an editor or VTT for a web player. You can also import an existing SRT or VTT file, edit it here, and download the corrected version.</p>
        <p>Free captions generator and captions generator free searches fit short episode clips within the stated limits. Auto captions generator results are a draft: replay unclear passages and fix speaker names before publishing.</p>
        <p>To auto generate captions from a recording, keep the voice close to the microphone and reduce music under the speech. Generate subtitles only after the final edit is locked, so timings do not shift when the audio changes.</p>
        <p>A subtitle creator free workflow helps when a podcast is republished as a video clip. Create the timed file here, then add it in your editor or player and check line breaks on a phone-sized screen.</p>
        <h2>Podcast Caption Questions</h2>
        <h3>What files can I use for podcast captions?</h3>
        <p>MP3 or WAV recordings up to 5 minutes and 30 MiB. The tool is set up for English podcast speech.</p>
        <h3>Is my podcast recording uploaded?</h3>
        <p>No. Nothing is uploaded to AENural's servers; the first use downloads processing files to your browser and the draft captions need your review.</p>
        <h3>What can I download?</h3>
        <p>SRT or VTT timed caption files. You can also import an existing SRT or VTT file, edit the cues, and download the corrected file.</p>
        <h3>Can I caption a full-length episode here?</h3>
        <p>This page accepts recordings up to 5 minutes, so use it for trailers, clips and excerpts. For a longer recording, split a copy into sections and keep track of each section's start time.</p>
      </section>
      <div style={{ width: "min(92vw,1500px)", marginInline: "auto" }}>
        <SourceWindowPromo />
        <MoreTools title="More caption tools and supporting pages" intro="Continue your caption workflow with the tools closest to this one." tools={(relevantRoutes["/podcast-to-captions"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
      </div>
    </>
  );
}
