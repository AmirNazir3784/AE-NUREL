import { DEFAULT_FRAMING, drawFramedVideo, framingSize } from "./studio-framing";
import { paintStudioScene, type StudioVisualOptions } from "./studio-visual";
import { createStudioAudioProcessor, DEFAULT_STUDIO_AUDIO, type StudioAudioSettings } from "./studio-audio-mix";
import { STUDIO_LIMITS, validateStudioFile, validateStudioMedia, validateStudioStyle, studioIssues, studioFont, paintStudioCaptions, type StudioMedia, type StudioStyle } from "./studio-core";
import type { EditorDocument } from "@/lib/subtitle-editor";
import type { StudioAlignment } from "./studio-alignment";
import { sourceAudioMask, type AudioGap } from "./timeline-audio";
import { paintStudioWatermark } from "./studio-watermark";

export async function inspectStudioVideo(file: File, signal: AbortSignal): Promise<StudioMedia> {
  validateStudioFile(file); signal.throwIfAborted();
  const { Input, BlobSource, ALL_FORMATS } = await import("mediabunny");
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const cancel = () => input.dispose(); signal.addEventListener("abort", cancel, { once: true });
  try {
    const videos = await input.getVideoTracks(), audio = await input.getAudioTracks();
    if (videos.length !== 1) throw new Error("Choose a file containing one video track.");
    const video = videos[0];
    const media = { width: video.displayWidth, height: video.displayHeight, duration: await input.computeDuration(), audioTracks: audio.length, videoCodec: video.codec ?? "unknown", audioCodec: audio[0]?.codec ?? null };
    validateStudioMedia(media);
    if (!await video.canDecode() || audio.some(track => !track.codec)) throw new Error("This video's codec is not supported by your browser.");
    for (const track of audio) if (!await track.canDecode()) throw new Error("Your browser cannot decode this video's audio. Choose a different encoding.");
    signal.throwIfAborted(); return media;
  } finally { signal.removeEventListener("abort", cancel); input.dispose(); }
}

export async function exportStudioVideo(file: File, media: StudioMedia, captions: EditorDocument, style: StudioStyle, format: "mp4" | "webm", signal: AbortSignal, onProgress: (value: number) => void, alignment: StudioAlignment = [], watermark = false): Promise<Blob> {
  const issues = studioIssues(captions, media.duration); if (issues.length) throw new Error(issues[0]);
  validateStudioFile(file); validateStudioMedia(media); validateStudioStyle(style); signal.throwIfAborted();
  const { Input, BlobSource, BufferSource, ALL_FORMATS, Output, BufferTarget, Mp4OutputFormat, WebMOutputFormat, Conversion, Quality, canEncodeVideo } = await import("mediabunny");
  const width = media.width, height = media.height, codec = format === "mp4" ? "avc" : "vp9", quality = new Quality({ bitrate: 5_000_000 });
  if (!await canEncodeVideo(codec, { width, height, quality })) throw new Error(`Your browser cannot encode ${format.toUpperCase()} at this size. Try the other video format, or download SRT/VTT.`);
  await document.fonts.load(`${style.italic ? "italic " : ""}${style.weight} 48px "${style.font}"`);
  await document.fonts.ready; signal.throwIfAborted();
  const font = studioFont(style), reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) { canvas.width = 0; canvas.height = 0; throw new Error("A video drawing surface could not be created."); }
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS }), target = new BufferTarget();
  const output = new Output({ target, format: format === "mp4" ? new Mp4OutputFormat({ fastStart: "in-memory" }) : new WebMOutputFormat() });
  let conversion: Awaited<ReturnType<typeof Conversion.init>> | undefined;
  async function stop() {
    if (conversion) { if (!["canceled", "done"].includes(conversion.state)) await conversion.cancel(); }
    else await output.cancel();
  }
  const cancel = () => { void stop().catch(() => {}); input.dispose(); };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    // Fail before allocating encoders when any speech interval cannot fit safely.
    for (let index = 0; index < captions.cues.length; index++) { const cue = captions.cues[index]; signal.throwIfAborted(); paintStudioCaptions(ctx, width, height, captions, cue.start! + Math.min(1, (cue.end! - cue.start!) / 2), style, font, reducedMotion, alignment); if (index % 16 === 15) await new Promise<void>(resolve => setTimeout(resolve, 0)); }
    target.on("write", ({ end }) => { if (end > STUDIO_LIMITS.outputBytes) throw new Error("Output exceeded the 256 MiB safety limit. Choose a shorter video."); });
    conversion = await Conversion.init({ input, output, tracks: "primary", trim: { start: 0 }, copy: { shiftTolerance: 0 }, showWarnings: false,
      video: { codec, quality, allowTransformationMetadata: false, forceTranscode: true, process: sample => {
        signal.throwIfAborted(); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, width, height); sample.draw(ctx, 0, 0, width, height);
        paintStudioCaptions(ctx, width, height, captions, sample.timestamp * 1000, style, font, reducedMotion, alignment); paintStudioWatermark(ctx,width,height,watermark); return canvas;
      } },
      // Preserve the original packets when compatible; otherwise transcode audio,
      // never silently discard it. Conversion performs runtime encoder checks.
      audio: track => ({ codec: output.format.getSupportedAudioCodecs().includes(track.codec!) ? track.codec! : format === "mp4" ? "aac" : "opus" }),
    });
    signal.throwIfAborted();
    if (!conversion.isValid || conversion.discardedTracks.length || conversion.utilizedTracks.length !== 1 + media.audioTracks) throw new Error("This browser cannot preserve all video/audio tracks in that format. Try the other format.");
    conversion.onProgress = value => onProgress(Math.min(99, Math.floor(value * 100)));
    await conversion.execute(); signal.throwIfAborted();
    if (!target.buffer?.byteLength) throw new Error("The encoder returned an empty video.");
    const check = new Input({ source: new BufferSource(target.buffer), formats: ALL_FORMATS });
    try {
      const video = await check.getPrimaryVideoTrack(), audio = await check.getAudioTracks();
      if (!video || video.displayWidth !== width || video.displayHeight !== height || audio.length !== media.audioTracks || Math.abs(await check.computeDuration() - media.duration) > .15) throw new Error("The exported video failed its dimension, audio or duration check. No successful export was reported.");
    } finally { check.dispose(); }
    onProgress(100); return new Blob([target.buffer], { type: format === "mp4" ? "video/mp4" : "video/webm" });
  } catch (error) { await stop().catch(() => {}); signal.throwIfAborted(); throw error; }
  finally { signal.removeEventListener("abort", cancel); input.dispose(); canvas.width = 0; canvas.height = 0; }
}

