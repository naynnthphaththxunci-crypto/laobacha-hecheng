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
globalThis.check={cfg:st(),start:Cf,price:Fd,buy:zm,serialize:hh,hydrate:gh,run:Mb,
  checkpoint(now){const s=restoreStoryCheckpoint('s9',now,yd(now));s.gems=500;s.energy=50;s.freeRefillUsed=true;s.energyGemPricing=2;return hh(s,st())},
  depletedCheckpoint(now,energy){
    const s=restoreStoryCheckpoint('s9',now,yd(now));s.gems=100;s.gemBuys=0;s.energy=energy;s.energyTs=now;s.freeRefillUsed=false;s.energyGemPricing=2;
    s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.pending=[];s.rewards=[];
    s.board[4][3]=Ed(s,'food',st(),5);
    return hh(s,st());
  },
  ui:modules['energy-purchase.js']};
})();})();`,sandbox);
const {cfg,start,price,buy,serialize,hydrate,run,checkpoint,depletedCheckpoint,ui}=sandbox.check;
let now=Date.now();
const state=start(now,cfg);state.gems=500;state.energy=51;
for(const amount of [10,20,40,80,80,80]){
 assert.equal(price(cfg,state.gemBuys),amount);
 const before=[state.gems,state.energy,state.gemBuys];
 assert(buy(state,cfg,now).ok);
 assert.deepEqual([state.gems,state.energy,state.gemBuys],[before[0]-amount,before[1]+100,before[2]+1]);
}
state.gems=79;
const before=[state.gems,state.energy,state.gemBuys];
assert(!buy(state,cfg,now).ok);
assert.deepEqual([state.gems,state.energy,state.gemBuys],before);
const old=start(now,cfg);delete old.energyGemPricing;old.gemBuys=1;
const migrated=hydrate(serialize(old,cfg),cfg);
assert.equal(price(cfg,migrated.gemBuys),10);
assert.equal(hydrate(serialize(migrated,cfg),cfg).gemBuys,0);
assert.equal(ui.energyPurchaseFrame(0),0);
assert.equal(ui.energyPurchaseFrame(1000),24);
assert.equal(ui.energyPurchaseFrame(65*1000/24+1),0);
for(const image of ui.energyPurchaseImages())image.src=image.__bootSrc;
for(const [w,h] of [[320,568],[430,900],[768,1024]]){
 const a=ui.energyPurchaseLayout(w,h,0),b=ui.energyPurchaseLayout(w,h,125),c=ui.energyPurchaseLayout(w,h,300);
 assert(a.card.w<c.card.w&&b.card.w>c.card.w&&c.ready);
 for(const box of [c.close,c.buy])assert(box.x>=0&&box.y>=0&&box.x+box.w<=w&&box.y+box.h<=h);
}
let next,down,up,hide,saved=checkpoint(now);
run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>now,audio:()=>null,
 size:()=>({w:430,h:900}),insets:{top:0,bottom:0},onKey(){},onHide(fn){hide=fn},onShow(){},bindResize(){},onWheel(){},
 onPointer(d,m,u){down=d;up=u},raf(fn){next=fn}});
const g=sandbox.__JIANGNAN__;
const tick=(ms=650)=>{now+=ms;next()};
const tap=box=>{assert(box?.w>0);const x=box.x+box.w/2,y=box.y+box.h/2;down(x,y,1);up(x,y,1);tick()};
tick();
assert.equal(g.view,'board');
for(const amount of [10,20,40,80,80]){
 tap(g.frame.energyPlus);
 assert(g.frame.energyPurchase?.ready,'purchase opened from energy plus');
 seen.length=0;tick(700);assert(seen.includes('panel.webp'));assert(seen.some(x=>/^idle-\d+\.webp$/.test(x)));
 const [gems,energy]=[g.state.gems,g.state.energy];
 tap(g.frame.modalPrimary);
 assert.equal(g.state.gems,gems-amount);
 assert.equal(g.state.energy,energy+100);
 assert(!g.frame.showModal);
}
tap(g.frame.energyPlus);
tap(g.frame.modalClose);
assert(!g.frame.showModal);
g.state.gems=0;
tap(g.frame.energyPlus);
const energy=g.state.energy,count=g.state.gemBuys;
tap(g.frame.modalPrimary);
assert(g.frame.showModal);
assert.equal(g.state.energy,energy);assert.equal(g.state.gemBuys,count);
tap(g.frame.modalClose);
assert(!g.frame.showModal);
console.log('Energy purchase: prices, migration, modal controls, 65-frame loop, rebound, balance protection and 3 screen sizes OK');

// Actual first exhaustion: a successful last-energy production triggers the
// guide, nothing else works until the energy HUD is tapped, and the modal
// is the existing paid, animated +100 purchase (no legacy free panel).
for(const [w,h,initialEnergy] of [[320,568,1],[430,900,0],[768,1024,1]]){
 let now=Date.now(),next,down,up,saved=depletedCheckpoint(now,initialEnergy);
 const launch=()=>run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>now,audio:()=>null,
 size:()=>({w,h}),insets:{top:0,bottom:0},onKey(){},onHide(){},onShow(){},bindResize(){},onWheel(){},
 onPointer(d,m,u){down=d;up=u},raf(fn){next=fn}});
 launch();let g=sandbox.__JIANGNAN__;
 const tick=(ms=650)=>{now+=ms;seen.length=0;next()};
 const tap=box=>{const x=box.x+box.w/2,y=box.y+box.h/2;down(x,y,1);up(x,y,1);tick()};
 const tapProducer=()=>{const {x,y}=g.cellCenter(4,3);tap({x:x-1,y:y-1,w:2,h:2})};
 tick();tapProducer();tapProducer();tick();
 assert.equal(g.state.energy,0);
 assert(g.frame.energyEmptyGuide,'first exhaustion must be guided');
 assert(!g.frame.showModal);
 assert(seen.includes('energy-empty-bubble.png'));
 assert(seen.includes('energy-empty-highlight.png'));
 assert(seen.includes('guide-hand.webp'));
 const beforeBoard=JSON.stringify(g.state.board);
 tapProducer();assert.equal(JSON.stringify(g.state.board),beforeBoard);
 assert(g.frame.energyEmptyGuide&&!g.frame.showModal);
 // Resume the unfinished tutorial on a reload.
 launch();g=sandbox.__JIANGNAN__;tick();tick();
 assert(g.frame.energyEmptyGuide);
 tap(g.frame.energySlot);
 assert(g.frame.energyPurchase?.ready);
 assert(g.state.energyEmptyGuideSeen&&!g.state.energyEmptyGuidePending);
 assert(!seen.includes('energy-empty-bubble.png'));
 assert.equal(g.state.gems,100);
 tap(g.frame.modalPrimary);
 assert.equal(g.state.gems,90);
 assert.equal(g.state.energy,100);
 assert(!g.frame.showModal);
 // Subsequent exhaustion: no second guide; ordinary paid window on next attempt.
 g.state.energy=1;g.state.energyTs=now;tapProducer();tapProducer();
 assert.equal(g.state.energy,0);assert(!g.frame.energyEmptyGuide);
 tapProducer();assert(g.frame.energyPurchase?.ready);
 assert.equal(g.state.gems,90);
 assert(!seen.includes('energy-empty-bubble.png'));
 tap(g.frame.modalClose);
 assert(!g.frame.showModal);
 console.log(w,h,'energy depletion guide, reload, 10-diamond purchase, later depletion OK');
}
