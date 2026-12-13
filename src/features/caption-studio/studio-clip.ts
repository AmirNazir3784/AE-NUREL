import { STUDIO_LIMITS, validateStudioFile } from "./studio-limits.ts";

export const MAX_LONG_CLIP_BYTES = 512 * 1024 ** 2;
export const MAX_LONG_SOURCE_DURATION = 30 * 60;
export const MAX_CLIP_DURATION = STUDIO_LIMITS.seconds - 0.5;
export type LongClipMedia = { duration: number; width: number; height: number; audio: boolean };

function validateLongFile(file: File) {
  // Keep exactly the same supported types as normal studio uploads; the clip
  // source itself has a separate size cap and is always read from local bytes.
  validateStudioFile({ name: file.name, type: file.type, size: Math.min(file.size, 1) });
  if (file.size > MAX_LONG_CLIP_BYTES) throw new Error("Choose a source video up to 512 MiB.");
}

export function clipInterval(start: number, end: number, duration: number) {
  if (![start,end,duration].every(Number.isFinite) || start<0 || end>duration || end-start<.25) throw new Error("Choose start and end times within the video, at least 0.25 seconds apart.");
  if (end-start>MAX_CLIP_DURATION) throw new Error(`Keep the clip to ${MAX_CLIP_DURATION} seconds or less.`);
  return { start, end };
}

export async function inspectLongClip(file: File, signal: AbortSignal): Promise<LongClipMedia> {
  validateLongFile(file); signal.throwIfAborted();
  const { Input, BlobSource, ALL_FORMATS } = await import("mediabunny");
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const abort = () => input.dispose();
  signal.addEventListener("abort", abort, { once: true });
  try {
    const videos = await input.getVideoTracks(), tracks = await input.getAudioTracks();
    if (videos.length !== 1 || tracks.length>1) throw new Error("Choose a source with one video track and at most one audio track.");
    const [video] = videos, [audio] = tracks;
    const duration = await input.computeDuration(), width = video.displayWidth, height = video.displayHeight;
    if (!Number.isFinite(duration) || duration<.25 || duration>MAX_LONG_SOURCE_DURATION) throw new Error("Choose a video between 0.25 seconds and 30 minutes.");
    if (!width || !height || width*height>STUDIO_LIMITS.pixels || Math.max(width,height)>4096) throw new Error("Choose a video up to 4K, including portrait video.");
    if (!await video.canDecode() || audio && !await audio.canDecode()) throw new Error("Your browser does not support this video's codecs.");
    signal.throwIfAborted();
    return { duration, width, height, audio: !!audio };
  } finally { signal.removeEventListener("abort",abort); input.dispose(); }
}

export async function extractLongClip(file: File, start: number, end: number, media: LongClipMedia, format: "mp4" | "webm", signal: AbortSignal, onProgress: (percent: number) => void): Promise<File> {
  validateLongFile(file); const trim=clipInterval(start,end,media.duration); signal.throwIfAborted();
  const { Input, BlobSource, ALL_FORMATS, BufferTarget, BufferSource, Output, Mp4OutputFormat, WebMOutputFormat, Conversion, Quality, canEncodeAudio, canEncodeVideo } = await import("mediabunny");
  const audioCodec=format==="mp4"?"aac":"opus", videoCodec=format==="mp4"?"avc":"vp9";
  const quality=new Quality({bitrate:Math.min(5_000_000,Math.max(500_000,Math.round(media.width*media.height*2.2)))});
  const width=Math.floor(media.width/2)*2, height=Math.floor(media.height/2)*2;
  if (width<2 || height<2 || !await canEncodeVideo(videoCodec,{width,height,quality})) throw new Error(`This browser cannot encode ${format.toUpperCase()} at this size. Try the other format.`);
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS }), target = new BufferTarget();
  const output = new Output({ format:format==="mp4"?new Mp4OutputFormat({fastStart:"in-memory"}):new WebMOutputFormat(), target });
  let conversion:Awaited<ReturnType<typeof Conversion.init>>|undefined;
  async function stop() {
    if (conversion) { if (!["canceled","done"].includes(conversion.state)) await conversion.cancel(); }
    else await output.cancel();
  }
  const abort = () => { void stop().catch(()=>{}); input.dispose(); };
  signal.addEventListener("abort",abort,{once:true});
  try {
    const track=await input.getPrimaryAudioTrack();
    const sampleRate=track ? (audioCodec==="opus"?48000:track.sampleRate) : undefined;
    const numberOfChannels=track ? Math.min(track.numberOfChannels,2) : undefined;
    if (track && !await canEncodeAudio(audioCodec,{sampleRate,numberOfChannels,bitrate:128_000})) {
      if (audioCodec==="aac") (await import("@mediabunny/aac-encoder")).registerAacEncoder();
      if (!await canEncodeAudio(audioCodec,{sampleRate,numberOfChannels,bitrate:128_000})) throw new Error(`This browser cannot encode ${format.toUpperCase()} audio. Try the other format.`);
    }
    signal.throwIfAborted();
    target.on("write",({end:bytes})=>{ if(bytes>STUDIO_LIMITS.bytes)throw new Error("The clip exceeded 200 MiB. Pick a shorter section."); });
    conversion=await Conversion.init({
      input,output,tracks:"primary",trim,copy:false,showWarnings:false,tags:{},
      video:{codec:videoCodec,width,height,fit:"contain",quality,allowTransformationMetadata:false,forceTranscode:true},
      audio:{codec:audioCodec,sampleRate,numberOfChannels,bitrate:128_000,forceTranscode:true},
    });
    if (!conversion.isValid || conversion.discardedTracks.length || conversion.utilizedTracks.length!==1+Number(media.audio)) throw new Error(`The browser could not keep the video and audio in ${format.toUpperCase()}. Try the other format.`);
    conversion.onProgress=value=>onProgress(Math.min(99,Math.max(0,Math.floor(value*100))));
    signal.throwIfAborted();
    await conversion.execute();
    signal.throwIfAborted();
    if (!target.buffer?.byteLength) throw new Error("The clip encoder did not produce a file.");
    const verified=new Input({ source:new BufferSource(target.buffer),formats:ALL_FORMATS });
    try {
      const [video,audios,duration] = await Promise.all([verified.getPrimaryVideoTrack(),verified.getAudioTracks(),verified.computeDuration()]);
      if (!video || video.displayWidth!==width || video.displayHeight!==height || audios.length!==Number(media.audio) || duration>STUDIO_LIMITS.seconds || Math.abs(duration-(end-start))>.20) throw new Error("The extracted clip did not pass timing and track checks. Try another range or format.");
    } finally { verified.dispose(); }
    signal.throwIfAborted();onProgress(100);
    return new File([target.buffer],`${file.name.replace(/\.[^.]+$/u,"")||"video"}-clip-${start.toFixed(2).replace(".","-")}.${format}`,{type:`video/${format}`});
  } catch(error) {
    await stop().catch(()=>{});signal.throwIfAborted();throw error;
  } finally { signal.removeEventListener("abort",abort);input.dispose(); }
}
