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
globalThis.check={st,Be,Wm,Gm,Km2:Km,storyCoinCost,storyCoinCosts:modules["story-coin-costs.js"].storyCoinCosts,Zm,et,storyDayLayout,ze,Ed,zf,xf,jf,Af,Of,Km,xm,Xm,Gm,_m,recordedSmileEligible,kp,checkpoint(now){
 const s=restoreStoryCheckpoint('s9',now,yd(now));
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.rewards=[];s.pending=[];s.orders=[];
 s.lesson='free';s.phase='play';s.producerLesson=null;s.levelModal=null;s.levelQueue=[];s.giftModal=null;
 return s;
}};
})();})();`,sandbox);
const api=sandbox.check,cfg=api.st(),now=Date.now();
const crypto=require('node:crypto');
const raw=Array.from(api.storyCoinCosts);
assert.equal(raw.length,4277);
assert.equal(raw.reduce((sum,cost)=>sum+cost,0),1587762);
assert.equal(crypto.createHash('sha256').update(raw.join(',')).digest('hex'),'ac03c8a965ea85757c971285c3a8aee283b6edfdb74271199f953d1c9390fa65');
assert.deepEqual(raw.slice(0,76),[26, 16, 24, 46, 25, 24, 24, 26, 54, 26, 26, 54, 26, 54, 26, 26, 54, 26, 26, 26, 54, 26, 26, 54, 54, 54, 26, 80, 54, 54, 30, 60, 90, 60, 30, 30, 90, 60, 60, 60, 60, 30, 90, 60, 90, 30, 60, 90, 60, 60, 90, 60, 100, 60, 30, 60, 30, 150, 60, 30, 60, 90, 120, 150, 30, 76, 60, 90, 120, 60, 120, 30, 90, 150, 60, 90]);
for(let n=1;n<=raw.length;n++)assert.equal(api.storyCoinCost(n),raw[n-1]);
for(const n of [0,4278,-1,1.5,NaN])assert.throws(()=>api.storyCoinCost(n),/No confirmed story coin cost/);
const tasks=cfg.buildings.steps[0].tasks;
assert.equal(tasks.length,171); // Import prices, not unconfigured playable stories.
for(let no=1;no<=tasks.length;no++){
 const rawCost=raw[no-1], task=tasks[no-1];
 assert.equal(task.id,'s'+no);assert.equal(task.price,rawCost);
 assert.equal(api.Be(no).cost,rawCost);assert.equal(api.Be(no).xp,15);
 assert.equal(api.Gm(task,cfg),rawCost);
 const st=api.checkpoint(now);st.tasksDone=Array.from({length:no-1},(_,i)=>'s'+(i+1));st.level=14;st.xp=0;
 st.coins=rawCost-1;
 assert.equal(api.Km(st,task.id,null,cfg,()=>.5,now).reason,'coins');
 assert.equal(st.coins,rawCost-1);assert.equal(st.tasksDone.length,no-1);
 st.coins=rawCost;
 assert(api.Km(st,task.id,null,cfg,()=>.5,now).ok,'story '+no);
 assert.equal(st.coins,0);assert.equal(st.tasksDone.length,no);
 assert(!api.Km(st,task.id,null,cfg,()=>.5,now).ok,'repeat '+no);
}
assert.equal(api.storyCoinCost(172),raw[171]);assert.equal(api.storyCoinCost(4277),480);
assert.equal(api.Be(172),null);
console.log('4277 exact costs, 76 manual records, 171 runtime prices and exact coin deductions verified. Future story prices retained without opening incomplete content.');
