import type { EditorDocument } from "../../lib/subtitle-editor.ts";

export type Speaker = { id: string; name: string; color: string };
export type SpeakerState = { speakers: Speaker[]; assignments: Record<string, string>; showLabels: boolean };
export type SpeakerCue = { id: string; start: number | null; end: number | null };
export type SpeakerGroup = { cueIds: string[] };
export const SPEAKER_COLORS = ["#78e5ff", "#ffcf73", "#f997d9", "#a3f2a6", "#c7b1ff", "#ffd29f", "#91baff", "#ffd6dc"];
export const MAX_SPEAKERS = SPEAKER_COLORS.length;
export function emptySpeakerState(): SpeakerState { return { speakers: [], assignments: {}, showLabels: true }; }
export function speakerForCue(state: SpeakerState, cueId: string) {
  return Object.hasOwn(state.assignments, cueId) ? state.speakers.find(item => item.id === state.assignments[cueId]) : undefined;
}
export function cleanSpeakerName(value: string) { return Array.from(value.replace(/[<>\r\n\t]/g," ").replace(/\s+/g," ").trim()).slice(0,28).join(""); }
export function prefixSpeakerNames(document: EditorDocument, state: SpeakerState): EditorDocument {
  if (!state.showLabels || !state.speakers.length) return document;
  return { ...document, cues: document.cues.map(cue => {
    const name = cleanSpeakerName(speakerForCue(state, cue.id)?.name ?? "");
    return name && cue.text.trim() ? { ...cue, text: name + ": " + cue.text } : cue;
  }) };
}
export function addStudioSpeaker(state: SpeakerState): SpeakerState {
  if (state.speakers.length >= MAX_SPEAKERS) return state;
  const number = SPEAKER_COLORS.findIndex((_,i)=>!state.speakers.some(speaker=>speaker.id === "speaker-"+(i+1)));
  return { ...state, speakers: [...state.speakers,{id:"speaker-"+(number+1),name:"Speaker "+(number+1),color:SPEAKER_COLORS[number]}] };
}
export function applySpeakerGroups(state: SpeakerState, groups: readonly SpeakerGroup[]): SpeakerState {
  let next = { ...state, assignments: { ...state.assignments } };
  const reserved = new Set<string>();
  for (const group of groups) {
    const votes = new Map<string, number>();
    for (const cueId of group.cueIds) {
      const speaker = speakerForCue(next,cueId);
      if (speaker) votes.set(speaker.id,(votes.get(speaker.id) ?? 0)+1);
    }
    let id: string | undefined = [...votes].sort((a,b)=>b[1]-a[1])[0]?.[0];
    if (!id) id = next.speakers.find(s=>!reserved.has(s.id) && !Object.values(next.assignments).includes(s.id))?.id;
    if (!id && next.speakers.length < MAX_SPEAKERS) {
      next = addStudioSpeaker(next);
      id = next.speakers.at(-1)?.id;
    }
    if (!id) continue;
    reserved.add(id);
    // Never overwrite reviewed assignments, even when the cluster disagrees.
    for (const cueId of group.cueIds) if (!speakerForCue(next,cueId)) {
      Object.defineProperty(next.assignments,cueId,{value:id,writable:true,enumerable:true,configurable:true});
    }
  }
  return next;
}

