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
const seen=[]; const textDraws=[];
const ctx=new Proxy({globalAlpha:1,fillText(value){textDraws.push(String(value));},measureText(s){return {width:s.length*15}},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},getTransform(){return {a:1,d:1}},drawImage(img){seen.push((img.__bootSrc||img.src||'').split('/').pop().split('?')[0]);}}, {get(t,k){return t[k]??(()=>{});}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,OffscreenCanvas:class {getContext(){return ctx}},Audio:class {load(){} pause(){} play(){return Promise.resolve();} addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {getContext(){return ctx},relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){}}};
vm.createContext(sandbox);
vm.runInContext(init+`
globalThis.check={st,Be,Zm,Jm,np,hasPieceCrown,canMergeChests,chestOutputPreview,configuredChestTaps,rollConfiguredChest,_v,et,storyDayLayout,Pm,Fm,nb,ze,Ed,zf,xf,jf,Af,Of,Km,xm,Xm,Gm,_m,recordedSmileEligible,kp,checkpoint(now){
 const s=restoreStoryCheckpoint('s9',now,yd(now));
 s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.rewards=[];s.pending=[];s.orders=[];
 s.lesson='free';s.phase='play';s.producerLesson=null;s.levelModal=null;s.levelQueue=[];s.giftModal=null;
 return s;
}};
})();})();`,sandbox);
const a=sandbox.check,cfg=a.st(),now=Date.now();
for(const spec of [
 {box:'gem',id:'gemChest',name:'钻石宝箱',taps:8,weights:[55.6,44.4],threshold:.556,match:p=>p.kind==='gem',level:p=>p.tier},
 {box:'meat',id:'meatbox',name:'花生宝箱',taps:9,weights:[44.4,55.6],threshold:.444,match:p=>p.kind==='product'&&p.line==='meat',level:p=>p.level-1},
]){
 const preview=a.chestOutputPreview(spec.box,1);
 assert.deepEqual(Array.from(preview.now,p=>p.percent),spec.weights);
 assert.equal(preview.later.length,0);
 assert.equal(a.configuredChestTaps(spec.box,1),spec.taps);
 assert(a.rollConfiguredChest(spec.box,1,()=>spec.threshold-.0001).every(p=>spec.match(p)&&spec.level(p)===1));
 assert(a.rollConfiguredChest(spec.box,1,()=>spec.threshold+.0001).every(p=>spec.match(p)&&spec.level(p)===2));
 const s=a.checkpoint(now);s.energy=100;const energy=s.energy;
 a.Jm(s,cfg,()=>.5,{id:spec.id,name:spec.name});
 let cell;for(let row=0;row<9;row++)for(let col=0;col<7;col++)if(s.board[row][col]?.box===spec.box)cell={row,col};
 assert(cell,'reward chest must exist');
 const chest=s.board[cell.row][cell.col];
 assert(a.hasPieceCrown(cfg,chest));assert(!a.canMergeChests(chest,{...chest,uid:'other'}));
 const panel=a._v({w:430,h:900},cfg,s,{source:'reward',level:1,reward:chest});
 assert.equal(panel.titleText,spec.name);assert.equal(panel.outputCount,spec.taps);
 assert.deepEqual(Array.from(panel.now,p=>p.percent),spec.weights);
 for(let i=0;i<spec.taps;i++){
   assert(a.np(s,cell,cfg,()=>.5,now).ok);
   assert.equal(s.energy,energy);
   assert.equal(s.board.flat().filter(p=>p&&spec.match(p)).length,i+1);
 }
 assert.equal(s.board[cell.row][cell.col],null);
 assert(!a.np(s,cell,cfg,()=>.5,now).ok);
 console.log(spec.name+': exact preview, '+spec.taps+' real drops, probability thresholds, no energy, crown and final disappearance OK');
}
for(const spec of [
 {box:'coconut',id:'coconutChest',name:'椰子水礼盒',taps:9,items:[['mint',2,44.4],['mint',3,55.6]]},
 {box:'picnic',id:'picnicChest',name:'野餐篮',taps:16,items:[['food',3,25],['food',4,20],['meat',3,5],['bev',3,25],['bev',4,20],['mint',3,5]]},
 {box:'pearl',id:'pearlChest',name:'珍珠宝箱',taps:8,items:[['fish',3,50],['fish',4,50]]},
]){
 const preview=a.chestOutputPreview(spec.box,1);
 assert.deepEqual(Array.from(preview.now,p=>[p.line,p.level,p.percent]),spec.items);
 assert.equal(preview.later.length,0);
 assert.equal(a.configuredChestTaps(spec.box,1),spec.taps);
 assert.equal(a.et(spec.name+' ×1')[0].id,spec.id);
 assert(fs.existsSync('resource-art/'+spec.box+'-chest.webp'));
 let start=0;
 for(const [line,level,weight] of spec.items){
   for(const r of [(start+.001)/100,(start+weight-.001)/100]){
     const drops=a.rollConfiguredChest(spec.box,1,()=>r);
     assert.equal(drops.length,spec.taps);
     assert(drops.every(p=>p.kind==='product'&&p.line===line&&p.level===level));
   }
   start+=weight;
 }
 assert.equal(start,100);
 const s=a.checkpoint(now);s.energy=100;
 a.Jm(s,cfg,()=>.5,{id:spec.id,name:spec.name},true);
 assert.equal(s.rewards.at(-1).box,spec.box);
 const chest=s.rewards.pop();const cell={row:4,col:3};s.board[cell.row][cell.col]=chest;
 assert(a.hasPieceCrown(cfg,chest));assert(!a.canMergeChests(chest,{...chest,uid:'other'}));
 const panel=a._v({w:430,h:900},cfg,s,{source:'reward',level:1,reward:chest});
 assert.equal(panel.titleText,spec.name);assert.equal(panel.outputCount,spec.taps);
 assert.deepEqual(Array.from(panel.now,p=>[p.piece.line,p.piece.level,p.percent]),spec.items);
 textDraws.length=0; a.nb({ctx,frame:{w:430,h:900},cfg,state:s,chain:{source:"reward",level:1,reward:chest,openedAt:now-2000},realNow:now});
 for(const [,,weight] of spec.items)assert(textDraws.includes(weight.toFixed(1)+"%"));
 assert(textDraws.includes("共可产出 "+spec.taps+" 枚棋子"));
 const slots=panel.sections.find(x=>x.key==='now').slots;
 assert.equal(slots.length,spec.items.length);
 if(spec.box==='picnic'){
   assert.equal(slots[0].y,slots[3].y);
   assert.equal(slots[4].y,slots[5].y);
   assert(slots[4].y>slots[0].y);
   assert(Math.abs((slots[4].x+slots[5].x+slots[4].w)/2-542)<.01);
 }
 for(let i=0;i<spec.taps;i++){
   assert(a.np(s,cell,cfg,()=>.5,now).ok);
   assert.equal(s.energy,100);
   assert.equal(s.board.flat().filter(p=>p?.kind==='product'&&spec.items.some(([line,level])=>p.line===line&&p.level===level)).length,i+1);
   if(i===0){ // Saving/reopening a partially used chest should not generate a new drop pool.
     const saved=JSON.parse(JSON.stringify(s.board[cell.row][cell.col]));
     assert.equal(saved.drops.length,spec.taps-1);
     s.board[cell.row][cell.col]=saved;
   }
 }
 assert.equal(s.board[cell.row][cell.col],null);
 assert(!a.np(s,cell,cfg,()=>.5,now).ok);
 console.log(spec.name+': exact preview, all probability boundaries, reward grant, '+spec.taps+' real drops, save/restore, no energy, crown and disappearance OK');
}
for(const [level,id,box] of [[4,'picnicChest','picnic'],[14,'coconutChest','coconut']]){
 const s=a.checkpoint(now);s.level=level;
 s.levelModal={level,rewards:cfg.economy.levelRewards.find(r=>r.level===level).rewards.map(r=>({...r}))};
 const before=s.energy;
 assert(a.xm(s,cfg,()=>.5).ok);
 assert.equal(s.giftModal.rewards.filter(r=>r.id===id).length,1);
 assert(!s.giftModal.rewards.some(r=>r.id==='foodbox'));
 assert(a.Xm(s,cfg,()=>.5).ok);
 assert.equal([...s.rewards,...s.board.flat()].filter(p=>p?.box===box).length,1);
 assert.equal(s.energy,before+50);
 assert(!a.Xm(s,cfg,()=>.5).ok);
}
assert.equal(a.Pm({uid:'old',kind:'chest',box:'food'}).box,'picnic');
const partiallyOpened={uid:'old',kind:'chest',box:'food',drops:[{item:{kind:'product',line:'food',level:2}}]};
assert.equal(a.Pm(partiallyOpened),partiallyOpened);
console.log('Level 4 and 14 actual one-time gifts, energy unchanged, unopened legacy gift migration, existing drops preserved.');
