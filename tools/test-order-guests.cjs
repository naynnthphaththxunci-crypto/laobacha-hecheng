const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {pathToFileURL,fileURLToPath}=require('node:url');
const base=pathToFileURL(process.cwd()+'/index.html');
class Image {
  complete=true;
  set src(value){this.url=value;this.naturalWidth=fs.existsSync(fileURLToPath(value))?1536:0}
  get src(){return this.url??''}
  addEventListener(){} removeEventListener(){}
}
const ctx=new Proxy({globalAlpha:1,measureText(s){return {width:s.length*15}},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},getTransform(){return {a:1,d:1}}},{get(t,k){return t[k]??(()=>{})}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,OffscreenCanvas:class {getContext(){return ctx}},Audio:class {load(){} pause(){} play(){return Promise.resolve()} addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {getContext(){return ctx},relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){}}};
vm.createContext(sandbox);
vm.runInContext(init+`
globalThis.test={orderGuestNames,guestPlacements,assignOrderGuests,preferredOrderGuest,guestBox,loadOrderGuest,drawOrderGuest,orderGuestEntranceMs, retainOrderGuests, orderGuestSequences:modules['order-guest-art/frames.js'].orderGuestSequences};
})();})();`,sandbox);
(async()=>{
 const t=sandbox.test;
 const guests={'金老板':[15,59],'黎族':[18,73],'渔公':[15,73],'渔婆':[23,59],'警员':[22,68]};
 assert.equal(t.orderGuestNames.length,21);
 let checked=0;
 for(const [name,counts] of Object.entries(guests)){
   const seq=t.orderGuestSequences[name];
   assert.deepEqual([seq.entrance.frames.length,seq.idle.frames.length],counts);
   await t.loadOrderGuest(name);
   const box=t.guestBox(name,{x:10,y:330,w:562});
   const order={};
   let draws=0;
   const context={drawImage(image,...coords){assert.ok(image.naturalWidth);assert.ok(coords.every(Number.isFinite));draws++}};
   const frames=[...seq.entrance.frames,...seq.idle.frames,...seq.idle.frames];
   for(const [i,f] of frames.entries()){
     const before=draws;
     assert.ok(t.drawOrderGuest(context,name,order,box,1000+(i+.25)*1000/24));
     assert.equal(draws-before,f?1:0,name+' frame '+i);
   }
   checked+=draws;
   t.retainOrderGuests(new Set(),false);
 }
 const orders=Object.keys(guests).map((customerId,i)=>({id:'test'+i,customerId}));
 t.assignOrderGuests(orders,[]);
 assert.deepEqual(orders.map(o=>o.customerId),Object.keys(guests));
 assert.equal(t.preferredOrderGuest({id:'e1',earlyNo:1}),'海岛冲浪教练');
 const assigned=Array.from({length:21},(_,i)=>({id:'random'+i}));
 t.assignOrderGuests(assigned,[]);
 assert.equal(new Set(assigned.map(o=>o.customerId)).size,21);
 console.log('21 selectable guests; five new characters, '+checked+' drawn entrance/idle/loop frames; preserved saved assignments and tutorial guest.');
})().catch(e=>{console.error(e);process.exitCode=1});
