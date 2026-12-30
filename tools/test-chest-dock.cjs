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
const seen=[];let sparkles=0,legacyParticles=0;const alertDraws=[];
const ctx=new Proxy({globalAlpha:1,measureText(s){return {width:s.length*15}},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},getTransform(){return {a:1,d:1}},drawImage(img,...args){const name=(img.__bootSrc||img.src||'').split('/').pop().split('?')[0];seen.push(name);if(name==='chest-alert.png')alertDraws.push(args);}}, {get(t,k){return t[k]??(()=>{});},set(t,k,v){if(k==='shadowColor'&&v==='rgba(246, 255, 255, 0.8)')sparkles++;if(k==='fillStyle'&&v==='#fcb34e')legacyParticles++;t[k]=v;return true;}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,OffscreenCanvas:class {getContext(){return ctx}},Audio:class {load(){} pause(){} play(){return Promise.resolve();} addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {getContext(){return ctx},relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){}}};
vm.createContext(sandbox);
vm.runInContext(init+`
globalThis.check={run:Mb, dockPanel,chestBoardStatus,welcomeDialogueY,chestDurationMs,restoreChestCountdowns,checkpoint(now,box,seen=true,level=3,stale=false){
 const s=restoreStoryCheckpoint(box==='welcome'?'s3':'s9',now,yd(now));s.gems=100;s.chestCooldownTutorialSeen=seen;s.level=level;s.rewards=[];s.pending=[];
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.board[4][3]={kind:'chest',box,tier:1,uid:'test-chest'};
 if(stale){s.board[4][3].cooldownTutorialAt=now-100;s.board[4][3].readyAt=now+100000;}
 return hh(s,st());
}};
})();})();`,sandbox);
const {run,checkpoint,dockPanel,chestBoardStatus,welcomeDialogueY,chestDurationMs,restoreChestCountdowns}=sandbox.check;
for(let tier=1;tier<=3;tier++){
 const piece={kind:'chest',box:'surprise',tier,readyAt:121000};
 const paused={kind:'chest',box:'surprise',tier,remainingCooldownMs:90000};
 assert.equal(chestDurationMs(piece),5000);
 restoreChestCountdowns({board:[[piece]],pending:[paused],rewards:[]},1000);
 assert.equal(piece.readyAt,6000);
 assert.equal(paused.remainingCooldownMs,5000);
}
for(const box of ['red','green','welcome']){
 const piece={kind:'chest',box,tier:1};
 assert.equal(chestDurationMs(piece),box==='welcome'?90000:120000);
}
for(const [box,tiers] of [['red',2],['green',2],['surprise',3]]){
 for(let tier=1;tier<=tiers;tier++){
  const p={kind:'chest',box,tier};
  assert.equal(chestBoardStatus(p,100),'alert');
  p.readyAt=200;
  assert.equal(chestBoardStatus(p,199),'alert');
  assert.equal(chestBoardStatus(p,200),'ready');
  p.drops=[{}];
  assert.equal(chestBoardStatus(p,300),'ready');
 }
}
for(const box of ['energy','gem','smart','food','meat','pick']){
 assert.equal(chestBoardStatus({kind:'chest',box},100),'ready');
 assert.equal(chestBoardStatus({kind:'chest',box,tag:'bubble'},100),null);
}
assert.equal(chestBoardStatus({kind:'chest',box:'wise'},100),null);
assert.equal(chestBoardStatus({kind:'chest',box:'welcome'},100),'alert');
assert.equal(chestBoardStatus({kind:'chest',box:'welcome',drops:[{}]},100),'ready');

