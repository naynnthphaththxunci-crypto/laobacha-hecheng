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
const seen=[];const labels=[];
const ctx=new Proxy({fillText(text){labels.push(String(text));},globalAlpha:1,measureText(s){return {width:s.length*15}},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},getTransform(){return {a:1,d:1}},drawImage(img){seen.push((img.__bootSrc||img.src||'').split('/').pop().split('?')[0]);}}, {get(t,k){return t[k]??(()=>{});}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,OffscreenCanvas:class {getContext(){return ctx}},Audio:class {load(){} pause(){} play(){return Promise.resolve();} addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {getContext(){return ctx},relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){}}};
vm.createContext(sandbox);
vm.runInContext(init+`
globalThis.check={st,Be,ze,Ed,hh,gh,bm,B,productSalePrice,removeBoardProduct,fm,pm,warehouseCapacity,warehouseNextPrice,buyWarehouseSlot,bubbleChances,zf,xf,jf,Af,Of,Em,lp,run:Mb,Km,xm,Xm,Gm,_m,recordedSmileEligible,kp,checkpoint(now){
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
// Published fixed cycles at mapped levels. The earlier unlimited-generator assertion was superseded.
for(const [id,level,count,ms] of [['food',4,80,2000],['food',5,80,30000],['bev',4,80,6000],['bev',5,80,180000],['toy',5,36,180000],['bed',5,42,180000],['boat',5,26,180000]]){
 const state=api.checkpoint(now);state.level=14;state.energy=1000;state.spawnMult=1;
 const p=api.Ed(state,id,cfg,level);state.board[4][3]=p;
 assert.equal(p.charges,count);
 for(let i=0;i<count;i++){
   assert(api.zf(state,{row:4,col:3},cfg,()=>.5,now).ok,id);
   for(let r=0;r<9;r++)for(let c=0;c<7;c++)if(r!==4||c!==3)state.board[r][c]=null;
 }
 assert.equal(p.cooldownUntil,now+ms,id);
 assert.equal(api.zf(state,{row:4,col:3},cfg,()=>.5,now).reason,'cooldown');
 assert.equal(api.jf(cfg,p,now).left,ms);
 api.xf(state,now+ms,cfg);assert.equal(p.charges,count);
}
for(const [level,count,minutes] of [[6,6,60],[7,8,80],[8,10,110],[9,12,160],[10,12,160]]){
 const tree=api.checkpoint(now);tree.energy=100;tree.level=14;
 const plant=api.Ed(tree,'plant',cfg,level);tree.board[4][3]=plant;
 assert.equal(plant.charges,count,'mango level '+level);
 for(let i=0;i<count;i++)assert(api.zf(tree,{row:4,col:3},cfg,()=>.5,now).ok);
 assert.equal(plant.cooldownUntil,now+minutes*60000);assert.equal(tree.energy,100);
 assert.equal(api.zf(tree,{row:4,col:3},cfg,()=>.5,now).reason,'cooldown');
 api.xf(tree,plant.cooldownUntil-1,cfg);assert.equal(plant.charges,0);
 api.xf(tree,plant.cooldownUntil,cfg);assert.equal(plant.charges,count);
}
console.log('All 13 stories, 22 orders, level rewards, generator cycles and tree cooldown OK');
// New production gate and old-save cleanup: preserve the actual tree and previously produced items.
const young=api.checkpoint(now);young.energy=100;young.gems=20;
const seedling=api.Ed(young,'plant',cfg,5);young.board[4][3]=seedling;
assert.equal(seedling.charges,0);assert.equal(api.zf(young,{row:4,col:3},cfg,()=>.5,now).reason,'low');
seedling.charges=6;seedling.cooldownUntil=now+40000;
young.pending.push({...seedling,uid:'stored-tree'});young.rewards.push({...seedling,uid:'reward-tree'});
const migrated=api.gh(api.hh(young,cfg),cfg);
for(const item of [migrated.board[4][3],migrated.pending[0],migrated.rewards[0]]){
 assert.equal(item.level,5);assert.equal(item.charges,0);assert.equal(item.cooldownUntil,0);
}
assert.equal(api.zf(migrated,{row:4,col:3},cfg,()=>.5,now).reason,'low');
assert.equal(migrated.energy,100);assert.equal(migrated.gems,20);
migrated.board[4][4]=api.Ed(migrated,'plant',cfg,5);
assert(api.lp(migrated,{row:4,col:4},{row:4,col:3},cfg).ok);
const mature=migrated.board[4][3];assert.equal(mature.level,6);assert.equal(mature.charges,6);
assert(api.zf(migrated,{row:4,col:3},cfg,()=>.5,now).ok);
assert.equal(mature.charges,5);assert.equal(migrated.energy,100);

// Paid refresh eligibility, actual live clock, no stale or double charge.
for(const [id,level] of [['food',6],['bev',5],['toy',5],['bed',5],['boat',5],['plant',6],['plant',7],['plant',8],['plant',9],['plant',10]]){
 const s=api.checkpoint(now);s.gems=100;s.playedMs=1200001;
 const p=api.Ed(s,id,cfg,level);s.board[4][3]=p;
 const expected=p.charges;p.charges=0;p.cooldownUntil=now+180000;
 assert.equal(api.jf(cfg,p,now).left,180000,id);
 assert.equal(api.jf(cfg,p,now+60000).left,120000,id);
 const loaded=api.gh(api.hh(s,cfg),cfg);
 assert.equal(loaded.board[4][3].cooldownUntil,p.cooldownUntil,id);
 const r=api.Em(s,{row:4,col:3},cfg,'gem',now);
 if(id==='plant'){
  assert.equal(r.reason,'rush-unavailable');assert.equal(s.gems,100);assert.equal(p.charges,0);assert.equal(p.cooldownUntil,now+180000);
  api.xf(s,now+180000,cfg);assert.equal(p.charges,expected);assert.equal(p.cooldownUntil,0);
 }else{
  assert(r.ok);assert.equal(s.gems,98);assert.equal(p.charges,expected);assert.equal(p.cooldownUntil,0);
  assert.equal(api.Em(s,{row:4,col:3},cfg,'gem',now).reason,'not-cooling');assert.equal(s.gems,98);
 }
}
const poor=api.checkpoint(now);poor.gems=1;const cooling=api.Ed(poor,'food',cfg,6);poor.board[4][3]=cooling;cooling.charges=0;cooling.cooldownUntil=now+180000;
assert.equal(api.Em(poor,{row:4,col:3},cfg,'gem',now).reason,'gems');assert.equal(poor.gems,1);assert.equal(cooling.charges,0);
assert.equal(api.Em(poor,{row:4,col:3},cfg,'gem',now+180000).reason,'not-cooling');assert.equal(poor.gems,1);
console.log('Live cooldown, save/load, mango 6–10 gem blocking, paid refresh and insufficient/stale currency protection OK');
// Actual preview frame: select a cooling item and check the available controls.
for(const id of ['food','plant']){
 let clock=now,next,down,up;
 const s=api.checkpoint(clock);s.gems=100;s.playedMs=1200001;s.level=14;s.storageLesson=4;s.levelRewardGuide=null;s.teaGuide=null;s.firstStoryReturn=false;s.firstOrderTutorial=null;s.smileLesson="off";s.shopGuide=null;
 const piece=api.Ed(s,id,cfg,6);s.board[4][3]=piece;piece.charges=0;piece.cooldownUntil=clock+180000;
 let saved=api.hh(s,cfg);
 api.run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>clock,audio:()=>null,size:()=>({w:430,h:900}),insets:{top:0,bottom:0},onKey(){},onHide(){},onShow(){},bindResize(){},onWheel(){},onPointer(d,m,u){down=d;up=u},raf(fn){next=fn}});
 const game=sandbox.__JIANGNAN__,tick=(ms=650)=>{clock+=ms;labels.length=0;next();};
 const tap=({x,y,w,h})=>{down(x+w/2,y+h/2,1);up(x+w/2,y+h/2,1);tick();};
 tick();const cell=game.cellCenter(4,3);tap({x:cell.x-1,y:cell.y-1,w:2,h:2});
 assert(labels.some(t=>t.startsWith('冷却中 ')),id+' countdown is displayed');
 if(id==='plant')assert.equal(game.frame.rushBtn.w,0,'mango never exposes gem rush');
 else{
  assert(game.frame.rushBtn.w>0,'ordinary generator offers paid rush');
  tap(game.frame.rushBtn);
  assert.equal(game.state.gems,98);assert(game.state.board[4][3].charges>0);
 }
}
console.log('Live dock shows cooldown text and only permitted gem refresh controls');



// Verified source data and currency transactions, with no unconfirmed slots enabled.
for(const [line,level,price] of [['food',15,11],['bev',14,10],['meat',7,5],['toy',11,9],['bed',12,10],['fish',10,8],['plant',7,5],['wand',7,5]]){
 const q=api.checkpoint(now);q.board[4][3]=api.B(q,line,level);const before=q.coins;
 assert.equal(api.productSalePrice(q.board[4][3]),price);
 assert(api.removeBoardProduct(q,{row:4,col:3}).ok);assert.equal(q.coins,before+price);
}
const q=api.checkpoint(now);q.level=14;q.xp=135;q.storageOpen=true;q.gems=100;
assert.equal(api._m(cfg,14),135);assert.equal(api._m(cfg,50),240);assert.equal(api._m(cfg,85),255);assert.equal(api._m(cfg,216),300);
assert.equal(cfg.economy.levelRewards.at(-1).level,300);
api.bm(q,cfg,()=>.5);assert.equal(q.level,15);assert.equal(q.xp,0);
assert.equal(q.levelModal.rewards.map(x=>x.id).join(','),'red,chest');
assert.equal(api.warehouseCapacity(q),5);
for(let i=0;i<6;i++)q.board[0][i]=api.B(q,'food',1);
for(let i=0;i<5;i++)assert(api.fm(q,cfg,{row:0,col:i}).ok);
assert.equal(api.fm(q,cfg,{row:0,col:5}).reason,'full');
assert.equal(api.warehouseNextPrice(q),50);assert(api.buyWarehouseSlot(q).ok);assert.equal(q.gems,50);
assert(api.fm(q,cfg,{row:0,col:5}).ok);
assert.equal(api.buyWarehouseSlot(q).reason,'gems');assert.equal(q.gems,50);
const loaded=api.gh(api.hh(q,cfg),cfg);assert(loaded);assert.equal(api.warehouseCapacity(loaded),6);assert.equal(loaded.pending.length,6);
assert(api.pm(loaded,cfg,{row:0,col:0},0).ok);
loaded.storageSlots=24;assert.equal(api.warehouseNextPrice(loaded),null);assert(!api.buyWarehouseSlot(loaded).ok);
assert.equal(api.bubbleChances.food[14],33);assert.equal(api.bubbleChances.bev[14],undefined);
console.log('Verified sale values, level 15–300, storage purchase, full/insufficient funds, save/load, and unverified-data guards OK');