const RATE=16000, FFT=512, BANDS=24, DIM=8;
type Voice={id:string; order:number; pitch:number; mfcc:number[]};
type Cluster={members:Voice[]; profile:Voice};
function median(values:number[]) {
  const sorted=values.toSorted((a,b)=>a-b);
  const middle=Math.floor(sorted.length/2);
  return sorted.length%2 ? sorted[middle] : (sorted[middle-1]+sorted[middle])/2;
}
const mel=(hz:number)=>2595*Math.log10(1+hz/700);
const hz=(m:number)=>700*(10**(m/2595)-1);
const bins=Array.from({length:BANDS+2},(_,i)=>Math.round(hz(mel(80)+(mel(7350)-mel(80))*i/(BANDS+1))*FFT/RATE));
const dct=Array.from({length:DIM},(_,k)=>Array.from({length:BANDS},(_,n)=>Math.cos(Math.PI*(k+1)*(n+.5)/BANDS)/Math.sqrt(BANDS)));
const hann=Array.from({length:FFT},(_,i)=>.5*(1-Math.cos(2*Math.PI*i/(FFT-1))));
const reverse=Array.from({length:FFT},(_,i)=>{let x=i,y=0;for(let j=0;j<9;j++){y=y*2+(x&1);x>>=1;}return y;});
const weights=Array.from({length:BANDS},(_,b)=>{
  const [l,m,r]=bins.slice(b,b+3);
  return Array.from({length:r-l+1},(_,j)=>{const k=l+j;return {k,w:k<m?(k-l)/(m-l||1):(r-k)/(r-m||1)};});
});
function cepstrum(samples:Float32Array, center:number) {
  const re=new Float64Array(FFT),im=new Float64Array(FFT);
  for(let i=0;i<FFT;i++) {
    const x=center-FFT/2+i;
    re[reverse[i]]=(samples[x]-.94*(samples[x-1]??0))*hann[i];
  }
  for(let n=2;n<=FFT;n*=2) {
    const half=n/2;
    for(let j=0;j<half;j++){
      const angle=-2*Math.PI*j/n, a=Math.cos(angle),b=Math.sin(angle);
      for(let i=j;i<FFT;i+=n){const k=i+half,r=re[k]*a-im[k]*b, q=re[k]*b+im[k]*a; re[k]=re[i]-r;im[k]=im[i]-q;re[i]+=r;im[i]+=q;}
    }
  }
  const levels=weights.map(band=>Math.log(1e-11+band.reduce((power,{k,w})=>power+w*(re[k]*re[k]+im[k]*im[k]),0)));
  return dct.map(c=>c.reduce((sum,weight,i)=>sum+weight*levels[i],0));
}
// A bounded, downsampled YIN-style cumulative-normalized difference estimator.
// This yields an acoustic feature, never a person's identity.
function voicedPitch(samples:Float32Array, center:number) {
  const start=center-384, min=19, max=115, length=256;
  let running=0,best=1,bestAt=0,previous=1,previousAt=0;
  for(let lag=1;lag<=max;lag++) {
    let error=0;
    for(let i=0;i<length;i++){
      const a=start+i*2, b=a+lag*2;
      const diff=(samples[a]+samples[a+1]-samples[b]-samples[b+1])*.5;
      error+=diff*diff;
    }
    running+=error;
    const score=running>1e-9?error*lag/running:1;
    if(lag>=min) {
      if(previous<.19 && score>=previous && previousAt>=min)return 8000/previousAt;
      if(score<best){best=score;bestAt=lag;}
    }
    previous=score;previousAt=lag;
  }
  return best<.29?8000/bestAt:0;
}
function signature(samples:Float32Array, cue:SpeakerCue, order:number): Voice|null {
  if(cue.start===null||cue.end===null||!Number.isFinite(cue.start)||!Number.isFinite(cue.end))return null;
  const low=Math.max(384,Math.floor(cue.start*RATE/1000)), high=Math.min(samples.length-386,Math.floor(cue.end*RATE/1000));
  if (high-low<550) return null;
  const count=Math.min(24,Math.max(3,Math.round((high-low)/1800)));
  const pitches:number[]=[], frames:number[][]=[];
  for(let i=0;i<count;i++){
    const center=Math.floor(low+(high-low)*(i+.5)/count);
    let rms=0;for(let k=center-200;k<center+200;k+=2)rms+=samples[k]*samples[k];
    if(rms/200<1e-6)continue;
    const pitch=voicedPitch(samples,center);
    if(!pitch) continue;
    pitches.push(Math.log2(pitch)); frames.push(cepstrum(samples,center));
  }
  // No periodic acoustic evidence: leave the cue unassigned for review.
  return pitches.length>=2?{id:cue.id,order,pitch:median(pitches),mfcc:Array.from({length:DIM},(_,index)=>median(frames.map(frame=>frame[index])))}:null;
}
function difference(a:Voice,b:Voice) {
  const contour=a.mfcc.reduce((sum,x,i)=>sum+Math.min(2.5,Math.abs(x-b.mfcc[i])/(i<3?11:6.5))**2,0)/DIM;
  return Math.sqrt(.64*((a.pitch-b.pitch)/.48)**2+.36*contour);
}
function centroid(members:Voice[]):Voice {
  const head=members[0];
  return {id:head.id,order:head.order,pitch:median(members.map(x=>x.pitch)),mfcc:Array.from({length:DIM},(_,i)=>median(members.map(x=>x.mfcc[i])))};
}
function clusterVoices(voices:Voice[], expected:number):SpeakerGroup[]{
  if(!voices.length)return [];
  // Seed from distinct cue profiles. Auto mode creates a group only when
  // the closest reference is meaningfully different, then refines globally.
  let clusters:Cluster[]=[{members:[voices[0]],profile:voices[0]}];
  if(expected>0){
    while(clusters.length<Math.min(expected,voices.length)){
      let furthest:Voice|undefined, distance=0;
      for(const voice of voices){
        const nearest=Math.min(...clusters.map(item=>difference(voice,item.profile)));
        if(nearest>distance){distance=nearest;furthest=voice;}
      }
      if(!furthest||distance<.02)break;
      clusters.push({members:[furthest],profile:furthest});
    }
  }else{
    for(const voice of voices.slice(1)){
      const distances=clusters.map(item=>difference(voice,item.profile));
      const index=distances.indexOf(Math.min(...distances));
      if(distances[index]>.94&&clusters.length<4)clusters.push({members:[voice],profile:voice});
      else {const item=clusters[index];item.members.push(voice);item.profile=centroid(item.members);}
    }
  }
  for(let iteration=0;iteration<4;iteration++){
    for(const cluster of clusters)cluster.members=[];
    for(const voice of voices){
      const distances=clusters.map(item=>difference(voice,item.profile));
      clusters[distances.indexOf(Math.min(...distances))].members.push(voice);
    }
    clusters=clusters.filter(item=>item.members.length).map(item=>({...item,profile:centroid(item.members)}));
  }
  return clusters.sort((a,b)=>a.profile.order-b.profile.order).map(item=>({cueIds:item.members.map(voice=>voice.id)}));
}
export async function groupSpeakers(samples:Float32Array,cues:readonly SpeakerCue[],expected=0,signal?:AbortSignal,onProgress?:(value:number)=>void):Promise<SpeakerGroup[]> {
  if(!samples.length||samples.length>RATE*120+1)throw new Error("Choose a readable video up to two minutes.");
  if(!Number.isInteger(expected)||expected<0||expected>MAX_SPEAKERS)throw new Error("Choose Auto or a supported speaker count.");
  const voiced:Voice[]=[];
  const sorted=[...cues].sort((a,b)=>(a.start??Infinity)-(b.start??Infinity));
  for(let i=0;i<sorted.length;i++){
    signal?.throwIfAborted();
    const voice=signature(samples,sorted[i],i);
    if(voice)voiced.push(voice);
    if(i%6===0){onProgress?.(Math.round((i+1)/sorted.length*99));await new Promise<void>(resolve=>setTimeout(resolve,0));}
  }
  signal?.throwIfAborted();
  onProgress?.(100);
  return clusterVoices(voiced,expected);
}
