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
globalThis.check={st,checkpoint(now){const s=restoreStoryCheckpoint('s9',now,yd(now));return s;},Ed};
})();})();`,sandbox);
(async()=>{
 const {draftSources,draftInventory,draftChooseOrder,draftFillSeats,draftReleaseSeat,draftOrderPolicy,draftUnreservedStock}=await import('../order-engine-draft.js');
 const {producerOutputs,rollProducerOutput}=await import('../producer-output.js');
 const {normalOrderLevelAllowed}=await import('../order-unlock-levels.js');
 const {orderCoinsForItems}=await import('../order-coin-values.js');
 const cfg=sandbox.check.st(),now=Date.now();
 const empty=()=>Array.from({length:9},()=>Array(7).fill(null));
 function scenario(level,parents){
  const board=empty(),state=sandbox.check.checkpoint(now);state.level=level;
  for(let i=0;i<parents.length;i++){const [id,tier]=parents[i];board[0][i]=sandbox.check.Ed(state,id,cfg,tier);}
  return {board,sources:draftSources(cfg,board,[],now)};
 }
 let seed=251;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const scenarios=[{level:4,parents:[['food',5],['bev',4]]},{level:12,parents:[['food',6],['bev',5],['toy',5],['plant',6],['bed',5]]},{level:25,parents:[['food',8],['bev',7],['toy',7],['plant',7],['bed',7],['net',1]]}];
 for(const {level,parents} of scenarios){
  const {board,sources}=scenario(level,parents);
  console.log('level',level,'sources',Object.values(sources).map(x=>x.line+':'+x.type+'@'+x.rate.toFixed(2)).join(' '));
  for(let i=0;i<100;i++)for(const type of draftOrderPolicy.slots){
   const order=draftChooseOrder({playerLevel:level,sources,slotType:type,rng});
   if(type==='flow'){assert(order);assert(order.nominalEnergy<=18);assert(order.slots.every(x=>sources[x.line].type==='main'));}
   if(order){assert(order.slots.every(x=>normalOrderLevelAllowed(x.line,x.level,level)));assert.equal(order.coins,orderCoinsForItems(order.slots));}
  }
  let seats=draftOrderPolicy.slots.map(type=>({type,readyAt:0,order:null}));
  seats=draftFillSeats({playerLevel:level,sources,inventory:{},seatState:seats,now,rng});
  const stuck=seats.filter(s=>s.type==='wait'||s.type==='challenge').map(s=>JSON.stringify(s.order));
  // Fulfill only the flow seats with actual weighted producer rolls. Bypass board-space for this
  // isolated capacity stress test: counts are merged greedily at delivery; no rewards/boosters.
  const inv={};let energy=1000,coins=0,orders=0,t=now;
  const need=(slot)=>2**(slot.level-1);
  const countUnits=(slot)=>Array.from({length:slot.level},(_,j)=>(inv[slot.line+':'+(j+1)]??0)*2**j).reduce((a,b)=>a+b,0);
  function spend(slot){let remaining=need(slot);for(let l=slot.level;l>=1;l--){const k=slot.line+':'+l,n=Math.min(inv[k]??0,Math.floor(remaining/2**(l-1)));inv[k]=(inv[k]??0)-n;remaining-=n*2**(l-1);}assert.equal(remaining,0);}
  while(energy>0){
   const seat=seats[0],order=seat.order;assert(order,'flow seat must never block');
   const temp={...inv};let missing=null;
   // Simultaneous requirements consume distinct units; reserve high-level demands first.
   for(const slot of order.slots.slice().sort((a,b)=>b.level-a.level)){
    let remain=need(slot);for(let l=slot.level;l>=1;l--){const k=slot.line+':'+l,n=Math.min(temp[k]??0,Math.floor(remain/2**(l-1)));temp[k]=(temp[k]??0)-n;remain-=n*2**(l-1);}if(remain){missing=slot;break;}
   }
   if(missing){const src=sources[missing.line],producer=cfg.producers.find(p=>p.id===src.producerId),drop=rollProducerOutput(producerOutputs(producer,src.producerLevel,cfg.economy),rng);assert.equal(drop.kind,'product');const k=drop.line+':'+drop.level;inv[k]=(inv[k]??0)+1;energy--;t+=300;continue;}
   for(const slot of order.slots.slice().sort((a,b)=>b.level-a.level))spend(slot);
   coins+=order.coins;orders++;seats[0]=draftReleaseSeat(seat,t);seats=draftFillSeats({playerLevel:level,sources,inventory:inv,seatState:seats,now:t,rng});
   assert(seats[0].order);assert.deepEqual(seats.filter(s=>s.type==='wait'||s.type==='challenge').map(s=>JSON.stringify(s.order)),stuck);
  }
  console.log(`level ${level}: 1000 energy / ${orders} flow deliveries / ${coins} coins; optional hard slots never block flow`);assert(orders>0);
 }
 // The same piece may not be reserved twice, and higher pieces cannot be split.
 const stock=draftUnreservedStock({'food:3':1,'food:5':1},[{slots:[{line:'food',level:3}]}]);assert.equal(stock['food:3'],0);assert.equal(stock['food:5'],1);
 const none=draftChooseOrder({playerLevel:4,sources:{plant:{line:'plant',type:'time',rate:1,ready:false}},slotType:'flow',rng});assert.equal(none,null);
 console.log('Draft independent seat flow, source and level limits, stock reservation, confirmed price scheme passed. Not wired into game.');
})().catch(e=>{console.error(e);process.exitCode=1});
