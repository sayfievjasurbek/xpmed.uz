import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

function boxes(buffer,start=0,end=buffer.length){
 const result=[];
 for(let pos=start;pos+8<=end;){const size=buffer.readUInt32BE(pos),type=buffer.toString('ascii',pos+4,pos+8);if(size<8||pos+size>end)break;result.push({type,start:pos+8,end:pos+size});pos+=size;}
 return result;
}
const children=(b,node)=>boxes(b,node.start,node.end);
test('Supplied desktop and mobile MP4s retain their resolutions and build copies',async()=>{
 for(const [name,width,height]of [['hero-xpmed.mp4',1920,1080],['hero-xpmed-mobile.mp4',720,1280]]){
  const b=await fs.readFile('content/home/hero/'+name);
  assert.deepEqual(await fs.readFile('dist/home/hero/'+name),b);
  const moov=boxes(b).find(n=>n.type==='moov');assert.ok(moov);
  let found=false;
  for(const track of children(b,moov).filter(n=>n.type==='trak')){
   const parts=children(b,track),mdia=parts.find(n=>n.type==='mdia'),media=children(b,mdia),hdlr=media.find(n=>n.type==='hdlr');
   if(b.toString('ascii',hdlr.start+8,hdlr.start+12)!=='vide')continue;
   found=true;const tkhd=parts.find(n=>n.type==='tkhd');assert.equal(b.readUInt32BE(tkhd.end-8)/65536,width);assert.equal(b.readUInt32BE(tkhd.end-4)/65536,height);
  }
  assert.ok(found);
 }
 const jpg=await fs.readFile('dist/home/hero/hero-xpmed-poster.jpg');assert.equal(jpg.readUInt16BE(0),0xffd8);
});
async function harness({width=1440,reduced=false,reject=false}={}){
 const code=(await fs.readFile('src/hero-sequence.js','utf8')).replace('export function','function')+'\nglobalThis.run=startHeroSequence;';
 const events=()=>({listeners:{},addEventListener(k,f){this.listeners[k]=f;},removeEventListener(k){delete this.listeners[k];}});
 const classes=new Set();
 const video={...events(),dataset:{desktopSrc:'/home/hero/hero-xpmed.mp4',mobileSrc:'/home/hero/hero-xpmed-mobile.mp4'},duration:20,currentTime:0,paused:true,preload:'none',classes,classList:{add:c=>classes.add(c),remove:c=>classes.delete(c)},source:{removeAttribute(k){delete this[k];}},querySelector(){return this.source;},load(){},play(){if(reject)return Promise.reject(Error('autoplay'));this.paused=false;return Promise.resolve();},pause(){this.paused=true;}};
 const button={...events(),hidden:true,attributes:{},setAttribute(k,v){this.attributes[k]=v;}};
 const step={classes:new Set(),style:{values:{},setProperty(k,v){this.values[k]=v;}},classList:{toggle(){}}};
 const progress={attributes:{},setAttribute(k,v){this.attributes[k]=v;}};
 const root={querySelector:s=>({'[data-hero-video]':video,'[data-hero-pause]':button,'[data-hero-progress]':progress,'[data-hero-step]':step})[s]};
 const mobile={...events(),matches:width<768},motion={...events(),matches:reduced};
 const document={...events(),hidden:false,documentElement:{lang:'en'}};
 const context=vm.createContext({document,matchMedia:q=>q.includes('767px')?mobile:motion});vm.runInContext(code,context);
 const controller=context.run(root);await new Promise(setImmediate);return{video,button,progress,step,mobile,motion,document,controller};
}
test('The 767/768 breakpoint selects only the corresponding looping muted inline video',async()=>{
 for(const width of [390,767,768,1440]){
  const {video,button}=await harness({width});
  assert.equal(video.source.src,video.dataset[width<768?'mobileSrc':'desktopSrc']);
  assert.ok(video.loop&&video.muted&&video.defaultMuted&&video.autoplay&&video.playsInline);
  assert.equal(video.paused,false);assert.equal(button.hidden,false);assert.ok(video.classes.has('is-visible'));
 }
});
test('Reduced motion loads no video and switching to it unloads the current source',async()=>{
 const initial=await harness({reduced:true});assert.equal(initial.video.source.src,undefined);assert.equal(initial.button.hidden,true);
 const h=await harness();h.motion.matches=true;h.motion.listeners.change();assert.equal(h.video.source.src,undefined);assert.equal(h.video.paused,true);assert.equal(h.button.hidden,true);
 h.motion.matches=false;h.motion.listeners.change();await new Promise(setImmediate);assert.equal(h.video.paused,false);
});
test('Manual pause survives viewport and tab changes; play resumes the selected video',async()=>{
 const h=await harness();h.button.listeners.click();assert.equal(h.video.paused,true);
 h.mobile.matches=true;h.mobile.listeners.change();await new Promise(setImmediate);assert.equal(h.video.source.src,h.video.dataset.mobileSrc);assert.equal(h.video.paused,true);assert.equal(h.video.autoplay,false);
 h.document.hidden=true;h.document.listeners.visibilitychange();h.document.hidden=false;h.document.listeners.visibilitychange();assert.equal(h.video.paused,true);
 h.button.listeners.click();await new Promise(setImmediate);assert.equal(h.video.paused,false);
 h.document.hidden=true;h.document.listeners.visibilitychange();assert.equal(h.video.paused,true);
 h.document.hidden=false;h.document.listeners.visibilitychange();await new Promise(setImmediate);assert.equal(h.video.paused,false);
});
test('Progress follows real time and resets on loop; failed autoplay keeps the poster and play control',async()=>{
 const h=await harness();h.video.currentTime=10;h.video.listeners.timeupdate();assert.equal(h.progress.attributes['aria-valuenow'],'50');
 h.video.currentTime=0;h.video.listeners.timeupdate();assert.equal(h.progress.attributes['aria-valuenow'],'0');
 const fail=await harness({reject:true});assert.equal(fail.video.classes.has('is-visible'),false);assert.equal(fail.button.attributes['aria-label'],'Play video');assert.equal(fail.button.hidden,false);
 h.controller.stop();assert.equal(h.video.source.src,undefined);assert.equal(h.button.hidden,true);
});