/** Edit decision list export: decode each input track once, then map video frames,
 * sample-accurate PCM slices and caption times onto the same output clock. */
export async function exportEditedStudioVideo(
  file: File, media: StudioMedia, captions: EditorDocument, style: StudioStyle,
  format: "mp4" | "webm", kept: readonly import("./studio-cleanup").KeptRange[],
  signal: AbortSignal, onProgress: (value: number) => void, alignment: StudioAlignment = [], watermark = false, options: StudioVisualOptions & { audio?: StudioAudioSettings; audioGaps?: readonly AudioGap[] } = {},
): Promise<Blob> {
  const last=kept.at(-1), total=last ? last.output+last.end-last.start : 0;
  if (total < 100) throw new Error("Keep at least 0.1 seconds of the source before exporting.");
  const issues=studioIssues(captions,total/1000,true);
  if (issues.length) throw new Error(issues[0]);
  validateStudioFile(file); validateStudioMedia(media); validateStudioStyle(style); signal.throwIfAborted();
  const {
    Input, BlobSource, BufferSource, ALL_FORMATS, Output, BufferTarget, Mp4OutputFormat, WebMOutputFormat,
    CanvasSource, VideoSampleSink, AudioBufferSink, AudioBufferSource, Quality, canEncodeVideo, canEncodeAudio,
  } = await import("mediabunny");
  const framing=options.framing??DEFAULT_FRAMING;
  const {width,height}=framingSize(media.width,media.height,framing), videoCodec=format==="mp4"?"avc":"vp9", audioCodec=format==="mp4"?"aac":"opus";
  const quality=new Quality({bitrate:5_000_000});
  if (!await canEncodeVideo(videoCodec,{width,height,quality})) throw new Error(`Your browser cannot encode ${format.toUpperCase()} at this size. Try the other format.`);
  await document.fonts.load(`${style.italic ? "italic " : ""}${style.weight} 48px "${style.font}"`);
  await document.fonts.ready; signal.throwIfAborted();
  const canvas=document.createElement("canvas"); canvas.width=width; canvas.height=height;
  const ctx=canvas.getContext("2d",{alpha:false});
  if (!ctx) throw new Error("A video drawing surface could not be created.");
  const font=studioFont(style), reducedMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const input=new Input({source:new BlobSource(file),formats:ALL_FORMATS}), target=new BufferTarget();
  const output=new Output({target,format:format==="mp4"?new Mp4OutputFormat({fastStart:"in-memory"}):new WebMOutputFormat()});
  let stopping=false;
  const stop=()=>{ stopping=true; input.dispose(); void output.cancel().catch(()=>{}); };
  const check=()=>{ signal.throwIfAborted(); if (stopping) throw new Error("The encoder stopped."); };
  signal.addEventListener("abort",stop,{once:true});
  let jobs: Promise<void>[]=[];
  try {
    target.on("write",({end})=>{if(end>STUDIO_LIMITS.outputBytes)throw new Error("Output exceeded the 256 MiB safety limit. Choose a shorter video.");});
    const videoTrack=await input.getPrimaryVideoTrack(), audioTracks=await input.getAudioTracks();
    if (!videoTrack || audioTracks.length!==media.audioTracks) throw new Error("The source tracks changed during export.");
    const videoSource=new CanvasSource(canvas,{codec:videoCodec,quality});
    output.addVideoTrack(videoSource);
    // Chromium variants can decode AAC but not encode it. Load the packaged
    // software encoder only if MP4 needs it, keeping WebM and native AAC lean.
    const tracks: {track:typeof audioTracks[number]|null;sampleRate:number;numberOfChannels:number}[]=audioTracks.map(track=>({track,sampleRate:track.sampleRate,numberOfChannels:track.numberOfChannels}));
    if(!tracks.length&&options.audio?.music&&options.audio.musicVolume>0)tracks.push({track:null,sampleRate:48000,numberOfChannels:2});
    const audioConfigs=tracks.map(({sampleRate,numberOfChannels})=>({sampleRate:audioCodec==="opus"?48000:sampleRate,numberOfChannels,bitrate:numberOfChannels>2?256_000:160_000}));
    if (audioCodec==="aac" && (await Promise.all(audioConfigs.map(config=>canEncodeAudio("aac",config)))).some(supported=>!supported)) {
      const {registerAacEncoder}=await import("@mediabunny/aac-encoder");
      registerAacEncoder(); check();
    }
    const audioSources=await Promise.all(audioConfigs.map(async config=>{
      if (!await canEncodeAudio(audioCodec,config)) throw new Error(`Your browser cannot encode all audio tracks in ${format.toUpperCase()}. Try the other format.`);
      return new AudioBufferSource({codec:audioCodec,bitrate:config.bitrate,transform:audioCodec==="opus"?{sampleRate:config.sampleRate}:undefined});
    }));
    for (const source of audioSources) output.addAudioTrack(source);
    check(); await output.start();
    const progress=Array(tracks.length+1).fill(0) as number[];
    const report=(index:number,ms:number)=>{
      progress[index]=Math.max(progress[index],Math.min(ms,total));
      const value=progress.reduce((a,b)=>a+b,0)/progress.length/total;
      onProgress(Math.min(99,Math.floor(value*100)));
    };
    const renderVideo=async()=>{
      const sink=new VideoSampleSink(videoTrack);
      type Frame=NonNullable<Awaited<ReturnType<typeof sink.getSample>>>;
      let previous: Frame | null=null, rangeIndex=0;
      let emitted=0;
      async function push(frame:Frame|null, begin:number, finish:number) {
        while (rangeIndex<kept.length && kept[rangeIndex].end<=begin) rangeIndex++;
        for (let i=rangeIndex;i<kept.length && kept[i].start<finish;i++) {
          const range=kept[i], start=Math.max(range.start,begin), end=Math.min(range.end,finish);
          if (end-start < .001) continue;
          const time=range.output+start-range.start;
          ctx!.fillStyle="#000"; ctx!.fillRect(0,0,width,height);
          if(frame)drawFramedVideo(ctx!,media.width,media.height,width,height,framing,(x,y,w,h)=>frame.draw(ctx!,x,y,w,h));
          paintStudioScene(ctx!,width,height,captions,time,style,font,reducedMotion,alignment,options);
          paintStudioWatermark(ctx!,width,height,watermark);
          await videoSource.add(time/1000,(end-start)/1000);
          emitted++; report(0,time+end-start); check();
        }
      }
      try {
        for await (const frame of sink.samples()) {
          try {
            check();
            if (previous) { await push(previous,previous.timestamp*1000,frame.timestamp*1000); previous.close(); }
            else if (frame.timestamp>0) await push(null,0,frame.timestamp*1000);
            previous=frame;
          } catch (e) { frame.close(); throw e; }
        }
        if (!previous) throw new Error("No decoded video frames were found.");
        await push(previous,previous.timestamp*1000,kept.at(-1)!.end);
        if (!emitted) throw new Error("The selected cuts leave no video frames.");
        videoSource.close();
      } finally { previous?.close(); }
    };
    const renderAudio=async({track,sampleRate:rate,numberOfChannels:channels}:typeof tracks[number],index:number)=>{
      const audioSource=audioSources[index];
      const mixer=(options.audio || options.audioGaps?.length) ? createStudioAudioProcessor(options.audio ?? DEFAULT_STUDIO_AUDIO,{rate,channels,primary:index===0}) : null;
      const intervals=kept.map(r=>({start:Math.round(r.start*rate/1000),end:Math.round(r.end*rate/1000),output:Math.round(r.output*rate/1000)}));
      const endOfOutput=Math.round(total*rate/1000);
      let cursor=0, rangeIndex=0;
      const empty=(length:number)=>new AudioBuffer({length,numberOfChannels:channels,sampleRate:rate});
      async function fill(until:number) {
        while (cursor<until) {
          check(); const length=Math.min(32768,until-cursor);
          await audioSource.add(mixer?mixer.empty(length,cursor):empty(length)); cursor+=length;
        }
      }
      if(track)for await (const item of new AudioBufferSink(track).buffers()) {
        check();
        if(item.buffer.sampleRate!==rate || item.buffer.numberOfChannels!==channels)throw new Error("The audio track changes format mid-video.");
        const head=Math.round(item.timestamp*rate), tail=head+item.buffer.length;
        while(rangeIndex<intervals.length && intervals[rangeIndex].end<=head)rangeIndex++;
        for(let j=rangeIndex;j<intervals.length && intervals[j].start<tail;j++){
          const r=intervals[j], from=Math.max(head,r.start), until=Math.min(tail,r.end);
          const out=r.output+from-r.start;
          await fill(out);
          const skip=Math.max(0,cursor-out), length=Math.min(until-from-skip,endOfOutput-cursor);
          if(length<=0)continue;
          const buf=empty(length);
          for(let ch=0;ch<channels;ch++)buf.getChannelData(ch).set(item.buffer.getChannelData(ch).subarray(from-head+skip,from-head+skip+length));
          // Brief endpoint ramps avoid clicks without lengthening either side of a splice.
          const fade=Math.min(Math.round(rate*.003),Math.floor((r.end-r.start)/2));
          for(let ch=0;ch<channels;ch++){
            const samples=buf.getChannelData(ch);
            for(let k=0;k<length;k++) {
              const pos=from+skip+k;
              if(fade>0)samples[k]*=Math.min(1,(pos-r.start)/fade,(r.end-1-pos)/fade);
            }
          }
          const sourceMask = options.audioGaps?.length ? sourceAudioMask(options.audioGaps, from + skip, length, rate) : undefined;
          mixer?.process(buf,cursor,sourceMask);
          await audioSource.add(buf); cursor+=length; report(index+1,cursor/rate*1000);
        }
      }
      await fill(endOfOutput); report(index+1,total); audioSource.close();
    };
    jobs=[renderVideo(),...tracks.map(renderAudio)];
    await Promise.all(jobs); check(); await output.finalize(); check();
    if (!target.buffer?.byteLength) throw new Error("The encoder returned an empty video.");
    const verified=new Input({source:new BufferSource(target.buffer),formats:ALL_FORMATS});
    try {
      const video=await verified.getPrimaryVideoTrack(), audio=await verified.getAudioTracks();
      const duration=await verified.computeDuration();
      if(!video || video.displayWidth!==width || video.displayHeight!==height || audio.length!==tracks.length || Math.abs(duration-total/1000)>.15) throw new Error("The edited export did not pass its dimension, audio track and duration checks.");
      for(const track of [video,...audio]) if(Math.abs(await track.getFirstTimestamp())>.15 || Math.abs(await track.computeDuration()-total/1000)>.15)throw new Error("An edited track did not match the output timeline.");
    } finally { verified.dispose(); }
    check(); onProgress(100);
    return new Blob([target.buffer],{type:format==="mp4"?"video/mp4":"video/webm"});
  } catch(error) {
    stop(); await Promise.allSettled(jobs); signal.throwIfAborted(); throw error;
  } finally {
    signal.removeEventListener("abort",stop); input.dispose(); canvas.width=0; canvas.height=0;
  }
}
