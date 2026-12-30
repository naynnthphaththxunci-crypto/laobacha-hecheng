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
globalThis.check={st,producerOutputs,producerOutputPreview,draftSources,shopProductEligible,rollProducerOutput,zf,Af,jf,Uf,suppliedItems,suppliedProducers,Be,hh,gh,qp,Lp,mergeViewport,normalWaveRoles,normalOrderLevelAllowed,normalOrderMinimumLevel:modules["order-unlock-levels.js"].normalOrderMinimumLevel,normalOrderLevelChoices,Np,Tp,orderCoinValues:modules["order-coin-values.js"].orderCoinValues,orderCoinValue:modules["order-coin-values.js"].orderCoinValue,orderCoinsForItems,tryOrderCoins,Pp,Fp,Ip,Vp,Kp,B,levelThreeOrder,applyOrderSpec,hainanOrders,Wm,Gm,Km2:Km,storyCoinCost,storyCoinCosts:modules["story-coin-costs.js"].storyCoinCosts,Zm,et,storyDayLayout,ze,Ed,zf,xf,jf,Af,Of,Km,xm,Xm,Gm,_m,recordedSmileEligible,kp,checkpoint(now){
 const s=restoreStoryCheckpoint('s9',now,yd(now));
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.rewards=[];s.pending=[];s.orders=[];
 s.lesson='free';s.phase='play';s.producerLesson=null;s.levelModal=null;s.levelQueue=[];s.giftModal=null;
 return s;
}};
})();})();`,sandbox);
const api=sandbox.check,cfg=api.st(),now=Date.now();


const rows={
 food:{4:[100,0,0,0,0],5:[83,5,0,12,0],6:[81,5,2,12,0],7:[79,7,2,12,0],8:[76,10,2,12,0],9:[74,12,2,12,0],10:[74,10,5,12,0],11:[74,10,5,10,2]},
 bev:{4:[100,0,0,0,0],5:[88,0,0,12,0],6:[81,5,2,12,0],7:[79,7,2,12,0],8:[76,10,2,12,0],9:[74,12,2,12,0],10:[74,10,5,12,0],11:[74,10,5,10,2]},
 toy:{4:[100,0,0,0,0],5:[100,0,0,0,0],6:[92,0,0,8,0],7:[85,3,0,13,0],8:[81,2,2,14,0],9:[79,5,2,14,0],10:[76,7,2,14,0],11:[76,7,2,12,2]},
 bed:{5:[100,0,0],6:[95,5,0],7:[90,10,0],8:[90,8,2],9:[89,8,3]},
 plant:{6:[100,0,0],7:[90,10,0],8:[80,20,0],9:[75,25,0],10:[80,15,5]},
 boat:{5:[100,0,0,0],6:[90,10,0,0],7:[85,15,0,0],8:[85,10,5,0],9:[82,13,5,0],10:[80,15,5,0],11:[67,12,4,17]},
 net:{5:[95,5]},dog:{4:[100,0,0],5:[90,10,0],6:[80,15,5],7:[70,20,10]},
};
const sides={food:'meat',bev:'mint',toy:'wand'};
let tiers=0,branches=0;
for(const [id,levels] of Object.entries(rows)){
 const producer=cfg.producers.find(p=>p.id===id);assert(producer);
 for(const [levelText,weights] of Object.entries(levels)){
  const level=Number(levelText);tiers++;
  const outputs=api.producerOutputs(producer,level,cfg.economy);
  const expected=weights.flatMap((weight,index)=>!weight?[]:[{
   kind:id==='boat'&&index<3?'producer':'product',
   line:id==='boat'||id==='net'?'fish':sides[id]&&index>2?sides[id]:id,
   level:id==='boat'&&index===3?1:sides[id]&&index>2?index-2:index+1,weight
  }]);
  assert.equal(JSON.stringify(outputs.map(({kind,line,level,weight})=>({kind,line,level,weight}))),JSON.stringify(expected),id+level);
  const total=weights.reduce((a,b)=>a+b,0);
  let past=0;
  for(const entry of expected){
   branches++;
   // Each nonzero bucket is tested at both ends after normalization.
   for(const randomValue of [(past+.00001)/total,(past+entry.weight-.00001)/total]){
    const p=api.rollProducerOutput(outputs,()=>randomValue);
    assert.equal(p.line,entry.line);assert.equal(p.level,entry.level);assert.equal(p.kind,entry.kind);
    const state=api.checkpoint(now);state.energy=100;state.level=25;state.spawnMult=1;state.rewardProducerTapUid=null;state.mintStep='off';state.orderSeq=154;
    state.board[4][3]=api.Ed(state,id,cfg,level);
    assert(api.zf(state,{row:4,col:3},cfg,()=>randomValue,now).ok,id+level);
    const generated=state.board.flat().filter(p=>p&&p.uid!==state.board[4][3]?.uid);
    assert.equal(generated.length,1,id+level);
    const actual=generated[0];
    assert.equal(actual.kind,entry.kind,id+level);assert.equal(actual.line,entry.line,id+level);assert.equal(actual.level,entry.level,id+level);
    assert(entry.kind==='producer'?api.suppliedProducers.net[entry.level]:api.suppliedItems[entry.line]?.[entry.level],id+level+' missing artwork');
    assert.equal(state.energy,producer.kind==='plant'?100:99,id+level);
   }
   past+=entry.weight;
  }
 }
}
assert.equal(tiers,46);
for(const [id,level] of [['food',3],['bev',3],['toy',3],['bed',4],['plant',5],['boat',4],['net',4],['dog',3]]){
 assert.equal(api.producerOutputs(cfg.producers.find(p=>p.id===id),level,cfg.economy).length,0,id+' gate');
}
const mango=cfg.producers.find(p=>p.id==='plant');
assert.equal(mango.produceFrom,6);
const preview=api.producerOutputPreview(mango,5,cfg.economy,10);
assert.equal(preview.now.length,0);
assert.equal(preview.later.length,1);assert.equal(preview.later[0].line,'plant');assert.equal(preview.later[0].badge,'new');
const test=api.checkpoint(now);test.board[4][3]=api.Ed(test,'plant',cfg,5);
assert.equal(api.draftSources(cfg,test.board,test.locks,now).plant,undefined);
test.seen.plant=[1];
const mangoOffer={id:'product',line:'plant',pieceLevel:1};
assert.equal(api.shopProductEligible(test,cfg,mangoOffer),false);

test.board[4][3]=api.Ed(test,'plant',cfg,6);
assert.equal(api.draftSources(cfg,test.board,test.locks,now).plant.producerLevel,6);
assert.equal(api.shopProductEligible(test,cfg,mangoOffer),true);
assert.equal(api.Uf({phase:'play',lesson:'free',level:14,energy:400},cfg).join(','),'1');
console.log(tiers+' reachable producer tiers, '+branches+' nonzero drop branches, both probability boundaries, actual tap/energy, artwork and minimum levels verified; baseline 1x and early level gate verified.');
