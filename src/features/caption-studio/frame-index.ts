import type {SequenceView} from './studio-sequence'
// Preserve presentation order, including sources with B frames or variable frame durations.
export async function frameIndex(file:File,signal:AbortSignal){
 const {Input,ALL_FORMATS,BlobSource,EncodedPacketSink}=await import('mediabunny')
 signal.throwIfAborted()
 const input=new Input({formats:ALL_FORMATS,source:new BlobSource(file)})
 const close=()=>input.dispose()
 signal.addEventListener('abort',close,{once:true})
 try{
 const track=await input.getPrimaryVideoTrack()
 if(!track)throw Error()
 const result:number[]=[]
 for await(const packet of new EncodedPacketSink(track).packets(undefined,undefined,{metadataOnly:true})){
 signal.throwIfAborted()
 if(result.length>=300000)throw Error()
 if(Number.isFinite(packet.timestamp))result.push(packet.timestamp*1000)
 }
 return result.sort((a,b)=>a-b)
 }finally{signal.removeEventListener('abort',close);close()}
}
export function projectFrames(index:number[],view:SequenceView){
 const frames:number[]=[]
 for(const range of view.kept){
 let low=0,high=index.length
 while(low<high){const mid=(low+high)>>1;if(index[mid]<=range.start+.01)low=mid+1;else high=mid}
 frames.push(range.output)
 for(let i=low;i<index.length&&index[i]<range.end;i++)frames.push(range.output+index[i]-range.start)
 }
 return frames
}
