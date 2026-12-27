import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const clips=JSON.parse(await fs.readFile('content/home/hero/clips.json','utf8'));

function boxes(buffer,start=0,end=buffer.length){
 const result=[];
 for(let pos=start;pos+8<=end;){const size=buffer.readUInt32BE(pos),type=buffer.toString('ascii',pos+4,pos+8);if(size<8||pos+size>end)break;result.push({type,start:pos+8,end:pos+size});pos+=size;}
 return result;
}
const children=(b,node)=>boxes(b,node.start,node.end);
test('Four actual MP4 files meet resolution, codec, duration, silence and size requirements',async()=>{
 assert.equal(clips.length,4);
 for(const clip of clips){
  const b=await fs.readFile('content'+clip.src);
  assert.ok(b.length<3_000_000&&b.length===clip.bytes,clip.src);
  assert.deepEqual(await fs.readFile('dist'+clip.src),b);
  const moov=boxes(b).find(n=>n.type==='moov');assert.ok(moov);
  const tracks=children(b,moov).filter(n=>n.type==='trak');const handlers=[];
  for(const track of tracks){
   const parts=children(b,track),mdia=parts.find(n=>n.type==='mdia'),media=children(b,mdia),hdlr=media.find(n=>n.type==='hdlr');const handler=b.toString('ascii',hdlr.start+8,hdlr.start+12);handlers.push(handler);
   if(handler!=='vide')continue;
   const tkhd=parts.find(n=>n.type==='tkhd');assert.equal(b.readUInt32BE(tkhd.end-8)/65536,1920);assert.equal(b.readUInt32BE(tkhd.end-4)/65536,1080);
   const mdhd=media.find(n=>n.type==='mdhd');const v=b[mdhd.start],scale=b.readUInt32BE(mdhd.start+(v?20:12)),duration=v?Number(b.readBigUInt64BE(mdhd.start+24)):b.readUInt32BE(mdhd.start+16);assert.ok(duration/scale>=5&&duration/scale<=8,clip.src);
   const minf=media.find(n=>n.type==='minf'),stbl=children(b,minf).find(n=>n.type==='stbl'),stsd=children(b,stbl).find(n=>n.type==='stsd');assert.equal(b.toString('ascii',stsd.start+12,stsd.start+16),'avc1');
  }
  assert.deepEqual(handlers,['vide'],clip.src+' must have no audio track');
  const jpg=await fs.readFile('dist'+clip.poster);assert.equal(jpg.readUInt16BE(0),0xffd8);
 }
 await fs.access('content/home/hero/CREDITS.md');await fs.access('content/home/hero/navy-teal.cube');
});

async function harness(matches){
 const code=(await fs.readFile('src/hero-sequence.js','utf8')).replace('export function','function')+'\nglobalThis.run=startHeroSequence;';
 const timers=[];
 const videos=[0,1].map(()=>{const listeners={},classes=new Set(),attributes={};return {listeners,classes,style:{},duration:7,currentTime:0,paused:true,preload:'none',classList:{add:c=>classes.add(c),remove:c=>classes.delete(c)},source:{set src(v){attributes.src=v;},get src(){return attributes.src;},removeAttribute:k=>delete attributes[k]},querySelector(){return this.source;},load(){},play(){this.paused=false;return Promise.resolve();},pause(){this.paused=true;},addEventListener:(type,fn)=>listeners[type]=fn};});
 const button={hidden:true,attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(){}};
 const steps=clips.map(()=>{const classes=new Set();return{classes,style:{values:{},setProperty(k,v){this.values[k]=v;}},classList:{toggle(c,on){on?classes.add(c):classes.delete(c);},remove(...cs){cs.forEach(c=>classes.delete(c));}}};});
 const progress={attributes:{},setAttribute(k,v){this.attributes[k]=v;}};
 const root={querySelectorAll:selector=>selector==='[data-hero-video]'?videos:steps,querySelector:selector=>selector==='[data-hero-pause]'?button:selector==='[data-hero-progress]'?progress:{textContent:JSON.stringify(clips)}};
 const context=vm.createContext({document:{hidden:false,documentElement:{lang:'en'},addEventListener(){}},matchMedia:query=>{assert.ok(query.includes('prefers-reduced-motion: no-preference'));return {matches,addEventListener(){}};},setTimeout:fn=>{timers.push(fn);return timers.length;},clearTimeout(){}});vm.runInContext(code,context);context.run(root);await new Promise(setImmediate);return{videos,button,timers,steps,progress};
}
test('Desktop playback advances through all four shots and crossfades back to the first',async()=>{
 const {videos,button,timers}=await harness(true);assert.equal(button.hidden,false);assert.ok(videos.every(v=>v.autoplay===false),'prepared buffers must not autoplay on load');
 for(let shot=1;shot<=4;shot++){
  const active=(shot-1)%2;videos[active].currentTime=6;videos[active].listeners.timeupdate();await new Promise(setImmediate);
  const next=1-active;assert.equal(videos[next].source.src,clips[shot%4].src);assert.ok(videos[next].classes.has('is-visible'));assert.ok(videos[active].classes.has('is-visible'),'old frame stays visible during fade');timers.shift()();assert.equal(videos[active].paused,true);
 }
});
test('Poster-only mode assigns no video sources and hides the playback control',async()=>{
 const {videos,button}=await harness(false);assert.equal(button.hidden,true);assert.ok(videos.every(v=>!v.source.src&&v.paused&&v.preload==='none'));
});

test('Progress follows real clip time, switches with the active shot and resets in poster mode',async()=>{
 const {videos,steps,progress}=await harness(true);videos[0].currentTime=2.9;videos[0].listeners.timeupdate();assert.equal(progress.attributes['aria-valuenow'],'50');assert.ok(steps[0].classes.has('is-active'));
 const poster=await harness(false);assert.equal(poster.progress.attributes['aria-valuenow'],'0');assert.ok(poster.steps.every(s=>!s.classes.has('is-active')));
});
