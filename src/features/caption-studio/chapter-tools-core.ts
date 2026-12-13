import { plainCaption } from "../../lib/subtitle-conversion.ts";
import type { EditorDocument } from "../../lib/subtitle-editor.ts";

export type Chapter = { id:string; start:number; title:string }; // whole seconds for YouTube
const interval = 10;
const STOP = new Set("a an and are as at be but by for from has have i in is it of on or so that the this to was we were will with you your".split(" "));
function words(value:string) {
  return value.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)?.filter(w=>!STOP.has(w))??[];
}
function titleOf(value:string) {
  const cleaned=value.replace(/^[\s\p{P}\p{S}]+/u,"").replace(/\s+/gu," ").trim();
  const first=cleaned.split(/(?<=[.!?۔！？])\s/u,1)[0]??cleaned;
  const tokens=[...new Intl.Segmenter(undefined,{granularity:"word"}).segment(first)];
  let chars=0, count=0;
  for(const token of tokens) {
    if(chars+token.segment.length>72||count>=10)break;
    chars+=token.segment.length;
    if(token.isWordLike)count++;
  }
  const phrase=(chars?first.slice(0,chars):Array.from(first).slice(0,50).join("")).trim().replace(/[\s,;:.!?،؛۔！？]+$/u,"");
  return phrase.charAt(0).toUpperCase()+phrase.slice(1);
}
function overlap(a:Set<string>,b:Set<string>) {
  const common=[...a].filter(x=>b.has(x)).length;
  return common/Math.max(1,a.size+b.size-common);
}
function isCue(c:EditorDocument["cues"][number]): c is typeof c & {start:number;end:number} {
  return c.start!==null&&c.end!==null&&Number.isFinite(c.start)&&Number.isFinite(c.end)&&c.start>=0&&c.end>c.start;
}

/** Frequent phrase changes and gaps rank boundaries near each balanced target.
 * Titles are always extractive and timestamps are taken from real cues. */
export function suggestChapters(document:EditorDocument,durationMs:number,requested:number): Chapter[] {
  const seconds=Math.floor(durationMs/1000);
  if(seconds<3*interval)throw new Error("YouTube chapters need a video of at least 30 seconds.");
  if(!Number.isInteger(requested)||requested<3||requested>12)throw new Error("Choose 3 to 12 chapters.");
  const cues=document.cues.filter(isCue).map(c=>({at:c.start/1000,end:c.end/1000,text:plainCaption(c.text).replace(/\s+/gu," ").trim()})).filter(c=>c.text&&c.at<seconds).sort((a,b)=>a.at-b.at);
  if(cues.length<3)throw new Error("Add at least three timed captions to suggest chapters.");
  const boundaries=cues.flatMap((cue,i)=>{
    const at=Math.floor(cue.at);
    if(!i||at<interval||at>seconds-interval)return [];
    const before=new Set(cues.slice(Math.max(0,i-3),i).flatMap(c=>words(c.text)));
    const after=new Set(cues.slice(i,i+3).flatMap(c=>words(c.text)));
    const change=1-overlap(before,after);
    const gap=Math.min(2,Math.max(0,cue.at-cues[i-1].end));
    const punctuation=/[.!?。！？۔]$/u.test(cues[i-1].text)?1:0;
    return [{at,score:4*change+gap+.4*punctuation}];
  });
  const unique=new Map<number,number>();
  for(const {at,score} of boundaries)unique.set(at,Math.max(score,unique.get(at)??-Infinity));
  const options=[...unique.entries()];
  // A globally feasible answer is more useful than a greedy near-midpoint
  // pick that can trap timestamps too close to the last allowed chapter.
  let starts:number[]=[];
  for(let count=Math.min(requested,Math.floor(seconds/interval));count>=3;count--){
    const memo=new Map<string,{score:number;times:number[]}|null>();
    function search(index:number,previous:number): {score:number;times:number[]}|null {
      if(index===count)return {score:0,times:[]};
      const key=`${index}:${previous}`;
      if(memo.has(key))return memo.get(key)!;
      let best:{score:number;times:number[]}|null=null;
      const desired=index*seconds/count;
      for(const [at,quality] of options){
        if(at<previous+interval||at>seconds-(count-index)*interval)continue;
        const remainder=search(index+1,at);
        if(!remainder)continue;
        const score=remainder.score+quality-.65*Math.abs(at-desired);
        if(!best||score>best.score)best={score,times:[at,...remainder.times]};
      }
      memo.set(key,best);
      return best;
    }
    const best=search(1,0);
    if(best){starts=[0,...best.times];break;}
  }
  if(starts.length<3)throw new Error("There are not enough spaced caption starts for three YouTube chapters. Add chapter points manually or use a longer transcript.");
  const seen=new Set<string>();
  return starts.map((start,i)=>{
    const relevant=cues.filter(c=>Math.floor(c.at)>=start&&Math.floor(c.at)<(starts[i+1]??seconds));
    const ranked=relevant.slice(0,8).map((cue,j)=>({title:titleOf(cue.text),score:Math.min(10,words(cue.text).length)-j*.4})).filter(c=>c.title).sort((a,b)=>b.score-a.score);
    let title=ranked.find(c=>!seen.has(c.title.toLowerCase()))?.title;
    title??=ranked[0]?.title??"";
    if(title&&seen.has(title.toLowerCase()))title+=` (${formatChapterTime(start)})`;
    seen.add(title.toLowerCase());
    return {id:`chapter-${i+1}`,start,title};
  });
}

export function formatChapterTime(total:number) {
  const hours=Math.floor(total/3600),min=Math.floor(total/60)%60,sec=total%60;
  return (hours?`${hours}:`:"")+`${String(min).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
}
export function parseChapterTime(value:string) {
  const clean=value.trim();
  if(/^\d{1,6}$/.test(clean))return Number(clean);
  if(!/^\d{1,4}(?::[0-5]?\d){1,2}$/.test(clean))return null;
  return clean.split(":").reduce((n,value)=>n*60+Number(value),0);
}
export function validateChapters(chapters:readonly Chapter[],durationMs:number) {
  if(chapters.length<3)return "Add at least three chapter timestamps.";
  if(chapters[0].start!==0)return "Start the first chapter at 00:00.";
  if(chapters.some(c=>!Number.isInteger(c.start)||c.start<0||!c.title.trim()||/[\r\n]/u.test(c.title)))return "Enter a valid timestamp and title for each chapter.";
  if(chapters.some((c,i)=>i>0&&c.start-chapters[i-1].start<interval))return "Space chapter starts at least 10 seconds apart, in order.";
  if(durationMs-chapters.at(-1)!.start*1000<interval*1000)return "Leave at least 10 seconds after the final chapter start.";
  return "";
}
export function chaptersText(chapters:readonly Chapter[],durationMs:number) {
  const error=validateChapters(chapters,durationMs);
  if(error)throw new Error(error);
  return chapters.map(c=>`${formatChapterTime(c.start)} ${c.title.trim()}`).join("\n")+"\n";
}
