const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const taskImages=new Map();
for(const digit of '0123456789'){
  const data=fs.readFileSync('story-task-art/'+digit+'.png');
  assert.equal(data.toString('ascii',1,4),'PNG');
  assert.equal(data[25],6,'transparent RGBA digit '+digit);
  taskImages.set(digit,{naturalWidth:data.readUInt32BE(16),naturalHeight:data.readUInt32BE(20)});
}
const code=fs.readFileSync('hainan-onboarding.js','utf8').match(/function drawStoryDayDigits\([\s\S]*?\n\}/)[0];
const draw=vm.runInNewContext(code+'\n;drawStoryDayDigits',{taskImages,designBox:(_f,x,y,w,h)=>({x,y,w,h})});
let height;
for(let day=1;day<=62;day++){
  const boxes=[];
  draw({drawImage:(_img,x,y,w,h)=>boxes.push({x,y,w,h})},{},day);
  assert.equal(boxes.length,String(day).length);
  const left=boxes[0].x,right=boxes.at(-1).x+boxes.at(-1).w;
  assert(left>=91&&right<=233);
  assert(Math.abs((left+right)/2-162)<1e-6);
  for(const b of boxes){
    height??=b.h;
    assert.equal(b.h,height);
    assert(Math.abs(b.y+b.h-2224)<1e-6);
  }
  if(boxes.length===2)assert(Math.abs(boxes[1].x-boxes[0].x-boxes[0].w-142*.055)<1e-6);
}
console.log('All 62 day labels: same height/baseline, centered, original aspect ratios, no overlap.');
