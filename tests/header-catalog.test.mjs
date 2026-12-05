import './helpers/auth-dom.mjs';
import { describe,it,beforeEach,afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {tools} from '../src/lib/tools.ts';
import {autoCaptionVisible} from '../src/lib/caption-release.ts';
const bootstrap=new JSDOM('<html><body></body></html>');globalThis.window=bootstrap.window;globalThis.document=bootstrap.window.document;
const {createRoot}=await import('react-dom/client');
const {Header}=await import('../src/components/site/header.tsx');
describe('combined product and AI navigation alongside free tools',()=>{
 let dom,root;
 const q=s=>document.querySelector(s);
 const click=async s=>act(()=>q(s).click());
 const key=async(el,key)=>act(()=>el.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true})));
 beforeEach(async()=>{
  dom=new JSDOM('<html><body><div id="root"></div></body></html>',{url:'http://localhost:3000'});
  globalThis.window=dom.window;globalThis.document=dom.window.document;globalThis.Node=dom.window.Node;globalThis.IS_REACT_ACT_ENVIRONMENT=true;
  dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new dom.window.Event('close'));};
  root=createRoot(q('#root'));await act(()=>root.render(React.createElement(Header)));
 });
 afterEach(async()=>{await act(()=>root.unmount());dom.window.close();});
 it('groups products and available AI tools alongside all released free utilities',async()=>{
  const product=q('.aen-product-menu'),free=q('.aen-free-menu');
  assert.equal(product.querySelector('summary').textContent,'Tools');assert.equal(free.querySelector('summary').textContent,'Free Tools');
  assert.deepEqual([...product.querySelectorAll('a')].map(a=>a.getAttribute('href')),['/source-window','/source-window','/free-audio-to-text-converter-online',...(autoCaptionVisible()?['/auto-caption-generator']:[]),'/tools/ai-eye-contact','/tools/lyrics-to-captions','/tools/ai-tools','/premium-tools']);
  assert.equal(document.querySelectorAll('.aen-nav-links > a[href="/tools/ai-tools"]').length,0);
  assert.deepEqual([...product.querySelectorAll('h2')].map(h=>h.textContent),['AENural products','AI tools']);
  const freeLinks=()=>[...free.querySelectorAll('[role="tabpanel"] a')].map(a=>a.getAttribute('href'));
  assert.deepEqual([...free.querySelectorAll('[role="tab"]')].map(tab=>tab.textContent),['All (29)','Subtitle tools (16)','Video tools (7)','AI & Audio (4)','Images & more (2)']);
  assert.equal(freeLinks().length,16);
  const seen=new Set(freeLinks());
  for (const tab of [...free.querySelectorAll('[role="tab"]')]) { await act(()=>tab.click()); for (const href of freeLinks()) seen.add(href); }
  assert.deepEqual([...seen].sort(),[...new Set([...tools.map(t=>t.href),'/free-audio-to-text-converter-online','/auto-caption-generator'])].sort());
  assert.equal(free.querySelector('.aen-mega-footer a').getAttribute('href'),'/tools');
  assert.match(free.querySelector('.aen-mega-footer a').textContent,/Browse all 29 free tools/);
  assert.match(free.querySelector('.aen-mega-footer').textContent,/100% Free · Runs in Browser · No sign-in required/);
  const freeSearch=free.querySelector('input[type="search"]');
  assert.equal(freeSearch.getAttribute('placeholder'),'Search 29 free browser tools...');
  const setValue=Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype,'value').set;
  await act(()=>{setValue.call(freeSearch,'merge');freeSearch.dispatchEvent(new dom.window.Event('input',{bubbles:true}));});
  assert.deepEqual(freeLinks(),['/srt-merger']);
  assert.match(free.querySelector('[role="status"]').textContent,/Showing 1 of 29 tools/);
  await act(()=>{setValue.call(freeSearch,'zzzz');freeSearch.dispatchEvent(new dom.window.Event('input',{bubbles:true}));});
  assert.equal(freeLinks().length,0);
  assert.match(free.textContent,/No free tool matches/);
  assert.doesNotMatch(document.body.textContent,/Speech to Captions|Podcast to Captions/);
 });
 it('pins click, closes the other menu, supports outside click and restores Escape focus',async()=>{
  await click('.aen-product-menu summary');assert.equal(q('.aen-product-menu').open,true);
  await click('.aen-free-menu summary');assert.equal(q('.aen-product-menu').open,false);assert.equal(q('.aen-free-menu').open,true);
  await key(q('.aen-free-menu summary'),'Escape');assert.equal(q('.aen-free-menu').open,false);assert.equal(document.activeElement,q('.aen-free-menu summary'));
  await click('.aen-product-menu summary');await act(()=>document.body.dispatchEvent(new dom.window.Event('pointerdown',{bubbles:true})));assert.equal(q('.aen-product-menu').open,false);
 });
 it('provides arrow/Home/End traversal without trapping ordinary Tab navigation',async()=>{
  const menu=q('.aen-free-menu'),summary=menu.querySelector('summary');summary.focus();
  await key(summary,'ArrowDown');assert.equal(menu.open,true);assert.equal(document.activeElement,menu.querySelector('a'));
  await key(document.activeElement,'End');assert.equal(document.activeElement,menu.querySelector('.aen-mega-footer a'));
  await key(document.activeElement,'Home');assert.equal(document.activeElement,menu.querySelector('a'));
  await key(document.activeElement,'ArrowUp');assert.equal(document.activeElement,menu.querySelector('.aen-mega-footer a'));
 });
 it('opens on hover, closes only after a grace period on leave, and keeps a pinned menu open',async()=>{
  const menu=q('.aen-product-menu');await act(()=>menu.dispatchEvent(new dom.window.MouseEvent('mouseover',{bubbles:true})));assert.equal(menu.open,true);
  await act(()=>menu.dispatchEvent(new dom.window.MouseEvent('mouseout',{bubbles:true,relatedTarget:document.body})));assert.equal(menu.open,true);
  await act(()=>menu.dispatchEvent(new dom.window.MouseEvent('mouseover',{bubbles:true})));await act(async()=>{await new Promise(resolve=>setTimeout(resolve,450));});assert.equal(menu.open,true);
  await act(()=>menu.dispatchEvent(new dom.window.MouseEvent('mouseout',{bubbles:true,relatedTarget:document.body})));await act(async()=>{await new Promise(resolve=>setTimeout(resolve,450));});assert.equal(menu.open,false);
  await click('.aen-product-menu summary');await act(()=>menu.dispatchEvent(new dom.window.MouseEvent('mouseout',{bubbles:true,relatedTarget:document.body})));await act(async()=>{await new Promise(resolve=>setTimeout(resolve,450));});assert.equal(menu.open,true);
 });
 it('shows no tool list for an empty search and filters while typing',async()=>{
  await click('[aria-label="Search tools"]');assert.ok(q('[data-search-panel]'));
  assert.equal(q('[data-search-panel]').querySelectorAll('a').length,0);
  const input=q('#tool-search');assert.equal(input.getAttribute('placeholder'),'Search here');const setValue=Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype,'value').set;
  await act(()=>{setValue.call(input,'merge');input.dispatchEvent(new dom.window.Event('input',{bubbles:true}));});
  const hrefs=[...q('[data-search-panel]').querySelectorAll('a')].map(a=>a.getAttribute('href'));assert.ok(hrefs.includes('/srt-merger'));assert.ok(hrefs.length<16);
  await act(()=>{setValue.call(input,'zzzz');input.dispatchEvent(new dom.window.Event('input',{bubbles:true}));});
  assert.equal(q('[data-search-panel]').querySelectorAll('a').length,0);assert.match(q('[data-search-panel]').textContent,/No tools found/);
 });
 it('keeps the existing search accessible and closes menus first',async()=>{
  await click('.aen-free-menu summary');await click('[aria-label="Search tools"]');
  assert.equal(q('.aen-free-menu').open,false);assert.ok(q('[data-search-panel]'));assert.equal(document.activeElement.id,'tool-search');
  await key(q('#tool-search'),'Escape');assert.equal(q('[data-search-panel]'),null);assert.equal(document.activeElement.getAttribute('aria-label'),'Search tools');
 });
});
it('reuses the retired URL for a focused development-only podcast workflow without publishing it',()=>{
 const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
 const retired=read('src/app/tools/podcast-to-captions/page.tsx');assert.match(retired,/process.env.NODE_ENV !== "development"\) notFound\(\)/);assert.match(retired,/PodcastWorkspace/);assert.doesNotMatch(retired,/TranscriptionWorkspace|Speech to Captions/);
 assert.match(read('src/app/tools/free-subtitle-generator/page.tsx'),/process.env.NODE_ENV === "production"\) notFound\(\)/);
 assert.ok(read('src/features/local-asr/asr.worker.ts').length>0);assert.ok(read('src/features/local-asr/caption-review.tsx').length>0);
 assert.match(read('src/app/premium-tools/page.tsx'),/products.map/);
});
