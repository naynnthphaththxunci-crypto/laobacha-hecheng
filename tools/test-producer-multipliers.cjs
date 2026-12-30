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
globalThis.check={st,hh,gh,Wf,activeSpawnMultiplier,normalizeSpawnMultiplier,boostedProductDrop,producerOutputs,producerOutputPreview,rollProducerOutput,zf,Af,jf,Uf,suppliedItems,suppliedProducers,Be,hh,gh,qp,Lp,mergeViewport,normalWaveRoles,normalOrderLevelAllowed,normalOrderMinimumLevel:modules["order-unlock-levels.js"].normalOrderMinimumLevel,normalOrderLevelChoices,Np,Tp,orderCoinValues:modules["order-coin-values.js"].orderCoinValues,orderCoinValue:modules["order-coin-values.js"].orderCoinValue,orderCoinsForItems,tryOrderCoins,Pp,Fp,Ip,Vp,Kp,B,levelThreeOrder,applyOrderSpec,hainanOrders,Wm,Gm,Km2:Km,storyCoinCost,storyCoinCosts:modules["story-coin-costs.js"].storyCoinCosts,Zm,et,storyDayLayout,ze,Ed,zf,xf,jf,Af,Of,Km,xm,Xm,Gm,_m,recordedSmileEligible,kp,checkpoint(now){
 const s=restoreStoryCheckpoint('s9',now,yd(now));
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.rewards=[];s.pending=[];s.orders=[];
 s.lesson='free';s.phase='play';s.producerLesson=null;s.levelModal=null;s.levelQueue=[];s.giftModal=null;
 return s;
}};
})();})();`,sandbox);
const api=sandbox.check,cfg=api.st(),now=Date.now();



function setup(level,energy,mult,id='food',motherLevel=5){
 const s=api.checkpoint(now);s.level=level;s.energy=energy;s.spawnMult=mult;
 s.rewardProducerTapUid=null;s.mintStep='off';s.orderSeq=154;s.deferredRecordedOrders=[];
 s.board[4][3]=api.Ed(s,id,cfg,motherLevel);return s;
}
const opts=(l,e)=>api.Uf(setup(l,e,1),cfg).join(',');
for(const [l,e,expected] of [[14,400,'1'],[15,100,'1,2'],[39,400,'1,2'],[40,400,'1,2,4'],[45,400,'1,2,4'],[46,299,'1,2,4'],[46,300,'1,2,4,8'],[46,400,'1,2,4,8']])assert.equal(opts(l,e),expected);
let s=setup(46,400,1);
for(const m of [2,4,8,1])assert.equal(api.Wf(s,cfg),m);
function tap(s,rng=0){
 const before=s.energy,known=new Set(s.board.flat().filter(Boolean).map(p=>p.uid));
 const result=api.zf(s,{row:4,col:3},cfg,()=>rng,now);assert(result.ok);
 const added=s.board.flat().find(p=>p&&!known.has(p.uid));assert(added);
 return {line:added.line,level:added.level,kind:added.kind,cost:before-s.energy};
}
for(const m of [1,2,4,8]){
 const state=setup(46,400,m);
 assert.deepEqual(tap(state),{line:'food',level:1+Math.log2(m),kind:'product',cost:m});
 const rare=setup(46,400,m);
 assert.deepEqual(tap(rare,.9),{line:'meat',level:1+Math.log2(m),kind:'product',cost:m});
}
s=setup(40,100,4);s.board[0][0]=api.B(s,'food',1);
assert.deepEqual(tap(s),{line:'food',level:1,kind:'product',cost:1});
assert.deepEqual(tap(s),{line:'food',level:3,kind:'product',cost:4});
s=setup(40,100,4);s.board[0][0]=api.B(s,'food',2);
assert.deepEqual(tap(s),{line:'food',level:2,kind:'product',cost:2});
s=setup(40,100,4);s.board[0][0]=api.B(s,'food',1);s.board[0][0].tag='bubble';
assert.equal(tap(s).cost,4);
s=setup(40,100,4);s.board[0][0]=api.B(s,'food',1);s.locks=[{row:0,col:0,veil:'full'}];assert.equal(tap(s).cost,4);
s=setup(40,100,4);s.rewards=[api.B(s,'food',1)];assert.equal(tap(s).cost,4);
s=setup(40,2,4);s.board[0][0]=api.B(s,'food',2);assert.equal(tap(s).cost,2);
s=setup(40,3,4);const old=s.board.flat().filter(Boolean).length;assert.equal(api.zf(s,{row:4,col:3},cfg,()=>0,now).reason,'energy');assert.equal(s.energy,3);assert.equal(s.board.flat().filter(Boolean).length,old);
s=setup(46,300,8);assert.equal(tap(s).cost,8);assert.equal(s.energy,292);assert.equal(s.spawnMult,4);assert.equal(api.activeSpawnMultiplier(s,cfg),4);
s=setup(46,400,8);let loaded=api.gh(api.hh(s,cfg),cfg);assert(loaded);assert.equal(loaded.spawnMult,8);
s=setup(46,299,8);loaded=api.gh(api.hh(s,cfg),cfg);assert(loaded);assert.equal(loaded.spawnMult,4);
s=setup(14,400,8);assert.equal(api.activeSpawnMultiplier(s,cfg),1);
for(const [id,level,cost,kind] of [['plant',6,0,'product'],['dog',5,0,'product'],['boat',5,1,'producer'],['net',5,1,'product']]){
 s=setup(46,400,8,id,level);const output=tap(s);assert.equal(output.level,1,id);assert.equal(output.cost,cost,id);assert.equal(output.kind,kind);
}
s=setup(46,400,8);s.rewardProducerTapUid=s.board[4][3].uid;assert.deepEqual(tap(s),{line:'meat',level:1,kind:'product',cost:1});
s=setup(46,400,8);s.producerLesson='food';assert.deepEqual(tap(s),{line:'food',level:1,kind:'product',cost:0});
console.log('Multiplier gates, cycling, weighted branch leveling, odd inventory compensation, blocked/bubbled/pending exclusions, exact energy, insufficient energy, 8x fallback, save/load, tutorial and special producer exceptions verified');
