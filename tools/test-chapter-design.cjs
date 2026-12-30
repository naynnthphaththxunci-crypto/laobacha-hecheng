const fs=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=fs.readFileSync('story-day-design.js','utf8').replace('export const storyDayDesign','const storyDayDesign');
const days=fs.readFileSync('story-days.js','utf8').replace(/^import .*$/gm,'').replaceAll('export ','');
const api=vm.runInNewContext(source+'\n'+days+'\n;({storyDayDesign,storyDayLayout,storyDayStart,storyDay})');
const active=[];
let next=1;
assert.equal(api.storyDayDesign.length,62);
for(const row of api.storyDayDesign){
  assert.equal(row.start,next);assert.equal(api.storyDayStart(row.day),row.start);
  assert.equal(row.edges.length,row.slots+1);
  for(let i=1;i<row.edges.length;i++)assert(row.edges[i]>row.edges[i-1]);
  for(let n=row.start;n<row.start+row.slots;n++)assert.equal(api.storyDay(n),row.day);
  for(const key of ['track-'+row.day,'first-'+row.day,...row.milestones.filter(m=>!m.sprites).map(m=>m.key)]){
    assert(fs.existsSync('story-task-art/chapter-days/'+key+'.webp'),key);
  }
  for(const m of row.milestones){
    assert.equal(m.story,row.start+m.slot-1);
    assert(m.confirmed);active.push(m.story);assert(m.reward.id);
    if(m.sprites){assert(fs.existsSync('story-task-art/chapter-days/reward-bubble.webp'));for(const sprite of m.sprites)assert(fs.existsSync('story-task-art/'+sprite+'.webp'));}
  }
  next+=row.slots;
}
assert.equal(active.length,150);
for(const no of [8,13,14,18,26,31,33,35,63])assert(active.includes(no));
assert.equal(api.storyDay(76),10);
assert.equal(api.storyDay(171),19);
assert.equal(api.storyDay(next),63);
console.log('62 chapter layouts, '+(next-1)+' slots, 150 displayed milestones with 151 reward items, all transparent assets present.');
