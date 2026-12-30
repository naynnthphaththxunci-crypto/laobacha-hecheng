import { producerCycle } from './economy-verified.js';
// Candidate selection shared by the approved normal-order wave and offline simulation.
import { orderCoinValues, orderCoinsForItems } from './order-coin-values.js';
import { normalOrderLevelAllowed } from './order-unlock-levels.js';
import { producerOutputs } from './producer-output.js';

export const draftOrderPolicy=Object.freeze({
  slots:Object.freeze(['flow','flow','regular','regular','challenge','wait']),
  flowMaxEnergy:18, regularMaxEnergy:50, challengeMaxEnergy:120,
  // Optional seats have independent cooldowns; flow seats never wait for them.
  cooldownMs:Object.freeze({flow:0,regular:30_000,challenge:120_000,wait:180_000}),
  singleWeight:.57, // 87/153 observed; rest mostly 2 items, one 3-item sample omitted in draft.
});
const directMain=new Set(['food','bev','toy','bed']);
const units=level=>2**(level-1);
const key=(line,level)=>`${line}:${level}`;

// Estimate merge-equivalent units from actual currently productive mothers. This is not
// an exact stochastic completion time and does not assume a future consumable refill.
export function draftSources(cfg,board,locks=[],now=Date.now()){
  const locked=new Set(locks.map(l=>`${l.row}:${l.col}`)),sources={};
  board.forEach((row,r)=>row.forEach((piece,c)=>{
    if(piece?.kind!=='producer'||locked.has(`${r}:${c}`)||piece.tag==='bubble')return;
    const parent=cfg.producers.find(p=>p.id===piece.producerId);
    if(!parent)return;
    const outputs=producerOutputs(parent,piece.level,cfg.economy);
    const total=outputs.reduce((v,o)=>v+o.weight,0);
    if(!total)return;
    // Boat produces reefs, which in turn produce shells. Do not treat it as direct output.
    if(parent.kind==='netSource'&&outputs.some(o=>o.kind==='producer'&&o.producerId==='net')){
      const rate=outputs.reduce((sum,o)=>sum+o.weight*units(o.level),0)/total;
      const previous=sources.fish;
      if(!previous||rate>previous.rate)sources.fish={line:'fish',type:'consumable',rate,ready:!producerCycle(parent.id,piece.level)||!(piece.cooldownUntil>now),producerId:parent.id,producerLevel:piece.level,renewable:true};
    }
    for(const line of new Set(outputs.filter(o=>o.kind==='product').map(o=>o.line))){
      const rate=outputs.filter(o=>o.kind==='product'&&o.line===line).reduce((v,o)=>v+o.weight*units(o.level),0)/total;
      if(rate<=0||parent.kind==='consumable'||parent.kind==='netSource')continue;
      const direct=parent.kind==='normal',ready=(direct&&!producerCycle(parent.id,piece.level))||((piece.cooldownUntil??0)<=now&&(direct||(piece.charges??0)>0));
      const type=direct?(directMain.has(line)?'main':'secondary'):parent.kind==='plant'?'time':'consumable';
      const value={line,type,rate,ready,producerId:parent.id,producerLevel:piece.level};
      // A ready renewable main/secondary producer outranks a delayed/finite source.
      const previous=sources[line];
      if(!previous||Number(value.ready)>Number(previous.ready)||value.ready===previous.ready&&rate>previous.rate)sources[line]=value;
    }
  }));
  // Finite gifts alone are not a reliable basis for new orders.
  return sources;
}
export function draftInventory(board,locks=[]){
  const locked=new Set(locks.map(l=>`${l.row}:${l.col}`)),counts={};
  board.forEach((row,r)=>row.forEach((p,c)=>{
    if(p?.kind==='product'&&p.tag!=='bubble'&&!locked.has(`${r}:${c}`))counts[key(p.line,p.level)]=(counts[key(p.line,p.level)]??0)+1;
  }));return counts;
}
function consumeStock(stock,slot){
  let need=units(slot.level);
  for(let level=slot.level;level>=1;level--){
    const k=key(slot.line,level),count=Math.min(stock[k]??0,Math.floor(need/units(level)));
    need-=count*units(level);stock[k]=(stock[k]??0)-count;
  }
  return need;
}
export function draftUnreservedStock(inventory,active){
  const stock={...inventory};
  // Reserve currently offered exact and lower merge pieces. Never assume a higher piece
  // can be split, and never count one inventory piece for multiple offers.
  const slots=active.flatMap(o=>o.slots).sort((a,b)=>b.level-a.level);
  for(const slot of slots)consumeStock(stock,slot);
  return stock;
}
export function draftEstimate(slots,sources,stock={}){
  const remaining={...stock};let nominalEnergy=0,missingEnergy=0,wait=false;
  for(const slot of slots.slice().sort((a,b)=>b.level-a.level)){
    const source=sources[slot.line];if(!source)return null;
    const missing=consumeStock(remaining,slot);
    if(source.type==='time'||source.type==='consumable'){wait=true;continue;}
    nominalEnergy+=units(slot.level)/source.rate;missingEnergy+=missing/source.rate;
  }
  return {nominalEnergy,missingEnergy,wait};
}
function weightPick(rows,rng){
  let pick=rng()*rows.reduce((sum,r)=>sum+r.weight,0);
  for(const row of rows){pick-=row.weight;if(pick<0)return row;}
  return rows.at(-1)??null;
}
const signature=slots=>slots.map(s=>key(s.line,s.level)).sort().join('+');
export function draftChooseOrder({playerLevel,sources,inventory={},active=[],slotType='flow',rng=Math.random,policy=draftOrderPolicy}){
  const stock=draftUnreservedStock(inventory,active),items=[];
  const existing=new Set(active.map(o=>signature(o.slots)));
  for(const [line,prices] of Object.entries(orderCoinValues)){
    const source=sources[line];if(!source)continue;
    if(slotType==='flow'&&(source.type!=='main'||!source.ready))continue;
    if(slotType==='wait'&&(source.type!=='time'&&source.type!=='consumable'))continue;
    if(slotType!=='wait'&&(source.type==='time'||source.type==='consumable'))continue;
    for(let level=2;level<prices.length;level++)if(normalOrderLevelAllowed(line,level,playerLevel))items.push({line,level});
  }
  const candidates=items.map(i=>[i]);
  if(slotType!=='wait')for(let i=0;i<items.length;i++)for(let j=i;j<items.length;j++)candidates.push([items[i],items[j]]);
  const cap=slotType==='flow'?policy.flowMaxEnergy:slotType==='regular'?policy.regularMaxEnergy:policy.challengeMaxEnergy;
  const floor=slotType==='regular'?policy.flowMaxEnergy:slotType==='challenge'?policy.regularMaxEnergy:0;
  let rows=candidates.flatMap(slots=>{
    const cost=draftEstimate(slots,sources,stock);if(!cost)return [];
    if(slotType==='wait'){
      // One waiting item, constrained by player level; never a pair of wait-dependent demands.
      // No invented energy conversion for a timer or consumable mother.
      if(!cost.wait||slots[0].level>Math.min(6,3+Math.floor(playerLevel/10)))return [];
    }else if(cost.wait||cost.nominalEnergy>cap||cost.nominalEnergy<=floor)return [];
    const duplicates=active.filter(o=>o.slots.some(s=>slots.some(i=>i.line===s.line))).length;
    const readyBonus=cost.nominalEnergy>0?1+.5*(1-cost.missingEnergy/cost.nominalEnergy):1;
    const weight=readyBonus/(1+.5*duplicates)*(slots.length===1?policy.singleWeight:1-policy.singleWeight);
    return [{slots,cost,weight}];
  });
  // Fall back to simpler renewable orders, never convert an optional waiting slot into a required gate.
  if(!rows.length&&slotType==='challenge')return draftChooseOrder({playerLevel,sources,inventory,active,slotType:'regular',rng,policy});
  if(!rows.length&&slotType==='regular')return draftChooseOrder({playerLevel,sources,inventory,active,slotType:'flow',rng,policy});
  if(!rows.length)return null;
  const unique=rows.filter(r=>!existing.has(signature(r.slots)));if(unique.length)rows=unique;
  // Pick number of items first to prevent combinatorial 2-item candidates swamping the observed ratio.
  const singles=rows.filter(r=>r.slots.length===1),doubles=rows.filter(r=>r.slots.length===2);
  const picked=weightPick(singles.length&&doubles.length?(rng()<policy.singleWeight?singles:doubles):singles.length?singles:doubles,rng);
  return {type:slotType,slots:picked.slots,coins:orderCoinsForItems(picked.slots),...picked.cost};
}
// Independent seat timers; never consult total smiles or an unfinished challenge to block flow.
export function draftFillSeats({playerLevel,sources,inventory,seatState,now,rng=Math.random,policy=draftOrderPolicy}){
  const filled=seatState.map(seat=>({...seat}));
  for(const seat of filled){
    if(seat.order||seat.readyAt>now)continue;
    seat.order=draftChooseOrder({playerLevel,sources,inventory,active:filled.filter(s=>s.order).map(s=>s.order),slotType:seat.type,rng,policy});
  }
  return filled;
}
export function draftReleaseSeat(seat,now,policy=draftOrderPolicy){return {...seat,order:null,readyAt:now+policy.cooldownMs[seat.type]};}