for(const [box,tier] of [['surprise',1],['surprise',2],['surprise',3],['red',1],['green',1]])for(const method of ['natural','gem','ad']){
 let now=Date.now(),next,down,up,saved=checkpoint(now,box);
 const initial=JSON.parse(saved);initial.state.board[4][3].tier=tier;saved=JSON.stringify(initial);
 run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>now,audio:()=>null,
 size:()=>({w:430,h:900}),insets:{top:0,bottom:0},onKey(){},onHide(){},onShow(){},bindResize(){},onWheel(){},
 onPointer(d,m,u){down=d;up=u},raf(fn){next=fn}});
 const g=sandbox.__JIANGNAN__;
 const chest=()=>g.state.board[4][3];
 const tick=(ms=650)=>{now+=ms;seen.length=0;alertDraws.length=0;sparkles=0;next()};
 const tap=rect=>{assert(rect?.w>0);const x=rect.x+rect.w/2,y=rect.y+rect.h/2;down(x,y,1);up(x,y,1);tick()};
 tick();
 assert.equal(alertDraws.length,1,'unopened chest has badge');
 assert.equal(sparkles,0,'unopened has no mother-piece sparkles');
 const badge=alertDraws[0];
 const cell=g.cellCenter(4,3);
 tap({x:cell.x-1,y:cell.y-1,w:2,h:2});
 assert(seen.includes('dock-open.webp'));
 assert.deepEqual(alertDraws,[badge],'badge unchanged after selection');
 const startedAt=now;tap(g.frame.sellBtn);
 assert.equal(chest().readyAt-startedAt,box==='surprise'?5000:120000);
 assert(seen.includes('dock-opening.png'));
 assert.deepEqual(alertDraws,[badge],'badge stays fixed while cooling');
 assert.equal(sparkles,0);
 const gems=g.state.gems;
 if(method==='natural')tick(chest().readyAt-now+1);
 else tap(method==='gem'?g.frame.rushBtn:g.frame.adBtn);
 assert.equal(g.state.gems,gems-(method==='gem'?1:0));
 assert.equal(dockPanel(chest(),now),'ready');
 assert.equal(alertDraws.length,0,'ready chest badge hidden');
 assert(sparkles>0,'ready chest uses mother-piece sparkles');
 assert(seen.includes('dock-ready.webp'),box+' '+method);
 assert(!g.frame.sellBtn.w&&!g.frame.rushBtn.w&&!g.frame.adBtn.w);
 assert(!chest().drops,'no automatic reward generation');
 assert.equal(g.state.board.flat().filter(Boolean).length,1);
 assert(seen.includes('dock-other-info.webp'),'blank claim UI');
 tap({x:cell.x-1,y:cell.y-1,w:2,h:2});
 assert(seen.includes('dock-ready.webp'));
 assert(g.state.board.flat().filter(Boolean).length>1);
 assert.equal(alertDraws.length,0,'opened chest badge stays hidden');
 assert(sparkles>0,'opened chest retains sparkles while producing');
 console.log(box,method,'badge fixed until ready, sparkles, board reward OK');
}

// One shared guide across chest types; it must not recur for later saves.
for(const [level,stale,expectsGuide] of [[3,false,false],[4,false,false],[3,true,false]]){
 let now=Date.now(),next,down,up,saved=checkpoint(now,'red',false,level,stale);
 run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>now,audio:()=>null,
 size:()=>({w:430,h:900}),insets:{top:0,bottom:0},onKey(){},onHide(){},onShow(){},bindResize(){},onWheel(){},
 onPointer(d,m,u){down=d;up=u},raf(fn){next=fn}});
 const g=sandbox.__JIANGNAN__;
 const tick=(ms=650)=>{now+=ms;seen.length=0;alertDraws.length=0;sparkles=0;next()};
 const tap=rect=>{assert(rect?.w>0);const x=rect.x+rect.w/2,y=rect.y+rect.h/2;down(x,y,1);up(x,y,1);tick()};
 const tapCell=(row,col)=>{const c=g.cellCenter(row,col);tap({x:c.x-1,y:c.y-1,w:2,h:2})};
 tick();tapCell(4,3);
 if(!stale)tap(g.frame.sellBtn);
 tick(1800);
 assert.equal(seen.includes('welcome-2-bubble.png'),expectsGuide,'single acceleration tutorial');
 assert(!seen.includes('welcome-1-bubble.png'),'legacy first step removed');
 assert.equal(g.state.chestCooldownTutorialSeen,true);
 tap(g.frame.adBtn);
 g.state.board[4][4]={kind:'chest',box:'green',tier:1,uid:'second-chest'};
 tapCell(4,4);tap(g.frame.sellBtn);tick(1800);
 assert(!seen.includes('welcome-2-bubble.png'),'no tutorial on next chest');
 assert(!g.state.board[4][4].cooldownTutorialAt);
 console.log('Shared cooldown guide:',{level,stale,expectsGuide});
}

