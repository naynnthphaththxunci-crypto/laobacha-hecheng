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
globalThis.check={run:Mb,checkpoint(now,level,type){
 const s=restoreStoryCheckpoint('s9',now,yd(now));s.rewards=[];s.pending=[];
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.board[4][3]=type==='gem'?{kind:'gem',tier:level,uid:'test-gem'}:{kind:'product',line:'coin',level,uid:'test-coin'};
 return hh(s,st());
}};
})();})();`,sandbox);
const {run,checkpoint}=sandbox.check;
for(const [type,values] of [['coin',[2,6,14,30,62]],['gem',[1,3,7,15]]])for(const [index,amount] of values.entries()){
 const level=index+1;
 let now=Date.now(),next,down,up,saved=checkpoint(now,level,type);
 run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>now,audio:()=>null,
 size:()=>({w:430,h:900}),insets:{top:0,bottom:0},onKey(){},onHide(){},onShow(){},bindResize(){},onWheel(){},
 onPointer(d,m,u){down=d;up=u},raf(fn){next=fn}});
 const g=sandbox.__JIANGNAN__;
 const tick=(ms=650)=>{now+=ms;seen.length=0;draws.length=0;next()};
 const tap=rect=>{assert(rect?.w>0);const x=rect.x+rect.w/2,y=rect.y+rect.h/2;down(x,y,1);up(x,y,1);tick()};
 tick();
 const cell=g.cellCenter(4,3),rect={x:cell.x-1,y:cell.y-1,w:2,h:2},balance=type==='gem'?'gems':'coins',before=g.state[balance];
 tap(rect);
 assert.equal(g.state[balance],before,'selection does not collect');
 assert.equal(g.frame.selectedDockPanel,type);
 assert.equal(g.frame.sellBtn.w,0,'coin must not show delete or sell');
 assert(g.frame.chainBtn.w>0);
 const draw=draws.find(d=>d.name==='dock-'+type+'.png');
 assert(draw,'PSD coin dock is drawn');
 assert.deepEqual(draw.args.slice(0,4),[0,[0,245,498,762,1035][index],704,230]);
 tap(rect);
 assert.equal(g.state.board[4][3],null);
 assert.equal(g.state[balance],before+amount,'original collect amount unchanged');
 console.log(type,'level',level,'PSD dock and collection',amount,'OK');
}
