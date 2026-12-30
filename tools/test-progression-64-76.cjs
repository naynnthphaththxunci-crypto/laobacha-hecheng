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
globalThis.check={st,Be,ze,Ed,zf,xf,jf,Af,Of,Km,xm,Xm,Gm,_m,recordedSmileEligible,kp,checkpoint(now){
 const s=restoreStoryCheckpoint('s9',now,yd(now));
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.rewards=[];s.pending=[];s.orders=[];
 s.lesson='free';s.phase='play';s.producerLesson=null;s.levelModal=null;s.levelQueue=[];s.giftModal=null;
 return s;
}};
})();})();`,sandbox);
const api=sandbox.check, cfg=api.st(),now=Date.now();
const costs=[150,30,76,60,90,120,60,120,30,90,150,60,90];
const s=api.checkpoint(now);s.tasksDone=Array.from({length:63},(_,i)=>'s'+(i+1));s.level=12;s.xp=45;s.coins=2000;
for(let i=0;i<costs.length;i++){
 const no=i+64,before=s.coins,expectedLevel=no<68?12:no<76?13:14;
 assert.equal(api.Be(no).cost,costs[i]);
 assert.equal(api.Be(no).xp,15);
 assert(api.Km(s,'s'+no,null,cfg,()=>.5,now).ok);
 assert.equal(s.coins,before-costs[i]);
 assert.equal(s.level,expectedLevel);
 if(no===68||no===76){
   assert.equal(s.levelModal.level,expectedLevel);
   const oldGift=s.gems,oldEnergy=s.energy;
   assert(api.xm(s,cfg,()=>.5).ok);
   assert(s.giftModal);
   assert(api.Xm(s,cfg,()=>.5).ok);
   assert.equal(s.gems,oldGift+(no===68?10:0));
   assert.equal(s.energy,oldEnergy+(no===76?50:0));
 }
}
const board=s.board.flat().filter(Boolean);
assert.equal(board.filter(p=>p.box==='red').length,2);
assert(board.some(p=>p.line==='fish'&&p.level===3));
assert(board.some(p=>p.line==='food'&&p.level===8));
assert.equal(s.rewards.filter(p=>p.box==='green').length,2);
assert.equal(s.rewards.filter(p=>p.box==='energy').length,2);
assert(s.rewards.some(p=>p.producerId==='toy'&&p.level===2));
assert(!s.rewards.some(p=>p.box==='red'));
const coins=[38,10,14,38,16,22,50,12,10,38,36,12,14,36,41,2,20,28,4,4,48,44];
const smiles=[1,0,0,1,0,0,0,0,1,0,0,0,1,0,0,1,1,1,1,1,1,0];
s.orders=[];
for(let i=0;i<coins.length;i++){
 const spec=api.ze(132+i);assert(spec);
 api.kp(s,cfg,spec);
 const order=s.orders.at(-1);
 assert.equal(order.payCoins,coins[i]);
 assert.equal(order.paySmile,smiles[i]);
 assert.equal(order.slots.length,spec.items.length);
}
for(const id of ['food','bev','toy','bed','boat']){
 const state=api.checkpoint(now);state.level=14;state.energy=1000;state.spawnMult=1;
 const level=cfg.producers.find(p=>p.id===id).produceFrom;
 const p=api.Ed(state,id,cfg,level);state.board[4][3]=p;
 // An old save with a running cooldown must immediately become usable.
 p.charges=0;p.cooldownUntil=now+999999;
 api.xf(state,now,cfg);
 assert(api.Af(cfg,p,now));assert.equal(api.jf(cfg,p,now),null);
 const before=state.energy;
 for(let i=0;i<65;i++){
   assert(api.zf(state,{row:4,col:3},cfg,()=>.5,now).ok,id);
   for(let r=0;r<9;r++)for(let c=0;c<7;c++)if(r!==4||c!==3)state.board[r][c]=null;
 }
 assert.equal(state.energy,before-65);assert.equal(p.cooldownUntil,0);
}
const tree=api.checkpoint(now);tree.energy=100;tree.level=14;
const plant=api.Ed(tree,'plant',cfg,6);tree.board[4][3]=plant;const count=plant.charges;
for(let i=0;i<count;i++)assert(api.zf(tree,{row:4,col:3},cfg,()=>.5,now).ok);
assert(plant.cooldownUntil>now);assert.equal(tree.energy,100);
assert.equal(api.zf(tree,{row:4,col:3},cfg,()=>.5,now).reason,'cooldown');
api.xf(tree,plant.cooldownUntil,cfg);assert(plant.charges>0);
console.log('All 13 stories, 22 orders, level rewards, unlimited generators and tree cooldown OK');