// The welcome gift alone has the three-step guide, with the first diamond rush free.
for(const [w,h,row,col] of [[320,568,0,0],[430,900,4,3],[768,1024,8,6]]){
 let now=Date.now(),next,down,up,saved=checkpoint(now,'welcome',false,2);
 const initial=JSON.parse(saved);
 initial.state.welcomeGuideComplete=false;
 initial.state.welcomeFreeTutorialComplete=false;
 initial.state.welcomeFreeUsed=false;
 initial.state.board[row][col]=initial.state.board[4][3];
 if(row!==4||col!==3)initial.state.board[4][3]=null;
 saved=JSON.stringify(initial);
 run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>now,audio:()=>null,
 size:()=>({w,h}),insets:{top:0,bottom:0},onKey(){},onHide(){},onShow(){},bindResize(){},onWheel(){},
 onPointer(d,m,u){down=d;up=u},raf(fn){next=fn}});
 const g=sandbox.__JIANGNAN__;
 const chest=()=>g.state.board[row][col];
 const tick=(ms=650)=>{now+=ms;seen.length=0;alertDraws.length=0;sparkles=0;next()};
 const tap=rect=>{assert(rect?.w>0);const x=rect.x+rect.w/2,y=rect.y+rect.h/2;down(x,y,1);up(x,y,1);tick()};
 const cell=g.cellCenter(row,col);
 const tapCell=()=>tap({x:cell.x-1,y:cell.y-1,w:2,h:2});
 tick();tick();assert(seen.includes('welcome-0-bubble.png'),'select gift tutorial '+g.state.level);
 const f=g.frame,scale=Math.min(w/1080,h/2340),offset=(h-2340*scale)/2;
 for(let r=0;r<9;r++)for(let c=0;c<7;c++){
   const pos=g.cellCenter(r,c),size=f.board.cell,box={x:pos.x-size/2,y:pos.y-size/2,w:size,h:size};
   const top=offset+welcomeDialogueY(f,box,0)*scale;
   assert(top>=box.y+box.h || top+398*scale<=box.y, 'dialogue clear of '+r+','+c);
 }

 tapCell();tick();assert(seen.includes('welcome-1-bubble.png'),'start unlock tutorial');
 assert(seen.includes('welcome-dock-open.png'));
 assert.equal(alertDraws.length,1);
 const start=now;tap(g.frame.sellBtn);
 assert(chest().readyAt-start>=90000&&chest().readyAt-start<=90650);
 tick();assert(seen.includes('welcome-2-bubble.png'),'free unlock guide');
 assert(seen.includes('welcome-dock-opening.png'));
 assert.equal(alertDraws.length,1);
 const gems=g.state.gems;
 tap(g.frame.rushBtn);
 assert.equal(g.state.gems,gems);
 assert(g.state.welcomeFreeUsed);
 assert.equal(alertDraws.length,0);
 assert(sparkles>0);
 assert(!seen.some(n=>/^welcome-[012]-bubble\.png$/.test(n)));
 assert(!chest().drops);
 tapCell();assert.equal(chest().drops.length,7);
 assert(!seen.some(n=>/^welcome-[012]-bubble\.png$/.test(n)));
 console.log(w,h,row,col,'welcome gift all three tutorials, 90s, free, badge, particles and reward OK');
}

// Ready-to-use chests all use the same sparkle renderer as producers, including
// maximum-level chests, without the old crown-based gold particle overlay.
for(const [box,tier,cooling] of [['energy',1,false],['gem',1,false],['smart',1,false],['food',1,false],['meat',1,false],['pick',1,false],['red',2,true],['green',2,true],['surprise',3,true],['welcome',1,true]]){
 let now=Date.now(),next,saved=checkpoint(now,box,true,box==='welcome'?2:3);
 const initial=JSON.parse(saved);
 initial.state.board[4][3].tier=tier;
 saved=JSON.stringify(initial);
 run({canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,v){saved=v},now:()=>now,audio:()=>null,
 size:()=>({w:430,h:900}),insets:{top:0,bottom:0},onKey(){},onHide(){},onShow(){},bindResize(){},onWheel(){},
 onPointer(){},raf(fn){next=fn}});
 const g=sandbox.__JIANGNAN__;
 const tick=()=>{now+=650;sparkles=legacyParticles=0;alertDraws.length=0;next()};
 tick();
 assert.equal(sparkles,cooling?0:1,box+' ready sparkles');
 assert.equal(legacyParticles,0,box+' no previous crown particle overlay');
 assert.equal(alertDraws.length,cooling?1:0);
 if(cooling){
  g.state.board[4][3].readyAt=now-1;tick();
  assert.equal(sparkles,1);assert.equal(legacyParticles,0);assert.equal(alertDraws.length,0);
 }
 console.log(box,tier,'same mother-piece sparkles, no legacy gold particles');
}
