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
const seen=[],draws=[];
const ctx=new Proxy({globalAlpha:1,measureText(s){return {width:s.length*15}},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},getTransform(){return {a:1,d:1}},drawImage(img,x,y,w,h){const key=(img.__bootSrc||img.src||'').split('/').pop().split('?')[0];seen.push(key);draws.push({key,x,y,w,h});}}, {get(t,k){return t[k]??(()=>{});}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,OffscreenCanvas:class {getContext(){return ctx}},Audio:class {load(){} pause(){} play(){return Promise.resolve();} addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {getContext(){return ctx},relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){},prompt(){return "阿猪"}}};
vm.createContext(sandbox);

vm.runInContext(init+`
globalThis.check={run:Mb, profileHudBox, ui:modules['player-panels.js'],
  checkpoint(now){const s=restoreStoryCheckpoint('s9',now,yd(now));return hh(s,st())}
};
})();})();`,sandbox);
const {run,profileHudBox,ui,checkpoint}=sandbox.check;
for(const img of ui.loadPlayerArt()){
 img.src=img.__bootSrc;assert(img.naturalWidth,img.__bootSrc);
}
for(const [w,h] of [[320,568],[430,900],[768,1024]]){
 let now=Date.now(),next,down,move,up,wheel,saved=checkpoint(now);
 run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>now,audio:()=>null,
 size:()=>({w,h}),insets:{top:0,bottom:0},onKey(){},onHide(){},onShow(){},bindResize(){},onWheel(fn){wheel=fn},
 onPointer(d,m,u){down=d;move=m;up=u},raf(fn){next=fn}});
 const g=sandbox.__JIANGNAN__;
 const tick=(ms=650)=>{now+=ms;seen.length=0;draws.length=0;next()};
 const tap=rect=>{assert(rect?.w>0);const x=rect.x+rect.w/2,y=rect.y+rect.h/2;down(x,y,1);up(x,y,1);tick()};
 tick();tap(profileHudBox(g.frame));
 assert(seen.includes('profile-title.webp'));
 assert(seen.includes('tab-avatars-art.webp'));
 const layout=ui.profileLayout(g.frame,{tab:'avatars',scroll:0});
 assert.equal(layout.avatars.length,18);
 assert.equal(layout.frames.length,6);
 const viewport=layout.clip;
 const gridY=key=>draws.filter(d=>d.key===key).at(-1).y;
 const pullAndReturn=(key,direction,cancelled=false)=>{
   const resting=gridY(key);
   const x=viewport.x+viewport.w/2,y=viewport.y+viewport.h/2;
   const distance=viewport.h*.35*direction;
   down(x,y,1);move(x,y+distance,1);tick(16);
   const pulled=gridY(key);
   assert((pulled-resting)*direction>2,'visible rubber band displacement');
   assert(Math.abs(pulled-resting)<Math.abs(distance),'elastic resistance');
   up(x,y+distance,1,cancelled);tick(80);
   const returning=gridY(key);
   assert(Math.abs(returning-resting)<Math.abs(pulled-resting)&&Math.abs(returning-resting)>.1,'animated return');
   tick(320);
   assert(Math.abs(gridY(key)-resting)<.001,'returns exactly to boundary');
 };
 pullAndReturn('profile-face-0.webp',1);
 wheel(viewport.x+viewport.w/2,viewport.y+viewport.h/2,layout.maxScroll);
 tick();
 pullAndReturn('profile-face-17.webp',-1,true);
 const last=ui.profileLayout(g.frame,{tab:'avatars',scroll:layout.maxScroll}).avatars[17];
 assert(ui.profileViewportContains(layout,last.x+last.w/2,last.y+last.h/2));
 tap(last);
 tap(layout.tabs[1]);
 assert(seen.includes('tab-frames-art.webp'));
 pullAndReturn('profile-frame-0.webp',1);
 pullAndReturn('profile-frame-5.webp',-1);
 tap(layout.tabs[0]);
 assert(Math.abs(gridY('profile-face-17.webp')-last.y)<.001,'avatar scroll retained across tabs');
 tap(layout.tabs[1]);
 tap(layout.frames[5]);
 tap(layout.rename);
 const initialMusic=ui.profileSettings(g.state).music;
 tap(layout.toggles[0]);
 assert.equal(ui.profileSettings(g.state).music,!initialMusic);
 tap(layout.save);
 assert.equal(g.state.profilePortrait,17);
 assert.equal(g.state.profileFrame,5);
 assert.equal(g.state.profileName,'阿猪');
 tap(layout.close);
 tick();
 assert(seen.includes('profile-face-17.webp'));
 assert(seen.includes('profile-frame-5.webp'));
 console.log(w,h,'profile: 18 portraits, 6 frames, both elastic edges, cancellation, tab restoration, rename, music, save and HUD OK');
}
