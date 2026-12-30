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
globalThis.check={st,Be,normalOrderLevelAllowed,normalOrderMinimumLevel:modules["order-unlock-levels.js"].normalOrderMinimumLevel,normalOrderLevelChoices,Np,Tp,orderCoinValues:modules["order-coin-values.js"].orderCoinValues,orderCoinValue:modules["order-coin-values.js"].orderCoinValue,orderCoinsForItems,tryOrderCoins,Pp,Fp,Ip,Vp,Kp,B,levelThreeOrder,applyOrderSpec,hainanOrders,Wm,Gm,Km2:Km,storyCoinCost,storyCoinCosts:modules["story-coin-costs.js"].storyCoinCosts,Zm,et,storyDayLayout,ze,Ed,zf,xf,jf,Af,Of,Km,xm,Xm,Gm,_m,recordedSmileEligible,kp,checkpoint(now){
 const s=restoreStoryCheckpoint('s9',now,yd(now));
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.rewards=[];s.pending=[];s.orders=[];
 s.lesson='free';s.phase='play';s.producerLesson=null;s.levelModal=null;s.levelQueue=[];s.giftModal=null;
 return s;
}};
})();})();`,sandbox);
const api=sandbox.check,cfg=api.st(),now=Date.now();
const values=api.orderCoinValues;
assert.equal(Object.values(values).flat().filter(Number.isInteger).length,74);
const expected={food:[2,4,8,12,20,32,50,78,118,178,270,406,612],bev:[2,4,8,14,24,36,56,88,132,202,304,458],meat:[8,14,24,38,58],mint:[8,14,24,41,62],fish:[8,14,24,36,56,88,132,202],plant:[8,14,24,36,54],toy:[8,14,24,36,56,88,132,202,318],bed:[8,14,24,36,56,88,132,202,304,458],wand:[12,22,34,54,86]};
for(const [line,prices] of Object.entries(expected))for(let i=0;i<prices.length;i++)assert.equal(api.orderCoinValue(line,i+3),prices[i]);
assert.equal(api.orderCoinValue('fish',2),4);assert.equal(api.orderCoinValue('plant',2),4);
for(const [line,level] of [['bev',15],['food',1],['dog',10],['food',16],['constructor',3]])assert.equal(api.orderCoinValue(line,level),null);
assert.throws(()=>api.orderCoinsForItems([{line:'bev',level:15}]),/Missing confirmed/);
assert.throws(()=>api.orderCoinsForItems([]),/Missing confirmed/);
assert.equal(api.hainanOrders.length,153);
const corrections=[];
for(const spec of api.hainanOrders){
 const amount=api.orderCoinsForItems(spec.items);assert.equal(spec.coins,amount);assert.equal(spec.priceCheck,amount);
 if(spec.recordedCoins!==amount)corrections.push([spec.no,spec.recordedCoins,amount]);
 const s=api.checkpoint(now);s.phase='test';s.level=14;s.xp=0;s.coins=100;s.orderSeq=154;
 api.kp(s,cfg,spec);const order=s.orders.at(-1),smile=order.paySmile;
 assert.equal(order.payCoins,amount);assert.equal(api.Vp(order,cfg).coins,amount);assert.equal(order.slots.length,spec.items.length);
 // The same display/settlement lookup corrects active legacy quotes, without changing prior balances.
 order.payCoins=spec.recordedCoins;assert.equal(api.Vp(order,cfg).coins,amount);
 for(let j=0;j<order.slots.length;j++){const item=order.slots[j];s.board[4][j]=api.B(s,item.line,item.level);}
 const result=api.Kp(s,order.id,cfg,()=>.5,now);assert(result.ok,'order '+spec.no);
 assert.equal(s.coins,100+amount,'delivery '+spec.no);assert.equal(s.smiles,smile,'smile '+spec.no);
 assert(s.board[4].slice(0,order.slots.length).every(x=>x===null));
 assert(!api.Kp(s,order.id,cfg,()=>.5,now).ok,'repeat order '+spec.no);
}
assert.deepEqual(corrections,[[11,8,4],[49,38,64],[58,38,28],[98,22,12],[110,28,12]]);
const fill={id:api.levelThreeOrder.id};api.applyOrderSpec(fill,api.levelThreeOrder);assert.equal(fill.payCoins,24);assert.equal(api.Vp(fill,cfg).coins,24);
const st=api.checkpoint(now);st.level=14;st.smiles=0;
const mix=[{line:'food',level:7},{line:'bev',level:6},{line:'meat',level:4}];
const auto=api.Pp(st,cfg,mix);assert.equal(auto.payCoins,48);assert.equal(api.Vp({...auto,payCoins:999},cfg).coins,48);
assert.equal(api.Pp(st,cfg,[{line:'mint',level:7},{line:'mint',level:7}]).payCoins,124);
assert.throws(()=>api.Pp(st,cfg,[{line:'bev',level:15}]),/Missing confirmed/);
assert.equal(api.Vp({id:'special',chest:true,payCoins:99,slots:mix},cfg).coins,99);
assert.equal(api.Vp({id:'l991',payCoins:77,slots:[{line:'bev',level:15}]},cfg).coins,77); // legacy quote only, no new unpriced order.
console.log('74 unit values, all 153 actual deliveries and five corrected legacy prices, extra order, auto-order sums, missing-price guard and special order rewards verified.');

// All 74 confirmed ordinary prices have a minimum-level entry. Exact boundary checks.
const minExpected={food:[1,1,1,1,1,1,1,1,1,1,1,1,1],bev:[3,3,3,3,3,3,3,3,3,3,3,3],meat:[2,2,5,10,16],mint:[4,4,6,10,16],fish:[6,6,7,10,15,15,15,15],plant:[9,9,15,31,41],toy:[9,9,9,9,9,9,9,9,9],bed:[10,10,10,10,10,10,10,10,10,10],wand:[9,15,21,31,41]};
for(const [line,levels] of Object.entries(minExpected))for(let i=0;i<levels.length;i++){
 const piece=i+3,level=levels[i];assert.equal(api.normalOrderMinimumLevel(line,piece),level);assert(!api.normalOrderLevelAllowed(line,piece,level-1));assert(api.normalOrderLevelAllowed(line,piece,level));
}
assert.equal(api.normalOrderMinimumLevel('plant',2),9);assert.equal(api.normalOrderMinimumLevel('fish',2),6);
assert.equal(api.normalOrderMinimumLevel('bev',15),null);
const enabled=api.checkpoint(now);for(const line of Object.keys(values)){
 const parent=api.Tp(cfg,line);enabled.pending.push({kind:'producer',producerId:parent.id,level:11});
}
let seed=181;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
for(let level=1;level<=45;level++){
 enabled.level=level;enabled.orderedLines=[];enabled.smiles=0;enabled.orders=[];
 for(let i=0;i<50;i++){
  const order=api.Fp(enabled,cfg,rng);assert(order);for(const slot of order.slots)assert(api.normalOrderLevelAllowed(slot.line,slot.level,level));
  assert.equal(order.payCoins,api.orderCoinsForItems(order.slots));
 }
 enabled.smiles=cfg.economy.smileGoal-1;
 for(let i=0;i<50;i++){
  const order=api.Fp(enabled,cfg,rng);assert(order);for(const slot of order.slots)assert(api.normalOrderLevelAllowed(slot.line,slot.level,level));
 }
}
console.log('74 minimum normal order player levels, 4500 generated orders and smile-blocker boundary checks passed; fixed records preserved.');
