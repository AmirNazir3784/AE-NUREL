import { createStudioAudioProcessor, type StudioAudioSettings, type StudioMusic } from "./studio-audio-mix";

export const MUSIC_MAX_BYTES=20*1024*1024;
export const MUSIC_MAX_SECONDS=180;
const PREVIEW_SECONDS=8;
const ALLOWED_MUSIC=/\.(mp3|wav|m4a|aac|ogg|opus|webm|flac)$/i;

/** Only the bounded beginning is read for preview. Tracks use their own sample
 * clocks, which can begin later than video zero. Empty gaps are preserved. */
async function readAudio(file:File, signal:AbortSignal, request:{maxDuration?:number;previewDuration?:number}) {
  signal.throwIfAborted();
  const {Input,BlobSource,ALL_FORMATS,AudioBufferSink}=await import("mediabunny");
  const input=new Input({source:new BlobSource(file),formats:ALL_FORMATS});
  const abort=()=>input.dispose();
  signal.addEventListener("abort",abort,{once:true});
  try{
    const track=await input.getPrimaryAudioTrack();
    if(!track || !await track.canDecode()) throw new Error("The browser cannot decode this audio. Try MP3 or WAV.");
    const max=request.maxDuration;
    const duration=request.previewDuration ?? await track.computeDuration();
    if(!Number.isFinite(duration) || duration<=0 || max!==undefined && duration>max+0.05) throw new Error(`Choose an audio track up to ${max??PREVIEW_SECONDS} seconds.`);
    const rate=track.sampleRate, trackChannels=track.numberOfChannels, channels=Math.min(2,trackChannels);
    if (!channels || !Number.isFinite(rate) || rate<3000 || rate>96000) throw new Error("Choose mono or stereo audio at up to 96 kHz.");
    // Bound the retained music PCM allocation to about 66 MiB, even if the
    // compressed input uses a 96 kHz stereo track. Preview is limited to eight seconds.
    const targetRate=max===undefined ? rate : Math.min(rate,48000);
    const target=new AudioBuffer({length:Math.max(1, Math.ceil(duration*targetRate)),sampleRate:targetRate,numberOfChannels:channels});
    const destination=Array.from({length:channels},(_,c)=>target.getChannelData(c));
    let received=0;
    const sink=new AudioBufferSink(track);
    for await(const {buffer,timestamp} of sink.buffers(undefined,duration)){
      signal.throwIfAborted();
      if (buffer.sampleRate!==rate || buffer.numberOfChannels<channels) throw new Error("The audio changes sample rate or track layout.");
      if (targetRate===rate) {
        const stamp=Math.round(timestamp*rate), from=Math.max(-stamp,0), offset=Math.max(stamp,0);
        const samples=Math.min(buffer.length-from,target.length-offset);
        if(samples<=0)continue;
        for(let c=0;c<channels;c++)destination[c].set(buffer.getChannelData(c).subarray(from,from+samples),offset);
        received+=samples;
      } else {
        const from=Math.max(0,Math.ceil(timestamp*targetRate-1e-7));
        const until=Math.min(target.length,Math.ceil((timestamp+buffer.length/rate)*targetRate-1e-7));
        if (until<=from) continue;
        for(let c=0;c<channels;c++) {
          const raw=buffer.getChannelData(c), output=destination[c];
          for(let i=from;i<until;i++){
            const center=(i/targetRate-timestamp)*rate, lo=Math.max(0,Math.min(raw.length-1,Math.floor(center)));
            const hi=Math.min(raw.length-1,lo+1);
            const fraction=Math.max(0,center-lo);
            // A short box filter damps upper-band energy when decimating.
            output[i]=.5*(raw[lo]+(1-fraction)*raw[hi]+fraction*raw[Math.min(raw.length-1,hi+1)]);
          }
        }
        received+=until-from;
      }
    }
    if (!received) throw new Error("No playable audio was found.");
    return target;
  }finally{
    signal.removeEventListener("abort",abort);
    input.dispose();
  }
}
export async function loadStudioMusic(file:File,signal:AbortSignal):Promise<StudioMusic>{
  if(!ALLOWED_MUSIC.test(file.name)) throw new Error("Choose an MP3, WAV, M4A, AAC, OGG, FLAC, Opus or WebM file.");
  if(!file.size||file.size>MUSIC_MAX_BYTES)throw new Error("Choose an audio file up to 20 MiB.");
  return {name:file.name, buffer:await readAudio(file,signal,{maxDuration:MUSIC_MAX_SECONDS})};
}
export async function createStudioAudioPreview(
  file:File,
  duration:number,
  sourceHasAudio:boolean,
  settings:StudioAudioSettings,
  signal:AbortSignal
){
  const seconds=Math.min(PREVIEW_SECONDS,duration);
  if(!Number.isFinite(seconds)||seconds<=0)throw new Error("Load a video to preview audio.");
  const buffer=sourceHasAudio
    ? await readAudio(file,signal,{previewDuration:seconds})
    : new AudioBuffer({length:Math.ceil(48000*seconds),sampleRate:48000,numberOfChannels:2});
  return createStudioAudioProcessor(settings,{rate:buffer.sampleRate,channels:buffer.numberOfChannels,primary:true}).process(buffer,0);
}
