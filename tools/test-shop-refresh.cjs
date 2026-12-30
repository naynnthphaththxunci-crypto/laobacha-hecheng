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
globalThis.check={removeBoardProduct,st,Ed,B,Tp,hotShopOffers,shopGemValues:modules['shop-gem-values.js'].shopGemValues,eligibleShopOffers,currentHotOffers,refreshHotShop,buyShopOffer,shopStock,shopOffers,shopLayout,shopControl,hh,gh,checkpoint(now){
 const s=restoreStoryCheckpoint('s9',now,yd(now));
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.rewards=[];s.pending=[];s.orders=[];s.seen={};s.gems=10000;delete s.shopHotStock;return s;
}};
})();})();`,sandbox);
const api=sandbox.check,cfg=api.st(),now=Date.now(),s=api.checkpoint(now);
const prices=api.shopGemValues;
assert.equal(Object.values(cfg.economy.producerGemValues).flat().filter(Number.isInteger).length,12);
assert.equal(cfg.economy.producerGemValues.food[1],40);
assert.equal(cfg.economy.producerGemValues.net[5],50);
assert.equal(cfg.economy.producerGemValues.food[2],undefined);
assert.equal(api.hotShopOffers.length,85);
for(const offer of api.hotShopOffers){assert.equal(offer.id,'product');assert.equal(offer.price,prices[offer.line][offer.pieceLevel]);}
assert.equal(prices.fish[5],82);assert.equal(prices.bed[6],39);
assert.equal(api.eligibleShopOffers(s,cfg).length,0);
const put=(row,col,id,level)=>s.board[row][col]=api.Ed(s,id,cfg,level);
const discover=(line,max)=>s.seen[line]=Array.from({length:max},(_,i)=>i+1);
for(const [line,values] of Object.entries(prices))discover(line,values.length-1);
assert.equal(api.eligibleShopOffers(s,cfg).length,0,'previously discovered but no generator');
put(0,0,'toy',5);
assert(api.eligibleShopOffers(s,cfg).some(x=>x.line==='toy'));
assert(!api.eligibleShopOffers(s,cfg).some(x=>x.line==='wand'),'side output begins at actual level 6');
put(0,0,'toy',6);assert(api.eligibleShopOffers(s,cfg).some(x=>x.line==='wand'));
put(0,0,'basket',1);assert.equal(api.eligibleShopOffers(s,cfg).length,0,'finite gift is not a normal mother');
s.board[0][0]=null;

const food=api.Tp(cfg,'food'),meat=api.Tp(cfg,'meat');
put(0,0,food.id,food.from);
const originalMother=s.board[0][0],beforeMotherSale=s.coins;
assert.equal(api.removeBoardProduct(s,{row:0,col:0}).ok,false);assert.equal(s.board[0][0],originalMother);assert.equal(s.coins,beforeMotherSale);
assert(api.eligibleShopOffers(s,cfg).every(x=>x.line==='food'));
put(0,0,meat.id,meat.from);
assert(api.eligibleShopOffers(s,cfg).some(x=>x.line==='meat'));
s.seen.food=[3];s.seen.meat=[];
assert.equal(api.eligibleShopOffers(s,cfg).length,1,'unseen upper tier excluded');
for(const [line,values] of Object.entries(prices))discover(line,values.length-1);
let c=0;for(const line of Object.keys(prices)){const parent=api.Tp(cfg,line);assert(parent,line);put(1+Math.floor(c/7),c%7,parent.id,parent.from);c++;}
assert.equal(api.eligibleShopOffers(s,cfg).length,85);
let seed=13;const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
s.shopHotStock={day:new Date(now+(-new Date(now).getTimezoneOffset()*60000)).toISOString().slice(0,10),sold:{'hot-conch':2}};
const first=api.currentHotOffers(s,cfg,now,rng),keys=first.map(o=>o.key);assert.equal(s.shopHotStock.sold['hot-fish-5'],2);assert.equal(first.length,9);assert.equal(new Set(keys).size,9);
assert.deepEqual(api.currentHotOffers(s,cfg,now,rng).map(o=>o.key),keys);
const offer=first.find(o=>o.key!=='hot-fish-5'),balance=s.gems;
assert.equal(api.buyShopOffer(s,cfg,rng,offer,now).ok,true);assert.equal(s.gems,balance-offer.price);assert.equal(api.shopStock(s,offer,now),4);assert.equal(s.rewards.at(-1).kind,'product');assert.equal(s.rewards.at(-1).line,offer.line);assert.equal(s.rewards.at(-1).level,offer.pieceLevel);
const unlisted=api.hotShopOffers.find(o=>!keys.includes(o.key));assert.equal(api.buyShopOffer(s,cfg,rng,unlisted,now).ok,false);
const saved=JSON.parse(JSON.stringify(s));assert.deepEqual(api.currentHotOffers(saved,cfg,now,rng).map(o=>o.key),keys);assert.equal(api.shopStock(saved,offer,now),4);
const old=s.gems;assert(api.refreshHotShop(s,cfg,now,rng));assert.equal(s.gems,old-45);const next=api.currentHotOffers(s,cfg,now,rng);assert(!next.every(o=>keys.includes(o.key)));assert(next.every(o=>api.shopStock(s,o,now)===5));
s.gems=44;assert(!api.refreshHotShop(s,cfg,now,rng));assert.equal(s.gems,44);
const ui={tab:'market',scroll:0};const layout=api.shopLayout({w:430,h:900},ui,api.shopOffers,next);assert.equal(layout.offers.filter(x=>x.offer.id==='product').length,9);
const tomorrow=now+86400000;assert(api.currentHotOffers(s,cfg,tomorrow,rng).every(o=>api.shopStock(s,o,tomorrow)===5));
s.board=Array.from({length:9},()=>Array(7).fill(null));assert.equal(api.currentHotOffers(s,cfg,tomorrow,rng).length,0);assert(!api.refreshHotShop(s,cfg,tomorrow,rng));
console.log('85 prices, discovered and active generator gates (including side line), persistent random stock, purchase, 45-gem refresh, insufficient funds and daily reset verified.');
