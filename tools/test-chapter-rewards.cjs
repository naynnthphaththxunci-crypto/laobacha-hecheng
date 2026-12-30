const fs=require('fs');
const {pathToFileURL,fileURLToPath}=require('url');
const vm=require('vm');
const assert=require('node:assert/strict');
const base=pathToFileURL(process.cwd()+'/index.html');
class Image{
 naturalWidth=1080; naturalHeight=2340; complete=true;
 set src(value){this.url=value;if(new URL(value,base).protocol==='file:'&&!fs.existsSync(fileURLToPath(new URL(value,base))))this.naturalWidth=0;}
 get src(){return this.url??'';}
 addEventListener(){}
 removeEventListener(){}
}
const seen=[];
const ctx=new Proxy({globalAlpha:1,measureText(s){return {width:s.length*15}},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},getTransform(){return {a:1,d:1}},drawImage(img){seen.push((img.__bootSrc||img.src||'').split('/').pop().split('?')[0]);}}, {get(t,k){return t[k]??(()=>{});}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,OffscreenCanvas:class {getContext(){return ctx}},Audio:class {load(){} pause(){} play(){return Promise.resolve();} addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {getContext(){return ctx},relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){}}};
vm.createContext(sandbox);
vm.runInContext(init+`
globalThis.check={st,Be,Zm,et,storyDayLayout,ze,Ed,zf,xf,jf,Af,Of,Km,xm,Xm,Gm,_m,recordedSmileEligible,kp,checkpoint(now){
 const s=restoreStoryCheckpoint('s9',now,yd(now));
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.rewards=[];s.pending=[];s.orders=[];
 s.lesson='free';s.phase='play';s.producerLesson=null;s.levelModal=null;s.levelQueue=[];s.giftModal=null;
 return s;
}};
})();})();`,sandbox);
const api=sandbox.check,cfg=api.st(),now=Date.now();
function match(p,r){
 if(!p)return false;
 if(r.id==='product')return p.kind==='product'&&p.line===r.line&&p.level===r.pieceLevel;
 if(['red','green','chest','gemChest'].includes(r.id))return p.kind==='chest'&&p.box===({chest:'energy',gemChest:'gem'}[r.id]||r.id);
 return p.kind==='producer'&&p.producerId===r.id&&p.level===(r.producerLevel??1);
}
let count=0;
for(let no=1;no<=635;no++){
 const milestones=api.storyDayLayout(no).milestones.filter(m=>m.story===no);
 if(!milestones.length)continue;
 const s=api.checkpoint(now);
 api.Zm(s,cfg,()=>.5,no);
 const items=[...s.board.flat(),...s.pending,...s.rewards];
 for(const m of milestones)for(const r of [m.reward,...m.extraRewards??[]]){
  assert.equal(items.filter(p=>match(p,r)).length,1,'story '+no+' '+JSON.stringify(r));
  count++;
 }
}
assert.equal(count,151);
console.log('All 151 milestone items are actually granted, exactly once by each story reward invocation.');
// Verify actual completion, not just the reward helper, and reject double completion.
for(let no=77;no<=171;no++){
 const ms=api.storyDayLayout(no).milestones.filter(m=>m.story===no&&m.source==='psd');
 if(!ms.length)continue;
 const s=api.checkpoint(now);
 s.tasksDone=Array.from({length:no-1},(_,i)=>'s'+(i+1));
 s.coins=100000;s.level=14;s.xp=0;
 assert(api.Km(s,'s'+no,null,cfg,()=>.5,now).ok,'complete story '+no);
 const items=()=>[...s.board.flat(),...s.pending,...s.rewards];
 for(const m of ms)assert.equal(items().filter(p=>match(p,m.reward)).length,1,'completion '+no);
 assert(!api.Km(s,'s'+no,null,cfg,()=>.5,now).ok,'repeat story '+no);
 for(const m of ms)assert.equal(items().filter(p=>match(p,m.reward)).length,1,'no double award '+no);
}
console.log('Configured later stories pay the authored reward and reject repeat completion.');
