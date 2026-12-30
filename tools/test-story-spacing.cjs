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
const boxes=[];
const ctx=new Proxy({globalAlpha:1,drawImage(img,x,y,w,h){boxes.push({key:(img.__bootSrc||img.src).split('/').pop().split('?')[0].replace('.webp',''),y,h});}}, {get(t,k){return t[k]??(()=>{});}});
const script=fs.readFileSync('playtest-local.js','utf8');
const init=script.slice(0,script.indexOf('var Zb=document.querySelector'));
const sandbox={URL,Image,structuredClone,console,setTimeout,clearTimeout,location:base,document:{createElement(){return {relList:{supports(){return true}}}},currentScript:{src:base.href},addEventListener(){},hidden:false},window:{addEventListener(){}}};
vm.createContext(sandbox);
vm.runInContext(init+`
globalThis.check={onboarding:modules["hainan-onboarding.js"], cfg:st(), start:Cf, purchase:Km, milestone:Zm, task:Wm, price:Gm, run:Mb};
})();})();`,sandbox);
const {onboarding:o,cfg,start,purchase,milestone,task,price,run}=sandbox.check;

for(const image of o.onboardingArtImages())image.src=image.__bootSrc;
const opening=['line-0','line-illustration','line-1','line-2','line-3','line-4','line-5'];
for(const frame of [{w:390,h:844},{w:430,h:870},{w:375,h:930}]){
 const scale=Math.min(frame.w/1080,frame.h/2340);
 for(const [id,count] of Object.entries(o.storyChapterSteps)){
  boxes.length=0;
  const keys=id==='s1'?opening:Array.from({length:count},(_,i)=>'chapter'+id.slice(1)+'-'+i);
  if(id==='s1')o.drawHainanStory(ctx,frame,count,Infinity);
  else o.drawChapterStory(ctx,frame,count+1,Infinity,id);
  const edges=keys.map(key=>{
   const imgs=boxes.filter(img=>[key,key+'-bubble',key+'-portrait'].includes(img.key));
   assert(imgs.length>0,key);
   return {top:Math.min(...imgs.map(x=>x.y)),bottom:Math.max(...imgs.map(x=>x.y+x.h))};
  });
  for(let i=1;i<edges.length;i++)assert(Math.abs(edges[i].top-edges[i-1].bottom-60*scale)<.000001,id+' at '+i);
  const footerGap=o.onboardingBox(frame,'continue').y-edges.at(-1).bottom;
  assert(Math.abs(footerGap-134*scale)<.000001,id+' footer gap '+footerGap);
  // The last line already has the same clearance before the continue button appears.
  if(id!=='s1'){
   boxes.length=0;
   o.drawChapterStory(ctx,frame,count,Infinity,id);
   const last=keys.at(-1);
   const bottom=Math.max(...boxes.filter(img=>[last,last+'-bubble',last+'-portrait'].includes(img.key)).map(img=>img.y+img.h));
   assert(Math.abs(o.onboardingBox(frame,'continue').y-bottom-134*scale)<.000001,id+' last dialogue');
  }
 }
}
console.log('All 14 stories: 60px between rows and 134px above Continue in design coordinates, at three screen sizes.');
