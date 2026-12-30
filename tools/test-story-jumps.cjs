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
const shades=[];
const ctx=new Proxy({globalAlpha:1,
 fillRect(x,y,w,h){if(x===0&&y===0&&w>=320&&h>=568&&String(this.fillStyle).startsWith('rgba'))shades.push(this.fillStyle)},
 beginPath(){this.fullRect=false},
 rect(x,y,w,h){this.fullRect=x===0&&y===0&&w>=320&&h>=568},
 fill(){if(this.fullRect&&String(this.fillStyle).startsWith('rgba'))shades.push(this.fillStyle)},
 measureText(s){return {width:s.length*15}},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},getTransform(){return {a:1,d:1}},drawImage(img){seen.push((img.__bootSrc||img.src||'').split('/').pop().split('?')[0]);}}, {get(t,k){return t[k]??(()=>{});}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,OffscreenCanvas:class {getContext(){return ctx}},Audio:class {load(){} pause(){} play(){return Promise.resolve();} addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {getContext(){return ctx},relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){}}};
vm.createContext(sandbox);
// Use the public pointer handlers and a fake canvas. No access to browser storage.
vm.runInContext(init+`
globalThis.check={o:modules['hainan-onboarding.js'],data:modules['story-checkpoints.js'].storyCheckpoints,run:Mb, midGame(now){const s=restoreStoryCheckpoint('s9',now,yd(now));s.profileName='Test';s.musicOn=false;s.storyLoginStreak=98;s.notice={text:'海底礁石放到棋盘上了。点一下，看看它能出什么。'};s.guide='buildTalk';return hh(s,st())}};
})();})();`,sandbox);
const {o,data,run}=sandbox.check;
const total=Object.keys(o.storyChapterSteps).length;
assert.deepEqual(Object.keys(data),Object.keys(o.storyChapterSteps));
async function test(w,h,number,existing=false){
 let next,down,up,hide,key,now=Date.now(),saved='',writes=0;
 if(existing)saved=sandbox.check.midGame(now);
 run({
  canvas:{getContext:()=>ctx},storageGet:()=>saved,storageSet(k,value){saved=value;writes++},
  now:()=>now,audio:()=>null,size:()=>({w,h}),insets:{top:0,bottom:0},
  onKey(fn){key=fn},onHide(fn){hide=fn},onShow(){},bindResize(){},onWheel(){},
  onPointer(d,m,u){down=d;up=u},raf(fn){next=fn}
 });
 const g=sandbox.__JIANGNAN__;
 const tick=(ms=650)=>{now+=ms;shades.length=0;next()};
 const tap=rect=>{
  assert(rect&&rect.w>0&&rect.x>=0&&rect.y>=0&&rect.x+rect.w<=w+.01&&rect.y+rect.h<=h+.01);
  const x=rect.x+rect.w/2,y=rect.y+rect.h/2;
  down(x,y,1);up(x,y,1);tick();
 };
 const button=kind=>g.frame.tools.buttons.find(b=>b.kind===kind);
 function jump(no){
  tap(g.frame.tuneBtn);
  const main=g.frame.tools;
  assert(main);
  const day=Math.ceil(no/7);
  while(!g.frame.tools.rows.some(row=>row.id===day))tap(button('tunerNext'));
  tap(g.frame.tools.rows.find(row=>row.id===day));
  assert.equal(g.frame.tools.rows.length,Math.min(7,total-(day-1)*7));
  tap(g.frame.tools.rows[(no-1)%7]);tick(1800);
  assert.equal(g.view,'board');
  assert(g.frame.preview&&g.frame.storyReady&&!g.frame.showTuner);
  const s=g.state, recorded=data['s'+no];
  assert.equal(s.tasksDone.length,no-1);
  if(no>=8)assert.equal(s.chestCooldownTutorialSeen,true,'later chapter never restarts cooldown guide');
  for (const k of ['coins','energy','gems','xp','level','orderSeq','locks','rewards','tasksDone'])assert.deepEqual(s[k],recorded[k],k);
  assert.deepEqual(s.board.flat().map(p=>p?.uid),recorded.board.flat().map(p=>p?.uid));
  assert.deepEqual(s.orders.map(p=>p.id),recorded.orders.map(p=>p.id));
  if(no===2)assert(g.fx.watermelonGuide);
 }
 tick();
 const normal=g.state;
 const startingEnergy=normal.energy;
 const progress=()=>JSON.stringify([normal.board,normal.locks,normal.orders,normal.tasksDone,normal.coins,normal.xp,normal.rewards,normal.level]);
 if(existing) {
  assert.equal(g.view,'board');
  assert.equal(normal.tasksDone.length,8);
  assert.equal(normal.storyLoginStreak,98);
  assert.equal(normal.notice,null);
  assert.notEqual(normal.guide,'buildTalk');
  key('T');tick();tap(g.frame.tools.rows[0]);key('Escape');tick();
  assert(!g.frame.tools.day);
  key('Escape');tick();assert(!g.frame.tools);
 }
 tap(g.frame.tuneBtn);
 tap(button('tunerEnergy'));
 assert.equal(normal.energy,startingEnergy+100);
 tap(button('tunerClose'));
 hide();tick();
 const before=saved,count=writes,board=progress();
 jump(number);
 const energy=g.state.energy;
 if(existing)assert.equal(g.state.musicOn,false);
 tap(g.frame.tuneBtn);
 assert(!button('tunerWipe'));
 tap(button('tunerEnergy'));
 assert.equal(g.state.energy,energy+100);
 tap(button('tunerClose'));
 jump(number===1?total:1);
 jump(number);
 assert.equal(g.state.energy,energy);
 hide();tick();
 assert.equal(saved,before);
 assert.equal(writes,count);
 tap(g.frame.tuneBtn);tap(button('tunerReturn'));
 assert.equal(g.state,normal);
 assert.equal(g.view,existing?'board':'house');
 assert.equal(progress(),board);
 assert(!g.frame.preview);
 assert.equal(normal.energy,startingEnergy+100);
 jump(number);
 const coins=g.state.coins;
 tap(g.frame.hammer);
 seen.length=0;tick(1600);
 assert.equal(g.state.storyCard?.no,number);
 assert(seen.includes('card-'+number+'.webp'));
 assert(seen.includes(Math.ceil(number/7)+'.webp'));
 const milestoneArt=number<=7?[[4,'reward-1-2'],[7,'reward-1-1']]:
   [[10,'reward-2-1'],[12,'reward-2-2']];
 for(const [rewardStory,key] of milestoneArt){
   assert.equal(seen.includes(key+'.webp'),number<=rewardStory,'preview '+key+' on story '+number);
 }
 const rewardMatch=number===10?p=>p?.kind==='producer'&&p.producerId==='dog'&&p.level===2:
   number===12?p=>p?.kind==='producer'&&p.producerId==='food'&&p.level===1:
   number===14?p=>p?.kind==='chest'&&p.box==='red'&&p.tier===1:null;
 const countReward=()=>[...g.state.board.flat(),...g.state.pending,...g.state.rewards].filter(rewardMatch).length;
 const originalRewardCount=rewardMatch?countReward():0;
 const task=g.cfg.buildings.steps.flatMap(x=>x.tasks)[number-1];
 tap(o.hainanTaskControlBox(g.frame,'start'));
 tick(2000);
 assert.equal(g.state.coins,coins-task.price);
 assert.equal(g.state.buildStory?.taskId,'s'+number);
 assert.deepEqual(shades,['rgba(0,0,0,0.7)'],'story dialogue must own a single 70% shade');
 assert.equal(g.state.tasksDone.length,number);
 assert.equal(g.state.notice,null,'old producer notice must not interrupt the PSD story');
 tap(o.onboardingBox(g.frame,'skip'));tick(4500);tick(3500);
 assert(!g.state.buildStory&&!g.state.storyXpPending);
 assert.equal(g.state.notice,null,'old notice must not interrupt story rewards');
 if(rewardMatch)assert.equal(countReward(),originalRewardCount+1,'existing reward issued exactly once');
 hide();tick();
 assert.equal(saved,before);
 assert.equal(writes,count);
}
(async()=>{
 for(const image of o.onboardingArtImages())image.src=image.__bootSrc;
 await o.loadStoryTaskArt();
 for(const [w,h] of [[320,568],[430,900],[768,1024]]){
   for(let no=1;no<=total;no++){
     try{await test(w,h,no)}catch(err){console.error(w,h,'s'+no);throw err}
   }
   await test(w,h,7,true);
   await test(w,h,14,true);
   console.log(w,h,total,'checkpoints, navigation, payment, single 70% story shade, story exit, calendar, save isolation OK');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
