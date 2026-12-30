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
const seen=[];const draws=[];
const ctx=new Proxy({globalAlpha:1,measureText(s){return {width:s.length*15}},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},getTransform(){return {a:1,d:1}},drawImage(img,...args){const name=(img.__bootSrc||img.src||'').split('/').pop().split('?')[0];seen.push(name);draws.push({name,args});}}, {get(t,k){return t[k]??(()=>{});}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,OffscreenCanvas:class {getContext(){return ctx}},Audio:class {load(){} pause(){} play(){return Promise.resolve();} addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {getContext(){return ctx},relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){}}};
vm.createContext(sandbox);
vm.runInContext(init+`
globalThis.check={run:Mb,layout:warehouseLayout,checkpoint(now){
 const s=restoreStoryCheckpoint('s9',now,yd(now));
 s.level=5;s.storageOpen=true;s.storageLesson=4;s.phase='play';s.lesson='free';s.gems=200;s.pending=[];s.rewards=[];s.orders=[];
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];
 return hh(s,st());
}};
})();})();`,sandbox);
const {run,layout,checkpoint}=sandbox.check;
let now=Date.now(),next,down,up,saved=checkpoint(now);
run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>now,audio:()=>null,
 size:()=>({w:430,h:900}),insets:{top:0,bottom:0},onKey(){},onHide(){},onShow(){},bindResize(){},onWheel(){},
 onPointer(d,m,u){down=d;up=u},raf(fn){next=fn}});
const g=sandbox.__JIANGNAN__;
const tick=(ms=650)=>{now+=ms;next()};
const tap=rect=>{assert(rect?.w>0);const x=rect.x+rect.w/2,y=rect.y+rect.h/2;down(x,y,1);up(x,y,1);tick()};
tick();tap(g.frame.pendingBtn);tick();
const before=g.state.gems;
tap(layout(g.frame).slots[5]);
assert.equal(g.state.gems,before-50);assert.equal(g.state.storageSlots,6);
tap(layout(g.frame).slots[6]);
assert.equal(g.state.gems,before-105);assert.equal(g.state.storageSlots,7);
tap(layout(g.frame).slots[7]);
assert.equal(g.state.gems,before-170);assert.equal(g.state.storageSlots,8);
tap(layout(g.frame).slots[8]);
assert.equal(g.state.gems,before-170);assert.equal(g.state.storageSlots,8);
assert.equal(JSON.parse(saved).state.storageSlots,8);
console.log('Warehouse UI purchase, sequential price, insufficient currency and persisted expansion verified');
