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
const seen=[],draws=[],labels=[];
const ctx=new Proxy({globalAlpha:1,fillText(s){labels.push(String(s))},measureText(s){return {width:s.length*15}},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},getTransform(){return {a:1,d:1}},drawImage(img,x,y,w,h){const key=(img.__bootSrc||img.src||'').split('/').pop().split('?')[0];seen.push(key);draws.push({key,x,y,w,h});}}, {get(t,k){return t[k]??(()=>{});}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,OffscreenCanvas:class {getContext(){return ctx}},Audio:class {load(){} pause(){} play(){return Promise.resolve();} addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {getContext(){return ctx},relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){},prompt(){return "阿猪"}}};
vm.createContext(sandbox);

vm.runInContext(init+`
globalThis.check={run:Mb, 
  checkpoint(now,round,smiles,level){const s=restoreStoryCheckpoint('s9',now,yd(now));s.level=level;s.smileRound=round;s.smiles=smiles;s.energy=400;s.phase='play';s.lesson='free';s.spawnMult=1;s.storageLesson=4;s.levelRewardGuide=null;s.teaGuide=null;s.firstStoryReturn=false;s.firstOrderTutorial=null;s.smileLesson='off';s.levelModal=null;s.levelQueue=[];s.shopGuide=null;return hh(s,st())}
};
})();})();`,sandbox);
const {run,checkpoint}=sandbox.check;

for(const [w,h] of [[320,568],[430,900],[768,1024]]){
 let now=Date.now(),next,down,move,up,saved=checkpoint(now,15,10,46);
 run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>now,audio:()=>null,
 size:()=>({w,h}),insets:{top:0,bottom:0},onKey(){},onHide(){},onShow(){},bindResize(){},onWheel(){},
 onPointer(d,m,u){down=d;move=m;up=u},raf(fn){next=fn}});
 const g=sandbox.__JIANGNAN__;
 const tick=()=>{now+=650;seen.length=0;draws.length=0;labels.length=0;next()};
 tick();
 assert.equal(g.view,'board');
 const b=g.frame.smileSlot;
 assert(b.w>0&&b.x>=0&&b.y>=0&&b.x+b.w<=w);
 assert(labels.includes('10/10'),'mature transition label');
 const x=b.x+b.w/2,y=b.y+b.h/2;
 down(x,y,1);up(x,y,1);tick();
 assert.equal(g.state.smileRound,16);
 assert.equal(g.state.smiles,0);
 assert.equal(g.cfg.economy.smileGoal,12);
 assert(labels.includes('0/12'),'new goal visible');
 assert.equal(JSON.parse(saved).state.smileRound,16);
 assert(g.state.smileModal);
 console.log(w,h,'smile HUD click, 10 to 12 transition, rewards, saved progress OK');
}
