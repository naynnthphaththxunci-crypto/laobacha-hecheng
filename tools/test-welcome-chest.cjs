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
globalThis.check={cfg:st(),start:Cf,roll:tp,open:np,view:_v,draw:drawChainPanel,panelImages:modules['chain-panel.js'].chainPanelImages};
})();})();`,sandbox);
const {cfg,start,roll,open,view,draw,panelImages}=sandbox.check;
const box=()=>({kind:'chest',box:'welcome',tier:1,uid:'welcome-test'});
const state=()=>{const s=start(Date.now(),cfg);s.board=Array.from({length:9},()=>Array(7).fill(null));s.locks=[];s.board[4][3]={...box(),readyAt:Date.now()-1};return s};
const kind=p=>p.kind==='gem'?'gem'+p.tier:p.line+p.level;
const samples=[[0,'coin1'],[.28799,'coin1'],[.28801,'coin2'],[.57299,'coin2'],[.57301,'gem1'],[.85799,'gem1'],[.85801,'gem2'],[.99999,'gem2']];
for(const [sample,expected] of samples){
 const s=state(),b=s.board[4][3];
 roll(s,cfg,b,()=>sample);
 assert.equal(b.drops.length,8);
 assert(b.drops.every(({item})=>kind(item)===expected));
}
const s=state(),b=s.board[4][3],at={row:4,col:3};
const originalEnergy=s.energy;
for(let i=1;i<=8;i++){
 assert(open(s,at,cfg,()=>.6).ok);
 assert.equal(s.board.flat().filter(p=>p?.kind==='gem').length,i);
 assert.equal(b.drops.length,8-i);
 assert.equal(Boolean(s.board[4][3]),i<8);
}
assert.equal(s.energy,originalEnergy);
assert(!open(s,at,cfg,()=>.6).ok);
const full=state(),held=full.board[4][3];
for(const row of full.board)for(let c=0;c<row.length;c++)if(!row[c])row[c]={kind:'product',line:'coin',level:1};
assert.equal(open(full,at,cfg,()=>.5).reason,'full');
assert.equal(held.drops.length,8);
full.board[0][0]=null;
assert(open(full,at,cfg,()=>.5).ok);
assert.equal(held.drops.length,7);
// Previously opened gifts retain their already rolled contents.
const old=state(),saved=old.board[4][3];
saved.drops=[{item:{kind:'gem',tier:2,uid:'saved-gem'}}];
assert(open(old,at,cfg,()=>0).ok);
assert.equal(old.board[4][3],null);
assert(old.board.flat().some(p=>p?.uid==='saved-gem'));
for(const img of panelImages())img.src=img.__bootSrc;
const frame={w:430,h:900},entry={level:1,reward:box()};
const panel=view(frame,cfg,state(),entry);
assert.equal(panel.titleText,'欢迎礼盒');
assert.equal(panel.cardArt,'energy-chest-card');
assert.equal(panel.cells.length,1);
assert.equal(panel.later.length,0);
assert.equal(JSON.stringify(panel.now.map(({piece,percent})=>[kind(piece),percent])),JSON.stringify([['coin1',28.8],['coin2',28.5],['gem1',28.5],['gem2',14.2]]));
draw(ctx,frame,panel,{title:panel.titleText,level:1,cells:panel.cells,now:panel.now,later:panel.later},()=>{}, {opacity:1,scale:1,dim:.6,cellFrame:100});
for(const name of ['piece','output-1','output-2','output-3','output-4'])assert(seen.includes('welcome-chest-'+name+'.webp'),name);
assert(seen.includes('energy-chest-card.webp'));
console.log('Welcome gift: 8 taps, probability boundaries, full board protection, saved drops, info panel and all six PSD assets OK');
