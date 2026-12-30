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
globalThis.check={st,Be,hh,gh,qp,rt,nt,syncRecordedOrders,Lp,mergeViewport,normalWaveRoles,normalOrderLevelAllowed,normalOrderMinimumLevel:modules["order-unlock-levels.js"].normalOrderMinimumLevel,normalOrderLevelChoices,Np,Tp,orderCoinValues:modules["order-coin-values.js"].orderCoinValues,orderCoinValue:modules["order-coin-values.js"].orderCoinValue,orderCoinsForItems,tryOrderCoins,Pp,Fp,Ip,Vp,Kp,B,levelThreeOrder,applyOrderSpec,hainanOrders,Wm,Gm,Km2:Km,storyCoinCost,storyCoinCosts:modules["story-coin-costs.js"].storyCoinCosts,Zm,et,storyDayLayout,ze,Ed,zf,xf,jf,Af,Of,Km,xm,Xm,Gm,_m,recordedSmileEligible,kp,checkpoint(now){
 const s=restoreStoryCheckpoint('s9',now,yd(now));
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.rewards=[];s.pending=[];s.orders=[];
 s.lesson='free';s.phase='play';s.producerLesson=null;s.levelModal=null;s.levelQueue=[];s.giftModal=null;
 return s;
}};
})();})();`,sandbox);
const api=sandbox.check,cfg=api.st(),now=Date.now();

let seed=812;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function setup(plant=false){
 const state=api.checkpoint(now);
 state.level=15;state.orderSeq=154;state.deferredRecordedOrders=[];state.teaIntroOrderIssued=true;
 state.smiles=0;state.energy=100;state.lateBlock=false;state.smileRound=18;cfg.economy.smileGoal=api.rt(state.smileRound);
 state.tasksDone=['s1','s2'];state.normalOrderWave=undefined;
 for(const [i,id] of ['food','bev','toy','bed',...(plant?['plant']:[])].entries())state.board[0][i]=api.Ed(state,id,cfg,8);
 return state;
}
function deliver(s,order){
 const coins=s.coins,smiles=s.smiles;
 order.slots.forEach((slot,i)=>s.board[4][i]=api.B(s,slot.line,slot.level));
 assert(api.Kp(s,order.id,cfg,rng,now).ok);
 assert.equal(s.coins,coins+api.orderCoinsForItems(order.slots));assert.equal(s.smiles,smiles+(order.paySmile??0));
 assert(!s.orders.some(o=>o.id===order.id));
}
let state=setup();api.Ip(state,cfg,rng);
assert.equal(state.orders.length,6);assert.equal(state.normalOrderWave.issued,6);
let points=0;
for(let i=1;i<=10;i++){
 const order=state.orders[0];points+=order.paySmile+order.smilePending;
 for(const item of order.slots)assert(api.normalOrderLevelAllowed(item.line,item.level,state.level));
 deliver(state,order);
 assert.equal(state.orders.length,i===10?6:i<=4?6:10-i,'after '+i);
 assert.equal(state.normalOrderWave.id,i===10?2:1);
 if(i===5){
  const ids=state.orders.map(o=>o.id).join(',');
  state=api.gh(api.hh(state,cfg),cfg);
  assert(state);assert.equal(state.orders.map(o=>o.id).join(','),ids);assert.equal(state.normalOrderWave.completed,5);
 }
}
assert.equal(points,12);console.log('Normal wave: 6,6,6,6,6,5,4,3,2,1,6; 12 smiles; exact delivery rewards; mid-wave save/load.');
state=setup(true);api.Ip(state,cfg,rng);
const wait=state.orders.find(o=>o.waveType==='wait');assert(wait,'plant waiting order');
for(let i=0;i<9;i++)deliver(state,state.orders.find(o=>!o.protection&&o.id!==wait.id));
assert.equal(state.normalOrderWave.completed,9);assert.equal(state.orders.length,2);
for(let i=0;i<5;i++){
 const protection=state.orders.find(o=>o.protection);assert(protection);assert.equal(protection.paySmile,0);assert.equal(protection.smilePending,0);
 deliver(state,protection);assert.equal(state.normalOrderWave.completed,9);assert.equal(state.orders.length,2);
}
deliver(state,wait);assert.equal(state.normalOrderWave.id,2);assert.equal(state.orders.length,6);
deliver(state,state.orders.find(o=>o.protection));assert.equal(state.orders.length,6);assert.equal(state.normalOrderWave.completed,0);assert.equal(state.normalOrderWave.issued,6);
console.log('Waiting tail: protected unlimited fast orders; no smile or wave-count inflation; six-seat ceiling; next wave recovers.');
state=setup();state.smiles=cfg.economy.smileGoal;api.Ip(state,cfg,rng);
assert.equal(state.orders.length,6);assert(state.orders.every(o=>o.paySmile===0&&o.smilePending));
assert(api.qp(state,cfg,rng).ok);assert(state.orders.every(o=>o.paySmile>0&&o.smilePending===0));
assert.equal(state.normalOrderWave.issued,6);
console.log('Smile claim independent of wave, pending smiles restored.');
state=setup();state.orders=[api.Pp(state,cfg,[{line:'food',level:4}])];const old=state.orders[0],oldId=old.id;
api.Ip(state,cfg,rng);assert.equal(state.orders.length,6);assert.equal(state.orders[0].id,oldId);assert.equal(state.orders[0].payCoins,old.payCoins);
state=setup();state.board=Array.from({length:9},()=>Array(7).fill(null));api.Ip(state,cfg,rng);assert.equal(state.orders.length,0);assert.equal(state.normalOrderWave.issued,0);
state.board[0][0]=api.Ed(state,'food',cfg,4);api.Ip(state,cfg,rng);assert.equal(state.orders.length,6);assert(state.orders.every(o=>o.slots.every(i=>i.line==='food')));
console.log('Legacy migration preserves old card; no orders without a usable producer; replenishes upon obtaining one.');

for(const [w,h] of [[390,844],[768,1024]]){
 const options={w,h,insetTop:0,insetBottom:0,orderCount:6,orderItems:state.orders.map(o=>o.slots),orderReady:Array(6).fill(false),orderScroll:0,showChest:true};
 const frame=api.mergeViewport(options);assert.equal(frame.tableSlots.length,6);assert(frame.orderMaxScroll>0);
 const end=api.mergeViewport({...options,orderScroll:frame.orderMaxScroll});
 assert(end.tableSlots[5].x+end.tableSlots[5].w<=end.orderClip.x+end.orderClip.w+0.01);
}
console.log('Existing horizontal order viewport exposes all six seats at narrow and wide device sizes.');

// Progress targets, reward preservation, old saves and repeated mature claims.
for(const [round,goal] of [[1,6],[2,6],[3,6],[4,8],[11,8],[12,10],[15,10],[16,12],[17,12],[100,12]]){
 assert.equal(api.rt(round),goal);
 let s=setup();s.smileRound=round;s.smiles=goal-1;
 const originalRewards=JSON.stringify(api.nt(round));
 s=api.gh(api.hh(s,cfg),cfg);assert(s);api.syncRecordedOrders(s,cfg);
 assert.equal(cfg.economy.smileGoal,goal);assert.equal(s.smiles,goal-1);
 assert.equal(api.qp(s,cfg,rng).ok,false);
 s.smiles=goal;
 const result=api.qp(s,cfg,rng);assert(result.ok);
 assert.equal(s.smileRound,round+1);assert.equal(s.smiles,0);
 assert.equal(cfg.economy.smileGoal,api.rt(round+1));
 assert.equal(result.events[0].count,JSON.parse(originalRewards).reduce((n,reward)=>n+reward.count,0));
 assert.equal(api.qp(s,cfg,rng).ok,false);
}
assert.equal(JSON.stringify(api.nt(16)),JSON.stringify(api.nt(15)));
console.log('All smile targets, 3/4, 11/12, 15/16 transitions, mature loop, old saves, no double claim, unchanged rewards.');

// Saving on the obsolete 10/10 cap must not strand orders that were awaiting the old claim.
state=setup();state.smileRound=17;state.smiles=10;cfg.economy.smileGoal=10;api.Ip(state,cfg,rng);
assert(state.orders.every(o=>o.paySmile===0&&o.smilePending>0));
const legacyIds=state.orders.map(o=>o.id).join(',');
const pendingPoints=state.orders.map(o=>o.smilePending);
state=api.gh(api.hh(state,cfg),cfg);api.syncRecordedOrders(state,cfg);
assert.equal(state.orders.map(o=>o.id).join(','),legacyIds);
assert.equal(state.smiles,10);assert.equal(cfg.economy.smileGoal,12);
assert.deepEqual(state.orders.map(o=>o.paySmile),pendingPoints);
assert(state.orders.every(o=>o.smilePending===0));
api.syncRecordedOrders(state,cfg);assert.deepEqual(state.orders.map(o=>o.paySmile),pendingPoints);
console.log('Old 10/10 save resumes at 10/12, queued order smiles restored exactly once.');
