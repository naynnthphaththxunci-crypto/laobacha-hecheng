// Run from the game root after building playtest-local.js. The VM has no browser storage.
// Only the simulation has access to these private actions. UI-only transitions are fast-forwarded.
// All drops, orders, EXP, coins, merges, locked cells and rewards use the game's own logic.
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
const ctx=new Proxy({}, {get(){return ()=>{}}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,OffscreenCanvas:class {getContext(){return ctx}},Audio:class {load(){} pause(){} play(){return Promise.resolve();} addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){}}};
vm.createContext(sandbox);
let now=new Date(2026,10,10,10).getTime(),seed=2,next;
sandbox.Math=Object.create(Math); sandbox.Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
sandbox.Date=class extends Date {static now(){return now}};
vm.runInContext(init.replace('globalThis.__JIANGNAN__={',`globalThis.__JIANGNAN__={
 Ce,Me,Se,I,openStoryNotebook,startPressedStoryTask,finishHammerStory,returnFromFirstStory,finishGift,closeShop,dismissCrateReward,
 level(){F(xm(n,t,i))},free(){F(buyShopOffer(n,t,i,freeShopOffer,e.now()));n.shopReceipt=null;closeShop()},
 available(){return storyAvailable(n,t)},Wm,storyChapterSteps,Lp,tf,Cd,Ff,A,archiveTutorialPair,firstOrderAction,
 spawn(cell){const res=zf(n,cell,t,i,e.now());F(res);return res},
 refill(){F(n.freeRefillUsed?ap(n,t,e.now()):ip(n,t,e.now()))},
 smile(){F(qp(n,t,i));n.guide='none'},`)+
'globalThis.run=Mb;})();})();',sandbox);
const host={
 canvas:{getContext(){return null;}}, storageGet(){return null;}, storageSet(){},
 now:()=>now, audio(){return null;}, size(){return {w:430,h:900};},
 insets:{top:0,bottom:0}, onKey(){}, onHide(){}, onShow(){}, bindResize(){}, onWheel(){},
 onPointer(){}, raf(callback){next=callback;}
};
sandbox.run(host);
const g=sandbox.__JIANGNAN__,n=g.state,t=g.cfg;
function tick(ms=900){now+=ms;next()}
function act(kind,props){g.Ce({kind,...props});tick()}
function drag(from,to){
 const point=g.cellCenter(to.row,to.col);
 const uid=n.board[from.row][from.col].uid;
 g.fx.drag={row:from.row,col:from.col,...point};
 g.Se(point.x,point.y); tick();
 assert.notEqual(n.board[from.row][from.col]?.uid,uid);
}
const name=i=>i?(i.producerId||i.id&&i.kind==='producer'&&i.id||i.line||i.box||i.kind)+(i.level||i.tier||''):'-';
const cells=()=>g.Cd(n);
function info(){
 console.log('task',g.Wm(n,t)?.id,n.coins,n.energy,n.level,n.lesson,n.phase,n.guide,g.Ff(n),n.levelRewardGuide,n.teaGuide,n.shopGuide,n.smiles,n.orderSeq,'orders',n.orders.map(o=>[o.earlyNo,...o.slots.map(name)]),'rewards',n.rewards.map(name),'free',g.tf(n).length);
 console.log(n.board.map((row,r)=>row.map((item,c)=>{let lock=n.locks.find(x=>x.row===r&&x.col===c);return (item?name(item):lock?.veil==='half'?'('+name(lock.buried)+')':lock?'#':'.').padEnd(10)}).join('')).join('\n'));
}
process.on('uncaughtException',e=>{info();console.log(e.stack);process.exit(1)});
console.log('Simulating a fresh game through',Object.keys(g.storyChapterSteps).length,'stories');
tick();act('back');tick();g.Me(50,300);tick();
const cell=(row,col)=>({row,col});
drag(cell(3,1),cell(4,1));drag(cell(4,1),cell(4,2));drag(cell(4,2),cell(4,3));
for(let i=0;i<4;i++){const x=g.firstOrderAction(n);if(x.kind==='produce')act('cell',x.at);else drag(x.from,x.to)}
act('complete',{index:0});tick();
const checkpoints={};
const storyIds=Object.keys(g.storyChapterSteps);
function snapshot(){
 const data=JSON.parse(JSON.stringify(n));
 // Do not ship analytics, absolute dates or an old visit history.
 data.stats.log=[];
 data.stats.visits=[];
 delete data.firstPlayDate;
 delete data.adDay;
 if(data.shopPurchases?.free)data.shopPurchases.free=true;
 data.playStartedAt-=now;
 data.energyTs-=now;
 for(const order of data.orders)if(order.readyAt!=null)order.readyAt-=now;
 for(const piece of [...data.board.flat(),...data.rewards,...data.pending]){
   if(!piece)continue;
   for(const key of ['readyAt','cooldownUntil','bubbleUntil'])if(piece[key])piece[key]-=now;
 }
 return data;
}
function claim(){
 if(n.crateRewards?.length){tick(1500);g.dismissCrateReward();tick(2500);tick();return true}
 if(n.levelModal){g.level();tick();return true}
 if(n.giftModal){g.finishGift();tick();return true}
 if(n.shopGuide){n.shopGuide='claim';g.free();tick();return true}
 if(n.smileLesson==='order'){n.smileLesson='off';tick();return true}
 if(n.smileModal){n.smileModal=null;tick();return true}
 if(n.guide==='smile'){g.smile();tick();return true}
 if(n.notice){n.notice=null;tick();return true}
 if(n.levelRewardGuide==='merge'){const {from,to}=g.archiveTutorialPair(n);drag(from,to);return true}
 if(n.levelRewardGuide==='produce'||n.teaGuide){
   const producer=cells().find(o=>o.item.uid===(n.rewardProducerTapUid||n.teaGuide?.uid));
   assert(g.spawn(producer).ok);n.teaGuide=null;tick();return true
 }
 if(n.rewards.length&&g.tf(n).length>=2){act('reward');return true}
 const gift=cells().find(o=>['welcome','energy'].includes(o.item.box));
 if(gift&&g.tf(n).length>=2){g.I(gift.row,gift.col);act('cell',gift);return true}
 return false
}
function save(){
 g.A();
 const id=g.Wm(n,t).id;
 console.log('SAVE',id,n.coins,n.energy,n.level,n.stats.ordersDone,63-n.locks.length,n.orders.map(o=>o.earlyNo||'extra'),n.rewards.map(name),g.Ff(n),n.guide,g.frame.hammer.w);
 assert(g.frame.hammer.w>0&&g.frame.rewardTray.w===0&&!g.Ff(n)&&!n.buildStory&&!n.storyCard);
 assert.equal(id,storyIds[Object.keys(checkpoints).length]);
 assert(!n.crateRewards?.length&&!n.levelRewardGuide&&!n.storyXpPending);
 checkpoints[id]=snapshot();
 if(id===storyIds.at(-1))return true;
 g.openStoryNotebook();tick(1500);g.startPressedStoryTask();tick(1600);tick();assert.equal(n.buildStory.taskId,id);
 g.finishHammerStory();tick(4500);tick(3500);assert(!n.storyXpPending);
 while(n.levelModal||n.giftModal||n.shopGuide)claim();
 if(n.firstStoryReturn)g.returnFromFirstStory();else {n.kitchenReturnHint=false;n.storyFromHammer=false;g.setView('board')}
 tick(1500);tick();
}
// Finish pending tutorial actions first. Prioritize an affordable story, then a ready order.
// Prefer merging into a revealed lock, without consuming pieces reserved for an order.
function step(){
 if(claim())return;
 if(g.available()&&!n.rewards.length&&g.tf(n).length>=2){tick(1800);return save()}
 let ready=n.orders.findIndex(o=>g.Lp(n,o));
 if(ready>=0){act('complete',{index:ready});tick(1500);return}
 const all=cells().filter(o=>o.item.tag!=='bubble');
 const need=n.orders.flatMap(o=>o.slots).map(name);
 const free=g.tf(n).length;
 const candidates=[];
 for(const a of all){
   const i=a.item;
   if(!['product','producer'].includes(i.kind))continue;
   for(const b of [...n.locks.filter(l=>l.veil==='half'),...all]){
     if(a===b||name(i)!==name(b.buried||b.item)||i.kind!==(b.buried||b.item).kind)continue;
     const atOrder=need.includes(name(i));
     candidates.push({a,b,score:(b.buried?100:0)+(i.kind==='producer'?300:0)+(atOrder?-130:0)+i.level});
   }
 }
 candidates.sort((a,b)=>b.score-a.score);
 if(candidates.length&&(candidates[0].score>=0||!free)){
  const {a,b}=candidates[0];drag(a,b);return
 }
 const collectible=all.find(o=>['coin','gem'].includes(o.item.line)||['gem','potion'].includes(o.item.kind));
 if(collectible&&(!free||n.tasksDone.length>=2)){
   g.I(collectible.row,collectible.col);act('cell',collectible);
   if(n.armed)act('cell',collectible);
   return
 }
 const missing=n.orders.flatMap(o=>{
  let available=all.map(o=>name(o.item));
  return o.slots.filter(i=>{let k=available.indexOf(name(i));if(k<0)return true;available.splice(k,1);return false})
 });
 let producers=all.filter(o=>o.item.kind==='producer'&&o.item.level>=4);
 const producer=producers.find(o=>missing.some(i=>o.item.producerId===(['bev','mint'].includes(i.line)?'bev':'food')))||producers.find(o=>o.item.producerId==='food');
 assert(producer);
 if(!n.energy){
   // The simulator fast-forwards the energy purchase UI; acknowledge its first-use guide too.
   if(n.energyEmptyGuidePending){n.energyEmptyGuideSeen=true;n.energyEmptyGuidePending=false;}
   g.refill();tick();if(!n.energy)tick(1200000);return
 }
 if(producer.item.cooldownUntil>now){tick(producer.item.cooldownUntil-now+1);return}
 const res=g.spawn(producer);assert(res.ok,res.reason);tick(600);
}
for(let k=0;k<3200;k++){if(step())break}
assert.deepEqual(Object.keys(checkpoints),storyIds);
const rows=Object.entries(checkpoints).map(([id,value])=>'  '+id+': '+JSON.stringify(value));
const source='// Generated by tools/record-story-checkpoints.cjs. Rebuild after changing game progression.\n'
  +'export const storyCheckpoints = {\n'+rows.join(',\n')+'\n};\n';
if(process.argv.includes('--check'))assert.equal(source,fs.readFileSync('story-checkpoints.js','utf8'));
else fs.writeFileSync('story-checkpoints.js',source);
