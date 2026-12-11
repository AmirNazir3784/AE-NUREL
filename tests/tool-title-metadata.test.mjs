import {it} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
let source=await readFile(new URL('../src/lib/site-metadata.ts',import.meta.url),'utf8');
source=source.replace('"./site-origin"',JSON.stringify(new URL('../src/lib/site-origin.ts',import.meta.url).href));
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {pageMetadata}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
it('uses H1 | AENural titles and social previews without changing their URLs',()=>{
 for(const route of ['/tools','/srt-editor-online','/tools/subtitle-tools','/free-audio-to-text-converter-online']){
  const m=pageMetadata('Editing Tools','Original description',route);
  assert.deepEqual(m.title,{absolute:'Editing Tools | AENural'});
  assert.equal(m.openGraph.title,'Editing Tools | AENural');assert.equal(m.twitter.title,m.openGraph.title);
  assert.equal(m.description,'Original description');assert.equal(new URL(m.alternates.canonical).pathname,route);
 }
});
it('uses the same H1 | AENural convention for non-tool pages',()=>{
 for(const route of ['/blog','/about','/blog/srt-vs-vtt-subtitle-formats','/toolshed']){
  const m=pageMetadata('Original Title','Original description',route);
  assert.deepEqual(m.title,{absolute:'Original Title | AENural'});assert.equal(m.openGraph.title,'Original Title | AENural');
 }
 const home=pageMetadata('Home','Original description','/');assert.deepEqual(home.title,{absolute:'Home | AENural'});
});
it('uses a supplied Meta Title verbatim for redesigned pages with absoluteTitle',async()=>{
 const m=pageMetadata('SRT editor online: free SRT file editor | AENural','SRT editor online to edit subtitles and file text, check timing, and download a free SRT file. Check VTT too.','/srt-editor-online',{absoluteTitle:true});
 assert.deepEqual(m.title,{absolute:'SRT editor online: free SRT file editor | AENural'});
 assert.equal(m.openGraph.title,'SRT editor online: free SRT file editor | AENural');assert.equal(m.twitter.title,m.openGraph.title);
 assert.equal(m.description,'SRT editor online to edit subtitles and file text, check timing, and download a free SRT file. Check VTT too.');
 assert.equal(m.openGraph.description,m.description);assert.equal(m.twitter.description,m.description);
 assert.equal(new URL(m.alternates.canonical).pathname,'/srt-editor-online');
 // The SRT Editor page itself must wire the Meta Title through absoluteTitle.
 const page=await readFile(new URL('../src/app/srt-editor-online/page.tsx',import.meta.url),'utf8');
 assert.match(page,/pageMetadata\("SRT editor online: free SRT file editor \| AENural", "SRT editor online to edit subtitles and file text, check timing, and download a free SRT file\. Check VTT too\.", "\/srt-editor-online", \{ absoluteTitle: true \}\)/);
 assert.match(page,/title="SRT editor online: Edit SRT and VTT Subtitle Files"/);
 assert.match(page,/description="SRT editor online to edit subtitles and file text, check timing, and download a free SRT file\. Check VTT too\."/);
});
it('uses a supplied Meta Title verbatim for the redesigned SRT Timing Adjuster page',async()=>{
 const m=pageMetadata('SRT timing adjuster online: subtitle shifter, shift SRT timing online | AENural','SRT timing adjuster online to shift subtitle timing, adjust subtitle delay, and fix subtitle delay with a time shift.','/srt-timing-adjuster',{absoluteTitle:true});
 assert.deepEqual(m.title,{absolute:'SRT timing adjuster online: subtitle shifter, shift SRT timing online | AENural'});
 assert.equal(m.openGraph.title,'SRT timing adjuster online: subtitle shifter, shift SRT timing online | AENural');assert.equal(m.twitter.title,m.openGraph.title);
 assert.equal(m.description,'SRT timing adjuster online to shift subtitle timing, adjust subtitle delay, and fix subtitle delay with a time shift.');
 assert.equal(m.openGraph.description,m.description);assert.equal(m.twitter.description,m.description);
 assert.equal(new URL(m.alternates.canonical).pathname,'/srt-timing-adjuster');
 // The SRT Timing Adjuster page itself must wire the Meta Title through absoluteTitle.
 const page=await readFile(new URL('../src/app/srt-timing-adjuster/page.tsx',import.meta.url),'utf8');
 assert.match(page,/pageMetadata\("SRT timing adjuster online: subtitle shifter, shift SRT timing online \| AENural", "SRT timing adjuster online to shift subtitle timing, adjust subtitle delay, and fix subtitle delay with a time shift\.", "\/srt-timing-adjuster", \{ absoluteTitle: true \}\)/);
 assert.match(page,/title="SRT timing adjuster: fix a constant subtitle delay"/);
 assert.match(page,/description="SRT timing adjuster online to shift subtitle timing, adjust subtitle delay, and fix subtitle delay with a time shift\."/);
});
