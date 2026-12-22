import { storyTaskArt } from './story-task-art/layout.js';
import { renamedDialogue } from './merge-redesign/labels.js';
import { skinText, mergeSkin, guideNotebookBase } from './merge-redesign.js';
import { resourceImage } from './resource-art.js';
const layout = {
  // 点击这个.psd, 1080 × 2340. The counter covers the bottom of the portrait.
  'watermelon-guide-portrait': [317, 271, 257, 316],
  'watermelon-guide-bubble': [586, 293, 461, 222],
  "arrow": [
    696,
    1876,
    180,
    189
  ],
  "kitchen": [850, 2080, 194, 211],
  "hammer": [
    49,
    396,
    233,
    291
  ],
  "task": [
    120,
    560,
    840,
    1330
  ],
  "close": [
    855,
    601,
    135,
    136
  ],
  "skip": [
    821,
    2135,
    213,
    106
  ],
  "continue": [
    343,
    2114,
    393,
    149
  ],
  "intro-portrait": [
    31,
    1328,
    280,
    368
  ],
  "intro-bubble": [
    337,
    1348,
    649,
    314
  ],
  "guide-01-portrait": [
    32,
    820,
    297,
    390
  ],
  "guide-01-bubble": [
    357,
    841,
    688,
    332
  ],
  "guide-02-portrait": [
    32,
    592,
    297,
    390
  ],
  "guide-02-bubble": [
    357,
    613,
    688,
    332
  ],
  "guide-03-portrait": [
    32,
    592,
    297,
    390
  ],
  "guide-03-bubble": [
    357,
    613,
    688,
    332
  ],
  "guide-04-portrait": [
    32,
    592,
    297,
    390
  ],
  "guide-04-bubble": [
    357,
    613,
    688,
    332
  ],
  "guide-05-portrait": [
    32,
    734,
    297,
    390
  ],
  "guide-05-bubble": [
    357,
    755,
    688,
    332
  ],
  "guide-06-portrait": [
    32,
    734,
    297,
    390
  ],
  "guide-06-bubble": [
    357,
    755,
    688,
    332
  ],
  "start": [
    252,
    1591,
    579,
    182
  ],
  "line-0-portrait": [
    770,
    -412,
    264,
    328
  ],
  "line-0-bubble": [
    95,
    -428,
    649,
    314
  ],
  "line-1-portrait": [
    47,
    12,
    264,
    350
  ],
  "line-1-bubble": [
    337,
    14,
    649,
    314
  ],
  "line-2-portrait": [
    47,
    465,
    264,
    348
  ],
  "line-2-bubble": [
    337,
    465,
    649,
    314
  ],
  "line-3-portrait": [
    770,
    906,
    264,
    328
  ],
  "line-3-bubble": [
    95,
    890,
    649,
    314
  ],
  "line-4-portrait": [
    47,
    1316,
    264,
    350
  ],
  "line-4-bubble": [
    337,
    1318,
    649,
    314
  ],
  "line-5-portrait": [
    770,
    1759,
    264,
    328
  ],
  "line-5-bubble": [
    95,
    1743,
    649,
    314
  ],
  "chapter2-0-bubble": [
    337,
    -1848,
    649,
    314
  ],
  "chapter2-0-portrait": [
    47,
    -1882,
    264,
    382
  ],
  "chapter2-1-bubble": [
    95,
    -1439,
    649,
    314
  ],
  "chapter2-1-portrait": [
    765,
    -1453,
    292,
    373
  ],
  "chapter2-2-bubble": [
    337,
    -968,
    649,
    314
  ],
  "chapter2-2-portrait": [
    47,
    -1002,
    264,
    382
  ],
  "chapter2-4-bubble": [
    95,
    206,
    649,
    314
  ],
  "chapter2-4-portrait": [
    765,
    192,
    292,
    373
  ],
  "chapter2-5-bubble": [
    339,
    609,
    649,
    314
  ],
  "chapter2-5-portrait": [
    46,
    625,
    264,
    328
  ],
  "chapter2-6-bubble": [
    337,
    1044,
    649,
    314
  ],
  "chapter2-6-portrait": [
    47,
    1010,
    264,
    382
  ],
  "chapter2-3": [
    0,
    -572,
    1080,
    748
  ],
  "chapter2-7": [
    0,
    1387,
    1080,
    748
  ],
  "task-02": [
    120,
    560,
    840,
    1330
  ],
  "chapter2-hammer": [
    25,
    465,
    176,
    221
  ],
  "chapter2-invite": [
    216,
    319,
    826,
    370
  ],
  "chapter2-board": [
    0,
    0,
    1080,
    2340
  ],
  "coconut-badge": [
    39,
    384,
    1024,
    453
  ],
  "starter-chest": [
    147,
    628,
    779,
    761
  ],
  "reward-guide-bubble": [
    337,
    -1848,
    649,
    314
  ],
  "starter-diamond": [
    0,
    0,
    70,
    63
  ],
  "task-03": [
    120,
    560,
    840,
    1330
  ],
  "welcome-0-bubble": [
    357,
    1313,
    688,
    332
  ],
  "welcome-0-portrait": [
    49,
    1294,
    280,
    388
  ],
  "welcome-1-bubble": [
    357,
    1598,
    688,
    332
  ],
  "welcome-1-portrait": [
    49,
    1579,
    280,
    388
  ],
  "welcome-2-bubble": [
    357,
    1598,
    688,
    332
  ],
  "welcome-2-portrait": [
    49,
    1579,
    280,
    388
  ],
  "welcome-dock": [
    201,
    2087,
    688,
    188
  ],
  "welcome-alert": [
    836,
    2069,
    69,
    71
  ],
  "welcome-hourglass": [
    744,
    2122,
    92,
    118
  ],
  "chapter3-0-bubble": [
    95,
    -247,
    649,
    314
  ],
  "chapter3-0-portrait": [
    765,
    -225,
    280,
    322
  ],
  "chapter3-1-bubble": [
    337,
    224,
    649,
    314
  ],
  "chapter3-1-portrait": [
    47,
    190,
    264,
    382
  ],
  "chapter3-2-bubble": [
    95,
    645,
    649,
    314
  ],
  "chapter3-2-portrait": [
    765,
    667,
    280,
    322
  ],
  "chapter3-3-bubble": [
    337,
    1063,
    649,
    314
  ],
  "chapter3-3-portrait": [
    47,
    1029,
    264,
    382
  ],
  "chapter3-4": [
    0,
    1401,
    1080,
    720
  ],
  "chapter3-skip": [
    821,
    2135,
    213,
    106
  ],
  "chapter3-continue": [
    343,
    2114,
    393,
    149
  ],
  "task-04": [
    73,
    560,
    887,
    1330
  ],
  "chapter4-0-bubble": [
    95,
    -4333,
    649,
    314
  ],
  "chapter4-0-portrait": [
    760,
    -4309,
    320,
    321
  ],
  "chapter4-1-bubble": [
    337,
    -3862,
    649,
    314
  ],
  "chapter4-1-portrait": [
    47,
    -3896,
    264,
    382
  ],
  "chapter4-2-bubble": [
    95,
    -3438,
    649,
    314
  ],
  "chapter4-2-portrait": [
    760,
    -3414,
    320,
    321
  ],
  "chapter4-3-bubble": [
    311,
    -3124,
    622,
    389
  ],
  "chapter4-3-portrait": [
    47,
    -2959,
    264,
    382
  ],
  "chapter4-4": [
    0,
    -2557,
    1080,
    750
  ],
  "chapter4-5-bubble": [
    337,
    -1749,
    649,
    314
  ],
  "chapter4-5-portrait": [
    47,
    -1783,
    264,
    382
  ],
  "chapter4-6-bubble": [
    95,
    -1328,
    649,
    314
  ],
  "chapter4-6-portrait": [
    760,
    -1304,
    320,
    321
  ],
  "chapter4-7-bubble": [
    95,
    -899,
    649,
    314
  ],
  "chapter4-7-portrait": [
    760,
    -875,
    320,
    321
  ],
  "chapter4-8": [
    0,
    -516,
    1080,
    744
  ],
  "chapter4-9-bubble": [
    95,
    262,
    649,
    314
  ],
  "chapter4-9-portrait": [
    760,
    286,
    320,
    321
  ],
  "chapter4-10-bubble": [
    337,
    651,
    649,
    314
  ],
  "chapter4-10-portrait": [
    47,
    617,
    264,
    382
  ],
  "chapter4-11-bubble": [
    337,
    1079,
    649,
    314
  ],
  "chapter4-11-portrait": [
    47,
    1045,
    264,
    382
  ],
  "task-05": [
    73,
    560,
    887,
    1330
  ],
  "chapter5-0-bubble": [
    337,
    266,
    649,
    314
  ],
  "chapter5-0-portrait": [
    47,
    232,
    264,
    382
  ],
  "chapter5-1-bubble": [
    95,
    688,
    649,
    314
  ],
  "chapter5-1-portrait": [
    760,
    712,
    320,
    321
  ],
  "chapter5-2-bubble": [
    337,
    1106,
    649,
    314
  ],
  "chapter5-2-portrait": [
    47,
    1072,
    264,
    382
  ],
  "chapter5-3-bubble": [
    95,
    1532,
    649,
    314
  ],
  "chapter5-3-portrait": [
    760,
    1556,
    320,
    321
  ],
  "shop-panel": [
    34,
    593,
    1046,
    1097
  ],
  "shop-refresh": [
    113,
    1162,
    872,
    80
  ],
  "shop-cash": [
    84,
    857,
    286,
    269
  ],
  "shop-energy": [
    399,
    857,
    287,
    269
  ],
  "shop-free": [
    709,
    857,
    286,
    269
  ],
  "shop-intro-bubble": [
    337,
    542,
    649,
    314
  ],
  "shop-intro-portrait": [
    47,
    508,
    264,
    382
  ],
  "shop-tutorial-bubble": [
    337,
    1386,
    649,
    314
  ],
  "shop-tutorial-portrait": [
    47,
    1352,
    264,
    382
  ],
  "shop-success": [
    137,
    595,
    798,
    208
  ],
  "shop-success-item": [
    393,
    1027,
    286,
    269
  ],
  "shop-trigger": [
    931,
    163,
    134,
    124
  ],
  "task-06": [
    120,
    560,
    840,
    1330
  ],
  "chapter6-0-bubble": [
    95,
    -658,
    649,
    314
  ],
  "chapter6-0-portrait": [
    770,
    -675,
    264,
    361
  ],
  "chapter6-1-bubble": [
    337,
    -235,
    649,
    314
  ],
  "chapter6-1-portrait": [
    47,
    -269,
    264,
    382
  ],
  "chapter6-2-bubble": [
    95,
    209,
    649,
    314
  ],
  "chapter6-2-portrait": [
    770,
    195,
    264,
    358
  ],
  "chapter6-3": [
    0,
    -987,
    1080,
    750
  ],
  "chapter6-4-bubble": [
    337,
    1399,
    649,
    314
  ],
  "chapter6-4-portrait": [
    47,
    1365,
    264,
    382
  ],
  "chapter6-5-bubble": [
    337,
    1900,
    649,
    314
  ],
  "chapter6-5-portrait": [
    47,
    1866,
    264,
    382
  ],
  "chapter6-6": [
    0,
    708,
    1080,
    750
  ],
  "chapter6-7-bubble": [
    95,
    3040,
    649,
    314
  ],
  "chapter6-7-portrait": [
    770,
    3047,
    264,
    337
  ]
}

// Reuse the white-shirt portrait exported from the chapter 3 PSD in early dialogue.
const jieNiPortrait = 'chapter3-1-portrait'
const earlierJieNiPortraits = new Set([
  'intro-portrait',
  ...Array.from({length: 6}, (_, index) => `guide-0${index + 1}-portrait`),
])
const art = new Map()
if (typeof Image === 'function') {
  for (const name of Object.keys(layout)) {
    if (earlierJieNiPortraits.has(name)) continue
    const image = new Image()
    const extension = name === 'kitchen' || name.startsWith('watermelon-guide-') ? 'png' : 'webp'
    const version = name.startsWith('line-') ? '?v=story04-66' : /^chapter6-\d+-portrait$/.test(name) ? '?v=story10-69' : /^shop-(cash|energy|free|success-item)$/.test(name) ? '?v=pieces-88' : ''
    image.__bootSrc = renamedDialogue[name]?.body
      ? new URL('./onboarding-art/task-guide-blank.webp', import.meta.url).href
      : renamedDialogue[name]
      ? new URL(`./merge-redesign/${name}.png`, import.meta.url).href
      : new URL(`./onboarding-art/${name}.${extension}${version}`, import.meta.url).href
    art.set(name, image)
  }
}

export function onboardingArtImages() {
  return [...art.values()]
}
export const storyFontReady = typeof FontFace === 'function'
  ? new FontFace('975 Maru', `url(${new URL('./onboarding-art/975MaruSC-Medium.ttf', import.meta.url).href})`)
    .load().then(face => document.fonts.add(face)).catch(console.error)
  : Promise.resolve();

export const cleaningMs = 2000
export const storyLineCount = 6

export function designBox(frame, x, y, w, h) {
  const scale = Math.min(frame.w / 1080, frame.h / 2340)
  return { x: (frame.w - 1080 * scale) / 2 + x * scale, y: (frame.h - 2340 * scale) / 2 + y * scale, w: w * scale, h: h * scale }
}

export function onboardingBox(frame, name) {
  return designBox(frame, ...layout[name])
}

export function onboardingImage(name) {
  const image = art.get(earlierJieNiPortraits.has(name) ? jieNiPortrait : name)
  return image?.naturalWidth ? image : null
}

export function paintOnboarding(ctx, frame, name, box = onboardingBox(frame, name)) {
  const image = onboardingImage(name)
  if (!image) return
  if (earlierJieNiPortraits.has(name)) {
    const scale = Math.min(box.w / image.naturalWidth, box.h / image.naturalHeight)
    const w = image.naturalWidth * scale
    const h = image.naturalHeight * scale
    ctx.drawImage(image, box.x + (box.w - w) / 2, box.y + box.h - h, w, h)
  } else {
    ctx.drawImage(image, box.x, box.y, box.w, box.h);
  }
  const label = renamedDialogue[name];
  if (!label) return;
  if (label.lines) {
    label.lines.forEach((line, index) => {
      skinText(ctx, line, box.x + label.x * box.w, box.y + label.y * box.h + index * box.w * .098,
        label.size * box.w, '#39669b');
    });
  } else {
    skinText(ctx, '姐妮', box.x + label.x * box.w, box.y + label.y * box.h, label.size * box.w, '#fff');
    label.body?.forEach((line, index) => {
      skinText(ctx, line, box.x + box.w * .523, box.y + box.h * .464 + index * box.w * .098,
        box.w * .0785, '#3e6ba3');
    });
  }
}

export function shadeOnboarding(ctx, frame, opacity = .6) {
  ctx.fillStyle = `rgba(0,0,0,${opacity})`
  ctx.fillRect(0, 0, frame.w, frame.h)
}

function label(ctx, frame, value, x, y, size, color, outline, maxWidth = 600) {
  const box = designBox(frame, x, y, maxWidth, 0)
  ctx.font = `${size * box.w / maxWidth}px "975 Maru", sans-serif`
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.lineJoin = 'round'
  if (outline) {
    ctx.strokeStyle = outline
    ctx.lineWidth = size * box.w / maxWidth * .12
    ctx.strokeText(value, box.x, box.y, box.w)
  }
  ctx.fillStyle = color
  ctx.fillText(value, box.x, box.y, box.w)
}

function easeBetween(from, to, progress) {
  const t = Math.max(0, Math.min(1, progress))
  return from + (to - from) * (1 - Math.cos(Math.PI * t)) / 2
}

function popScale(elapsed, keys) {
  for (let i = 1; i < keys.length; i++) {
    const [end, to] = keys[i]
    if (elapsed <= end) {
      const [start, from] = keys[i - 1]
      return easeBetween(from, to, (elapsed - start) / (end - start))
    }
  }
  return 1
}

function around(ctx, x, y, scale, draw) {
  if (scale <= 0) return
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.translate(-x, -y)
  draw()
  ctx.restore()
}

const bubbleKeys = [[0, 0], [210, 1.08], [345, 1]]
const taskFrameMs = 1000/24
export const hainanTaskEntryMs = 14*taskFrameMs
export const hainanTaskCloseMs = 13*taskFrameMs
export const hainanTaskPressMs = 6*taskFrameMs


export function drawOnboardingDialogue(ctx, frame, name, elapsed, shiftedY, drawPortrait) {
  const portrait = name + '-portrait'
  const bubble = name + '-bubble'
  const portraitLayout = layout[portrait]
  const bubbleLayout = layout[bubble]
  const shift = shiftedY == null ? 0 : shiftedY - Math.min(portraitLayout[1], bubbleLayout[1])
  const box = ([x, y, w, h]) => {
    if (name !== 'watermelon-guide') return designBox(frame, x, y + shift, w, h)
    const notebook = frame.hammer
    const scale = notebook.w / guideNotebookBase.w
    return {
      x: notebook.x + (x - guideNotebookBase.x) * scale,
      y: notebook.y + (y - guideNotebookBase.y) * scale,
      w: w * scale,
      h: h * scale,
    }
  }
  const face = box(portraitLayout)
  const panel = box(bubbleLayout)
  const facesLeft = face.x > panel.x
  around(ctx, face.x + face.w * (facesLeft ? .54 : .53), face.y + face.h,
    1 - (1 - Math.max(0, Math.min(1, elapsed / 220))) ** 3,
    () => {
      if (!drawPortrait?.(face)) paintOnboarding(ctx, frame, portrait, face)
    })
  const facingEdge = facesLeft ? face.x + face.w * .08 : face.x + face.w * .96
  around(ctx, facingEdge, panel.y + panel.h * .59, popScale(elapsed - 165, bubbleKeys),
    () => paintOnboarding(ctx, frame, bubble, panel))
}

const taskImages = new Map()
let taskArtPromise
export function loadStoryTaskArt() {
  taskArtPromise ??= Promise.all([...Object.keys(storyTaskArt), ...'0123456789'].map(async key=>{
    const image=new Image();
    const src=new URL(`./story-task-art/${key}.webp`,import.meta.url).href;
    image.__bootSrc=src;
    taskImages.set(key,image);
    for(let attempt=0;attempt<3;attempt++){
      image.src=attempt?src+'?retry='+attempt:src;
      await new Promise(resolve=>{
        if(image.complete&&image.naturalWidth)return resolve();
        const finish=()=>{image.removeEventListener('load',finish);image.removeEventListener('error',finish);clearTimeout(timer);resolve();};
        const timer=setTimeout(finish,20000);
        image.addEventListener('load',finish);
        image.addEventListener('error',finish);
      });
      if(image.naturalWidth)break;
    }
  }));
  return taskArtPromise;
}
function paintTaskArt(ctx,frame,key,bounds=storyTaskArt[key]){
  const image=taskImages.get(key);
  if(!image?.naturalWidth)return;
  const box=designBox(frame,...bounds);
  ctx.drawImage(image,box.x,box.y,box.w,box.h);
}
function sampleTaskCurve(frame,keys){
  for(let i=1;i<keys.length;i++){
    const [end,to]=keys[i];
    if(frame<=end){
      const [start,from]=keys[i-1];
      const progress=Math.max(0,(frame-start)/(end-start));
      return from+(to-from)*progress;
    }
  }
  return keys.at(-1)[1];
}
const taskMotion = {
  clipboard:[[0,0],[5,1.17],[10,.90],[14,1]],
  card:[[0,0],[5,1.10],[9,1]],
  xp:[[3,0],[6,1.10],[8,1]],
  start:[[4,0],[7,1.12],[9,.89],[12,1]],
  reward:[[4,0],[8,1.12],[12,1]],
  calendarY:[[0,357.076],[4,0]],
  dim:[[0,0],[7,.8]],
  press:[[0,1],[2,.78],[4,1.05],[6,1]],
};
export function storyButtonPressScale(elapsed) {
  return elapsed == null ? 1 : sampleTaskCurve(Math.max(0, elapsed / taskFrameMs), taskMotion.press)
}

function paintStoryButton(ctx, frame, key, press) {
  const pressElapsed = press?.key === key ? press.elapsed : null
  const { x, y, w, h } = onboardingBox(frame, key)
  around(ctx, x + w / 2, y + h / 2, storyButtonPressScale(pressElapsed),
    () => paintOnboarding(ctx, frame, key))
}

const otherTaskGuests={s2:6,s3:8,s4:1,s5:1,s6:5};

export function hainanTaskControlBox(frame,key){
  return designBox(frame,...storyTaskArt[key]);
}

function paintTaskGuest(ctx,frame,taskId){
  const guest=otherTaskGuests[taskId];
  if(guest==null){paintTaskArt(ctx,frame,'dad');return;}
  const sprite=mergeSkin.get('guest-'+guest);
  if(!sprite?.naturalWidth)return;
  const box=designBox(frame,...storyTaskArt.dad);
  const radius=box.w*.48;
  const midX=box.x+box.w*.5;
  const midY=box.y+box.h-radius;
  ctx.save();
  ctx.fillStyle='#fff0bd';
  ctx.beginPath();
  ctx.arc(midX,midY,radius,0,Math.PI*2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(midX-radius,midY);
  ctx.arc(midX,midY,radius,Math.PI,0,true);
  ctx.lineTo(midX+radius,box.y);
  ctx.lineTo(midX-radius,box.y);
  ctx.closePath();
  ctx.clip();
  const scale=Math.max(box.w/sprite.naturalWidth,box.h/sprite.naturalHeight);
  ctx.drawImage(sprite,midX-sprite.naturalWidth*scale/2,box.y,sprite.naturalWidth*scale,sprite.naturalHeight*scale);
  ctx.restore();
}

function drawLoginDigits(ctx,frame,days){
  const images=String(days).split('').map(digit=>taskImages.get(digit));
  if(images.some(image=>!image?.naturalWidth))return;
  const box=designBox(frame,91,2134,142,90);
  const gap=box.w*.055;
  const ratios=images.map(image=>image.naturalWidth/image.naturalHeight);
  const height=Math.min(box.h,(box.w-gap*(images.length-1))/ratios.reduce((sum,ratio)=>sum+ratio,0));
  if(height<=0)return;
  let x=box.x+(box.w-ratios.reduce((width,ratio)=>width+ratio*height,0)-gap*(images.length-1))/2;
  for(const [index,image] of images.entries()){
    const width=ratios[index]*height;
    ctx.drawImage(image,x,box.y+(box.h-height)/2,width,height);
    x+=width+gap;
  }
}

// 点击关闭 in 剧情.aep, expressed in composition frames.
const taskCloseMotion = {
  clipboard:[[0,1],[1,1],[3,.95],[8,1.17],[13,0]],
  card:[[0,1],[3,1],[7,1.45],[10,0]],
  xp:[[0,1],[2,1],[5,1.56],[9,0]],
  start:[[0,1],[4,1.39],[7,0]],
  calendarY:[[0,0],[5,460]],
  dim:[[0,.8],[11,0]],
};
// Mask the PSD's full gold layer at the green dividers between consecutive slots.
const progressEdges=[0,97,205,313,421,529,637,759];
function paintTaskProgress(ctx,frame,taskNo,completed){
  paintTaskArt(ctx,frame,'track');
  const pageStart=Math.floor((taskNo-1)/7)*7;
  const current=taskNo-pageStart-1;
  const count=Math.max(0,Math.min(completed-pageStart,7));
  const [x,y,,h]=storyTaskArt.fill;
  const fill=(from,to,opacity)=>{
    const mask=designBox(frame,x+progressEdges[from],y,progressEdges[to]-progressEdges[from],h);
    ctx.save();
    ctx.globalAlpha*=opacity;
    ctx.beginPath();
    ctx.rect(mask.x,mask.y,mask.w,mask.h);
    ctx.clip();
    paintTaskArt(ctx,frame,'fill');
    ctx.restore();
  };
  if(count)fill(0,count,1);
  if(current>=count)fill(current,current+1,.6);
}

function paintTaskMilestone(ctx,frame,slot,paintBeachBall){
  const beachBall=slot===4;
  paintTaskArt(ctx,frame,'reward',beachBall?[545,1987,173,158]:storyTaskArt.reward);
  if(beachBall){
    paintBeachBall(designBox(frame,571,2013,121,81));
  }else{
    paintTaskArt(ctx,frame,'chest-shadow');
    const chest=resourceImage('red-chest');
    const box=designBox(frame,906,2006,106,95);
    if(chest)ctx.drawImage(chest,box.x,box.y,box.w,box.h);
  }
}

export function drawHainanTask(ctx,frame,title,fee,elapsed,taskId,days,completed,xp,pressElapsed,closeElapsed,paintBeachBall){
  const closing = closeElapsed != null;
  const motion = closing ? taskCloseMotion : taskMotion;
  const tick = Math.max(0,(closing ? closeElapsed : elapsed)/taskFrameMs);
  const animate=(keys,x,y,paint)=>{
    const scale=sampleTaskCurve(tick,keys);
    if(scale<=0)return;
    const point=designBox(frame,x,y,0,0);
    if (closing && keys.length >= 3) {
      const peak = keys.at(-2)[0], end = keys.at(-1)[0];
      const blur = Math.max(0, (tick-peak)/(end-peak));
      if (blur > 0) {
        ctx.save();
        ctx.globalAlpha *= .12;
        for (let i=3;i>0;i--) around(ctx,point.x,point.y,scale*(1+i*.045*blur),paint);
        ctx.restore();
      }
    }
    around(ctx,point.x,point.y,scale,paint);
  };
  shadeOnboarding(ctx,frame,sampleTaskCurve(tick,motion.dim));
  const board = ()=>{
    paintTaskArt(ctx,frame,'clipboard');
    paintTaskArt(ctx,frame,'close');
  };
  const contents = ()=>{
    animate(motion.card,540,911.475,()=>{
      paintTaskArt(ctx,frame,'card');
      paintTaskGuest(ctx,frame,taskId);
      label(ctx,frame,title,650,914,60,'#a94f2c',null,435);
    });
    animate(motion.xp,553.998,1225.992,()=>{
      if(taskId!=='s4'){
        paintTaskArt(ctx,frame,'xp');
        return;
      }
      paintTaskArt(ctx,frame,'task-slot');
      paintTaskArt(ctx,frame,'task-slot',[553,1132,235,237]);
      paintBeachBall(designBox(frame,327,1196,158,106));
      paintTaskArt(ctx,frame,'task-xp');
      label(ctx,frame,'1',486,1320,43,'#241811',null,60);
      label(ctx,frame,String(xp),743,1320,43,'#241811',null,75);
    });
    animate(motion.start,540,1501.783,()=>{
      const anchor=designBox(frame,540,1513,0,0);
      const scale=storyButtonPressScale(pressElapsed);
      around(ctx,anchor.x,anchor.y,scale,()=>{
        paintTaskArt(ctx,frame,'start');
        paintTaskArt(ctx,frame,'start-coin');
        const price=String(fee);
        const x=price.length>2 ? 692+17*(price.length-2) : 692;
        skinText(ctx,price,designBox(frame,x,0,0,0).x,designBox(frame,0,1509,0,0).y,designBox(frame,0,0,80,0).w,'#fff6e4','#864418');
      });
    });
  };
  animate(motion.clipboard,540,1170,()=>{board(); if(!closing)contents();});
  if(closing)contents();
  ctx.save();
  ctx.translate(0,designBox(frame,0,0,0,sampleTaskCurve(tick,motion.calendarY)).h);
  const taskNo=Number(taskId.slice(1))||1;
  paintTaskProgress(ctx,frame,taskNo,completed);
  paintTaskArt(ctx,frame,'calendar');
  drawLoginDigits(ctx,frame,days);
  for(const slot of taskNo<=7?[4,7]:[]){
    const paint=()=>paintTaskMilestone(ctx,frame,slot,paintBeachBall);
    if(closing)paint();
    else animate(motion.reward,slot===4?631:956,2140,paint);
  }
  ctx.restore();
}

const storyRowGap = 60

function storyRows(prefix, count, startY, illustrationScale = 1) {
  let y = startY
  return Array.from({ length: count }, (_, index) => {
    const key = `${prefix}-${index}`
    const illustration = layout[key]
    let height = illustration ? illustration[3] * illustrationScale : 0
    if (!illustration) {
      const [, portraitY, , portraitHeight] = layout[key + '-portrait']
      const [, bubbleY, , bubbleHeight] = layout[key + '-bubble']
      height = Math.max(portraitY + portraitHeight, bubbleY + bubbleHeight) - Math.min(portraitY, bubbleY)
    }
    const row = { key, y, height, illustration }
    y += height + storyRowGap
    return row
  })
}

function storyScroll(rows, count, bottom) {
  const row = rows[count - 1]
  return row ? Math.max(0, row.y + row.height - bottom) : 0
}

// 01.psd / 04: the first row starts above the canvas. Keep the original spacing
// during the scroll and settle the last five rows at their PSD positions.
const openingShift = 328 - Math.min(layout['line-0-portrait'][1], layout['line-0-bubble'][1])
const openingStoryRows = storyRows('line', storyLineCount, 328).map(row => ({
  ...row, y: openingShift + Math.min(layout[row.key + '-portrait'][1], layout[row.key + '-bubble'][1])
}))
const lastOpeningRow = openingStoryRows.at(-1)
const openingBottom = lastOpeningRow.y + lastOpeningRow.height - openingShift

export function drawHainanStory(ctx, frame, count, elapsed, press) {
  shadeOnboarding(ctx, frame)
  const visible = Math.min(count, storyLineCount)
  const progress = 1 - (1 - Math.max(0, Math.min(1, elapsed / 300))) ** 3
  const previous = storyScroll(openingStoryRows, visible - 1, openingBottom)
  const offset = previous + (storyScroll(openingStoryRows, visible, openingBottom) - previous) * progress
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, frame.w, onboardingBox(frame, 'continue').y)
  ctx.clip()
  for (let index = 0; index < visible; index++) {
    const { key, y } = openingStoryRows[index]
    const newest = index === visible - 1 && count <= storyLineCount
    drawOnboardingDialogue(ctx, frame, key, newest ? elapsed : Infinity, y - offset)
  }
  ctx.restore()
  paintStoryButton(ctx, frame, 'skip', press)
  if (count >= storyLineCount) paintStoryButton(ctx, frame, 'continue', press)
  else label(ctx, frame, '点击任意位置继续', 540, 2190, 41, '#fff')
}

export function drawCleaning(ctx, frame, elapsed) {
  const progress = Math.min(1, elapsed / cleaningMs)
  shadeOnboarding(ctx, frame, .6 * Math.max(0, 1 - progress * 7))
  const path = designBox(frame, 565, 1190, 250, 0)
  const sweep = Math.min(1, progress / .8)
  const x = path.x + Math.sin(sweep * Math.PI * 4) * path.w * .32
  const y = path.y + sweep * path.w * .24
  const unit = path.w / 250
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(unit, unit)
  for (let index = 0; index < 9; index++) {
    const age = (sweep * 4 + index * .17) % 1
    ctx.globalAlpha = .33 * (1 - age) * Math.sin(sweep * Math.PI)
    ctx.fillStyle = '#fff4d8'
    ctx.beginPath()
    ctx.ellipse((index - 4) * 15 - age * 28, -age * 47, 11 + age * 12, 6 + age * 7, 0, 0, 2 * Math.PI)
    ctx.fill()
  }
  ctx.globalAlpha = Math.min(1, progress * 10, (1 - sweep) * 9)
  ctx.rotate(.3 * Math.cos(sweep * Math.PI * 4))
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#955339'
  ctx.lineWidth = 10
  ctx.beginPath()
  ctx.moveTo(43, -109)
  ctx.lineTo(0, -12)
  ctx.stroke()
  ctx.fillStyle = '#dea04b'
  ctx.beginPath()
  ctx.moveTo(-11, -17)
  ctx.lineTo(12, -12)
  ctx.lineTo(27, 23)
  ctx.quadraticCurveTo(0, 34, -32, 18)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#f4cb7e'
  ctx.lineWidth = 3
  for (let index = -2; index <= 2; index++) {
    ctx.beginPath()
    ctx.moveTo(index * 4, -9)
    ctx.lineTo(index * 9, 19)
    ctx.stroke()
  }
  ctx.restore()
  if (progress < .72) return
  ctx.save()
  ctx.globalAlpha = Math.sin((progress - .72) / .28 * Math.PI)
  label(ctx, frame, '✦', 518, 1210, 49, '#fffef0', '#e3c890')
  label(ctx, frame, '✦', 642, 1260, 35, '#fffef0', '#e3c890')
  ctx.restore()
}

export const chapterTwoSteps = 8

export const chapterThreeSteps = 5
const chapterTwoRows = storyRows('chapter2', chapterTwoSteps, 310)
const chapterThreeRows = storyRows('chapter3', chapterThreeSteps, 310)

export const chapterFourSteps = 12
const chapterFourRows = storyRows('chapter4', chapterFourSteps, 310)

export const chapterFiveSteps = 4
const chapterFiveRows = storyRows('chapter5', chapterFiveSteps, 310)

export const chapterSixSteps = 8
const chapterSixRows = storyRows('chapter6', chapterSixSteps, 310)

export function drawChapterStory(ctx, frame, count, elapsed, taskId, press) {
  const designWidth = designBox(frame, 0, 0, 1080, 0).w
  const illustrationScale = frame.w / designWidth
  const baseRows = {s2:chapterTwoRows,s3:chapterThreeRows,s4:chapterFourRows,s5:chapterFiveRows,s6:chapterSixRows}[taskId]
  const rows = illustrationScale > 1.001 && baseRows.some(row => row.illustration)
    ? storyRows(`chapter${taskId.slice(1)}`, baseRows.length, 310, illustrationScale)
    : baseRows
  const steps = rows.length
  const useNewButtons = taskId !== 's2'
  shadeOnboarding(ctx, frame)
  const shown = Math.min(count, steps)
  const progress = easeBetween(0, 1, elapsed / 380)
  const previous = storyScroll(rows, shown - 1, 2100)
  const current = storyScroll(rows, shown, 2100)
  const offset = count > steps ? current : previous + (current - previous) * progress
  ctx.save()
  const clip = designBox(frame, 0, 0, 1080, 2120)
  ctx.beginPath()
  ctx.rect(0, 0, frame.w, clip.y + clip.h)
  ctx.clip()
  for (let index = 0; index < shown; index++) {
    const row = rows[index]
    const { key, height, illustration } = row
    const newest = index === shown - 1 && count <= steps
    const y = row.y - offset
    if (illustration) {
      ctx.save()
      ctx.globalAlpha = newest ? progress : 1
      const box = designBox(frame, 0, y + (newest ? 380 * (1 - progress) : 0), 1080, height)
      paintOnboarding(ctx, frame, key, { ...box, x: 0, w: frame.w })
      ctx.restore()
    } else drawOnboardingDialogue(ctx, frame, key, newest ? elapsed : Infinity, y)
  }
  ctx.restore()
  paintStoryButton(ctx, frame, useNewButtons ? 'chapter3-skip' : 'skip', press)
  if (count > steps) paintStoryButton(ctx, frame, useNewButtons ? 'chapter3-continue' : 'continue', press)
  else label(ctx, frame, '点击任意位置继续', 540, 2190, 41, '#fff')
}

export function drawRewardDialogue(ctx, frame, stage, targetCell) {
  const shift = targetCell ? (targetCell.y > frame.h * .54 ? 640 : 1590) : 740
  const face = onboardingBox(frame, 'guide-05-portrait')
  const target = designBox(frame, 32, shift, 1013, 390)
  paintOnboarding(ctx, frame, 'guide-05-portrait', {...face, y:target.y})
  paintOnboarding(ctx, frame, 'reward-guide-bubble', designBox(frame,357,shift+21,688,332))
  const lines = {
    welcome: ['让我们看看里面有什么！'],
    teaProduce: ['有了新的母棋！点击看看','它能产出什么！'],
    teaDetails: ['点击详情，了解下！'],
    claim: ['耶！我们得到了新的','母棋！放到棋盘中吧！'],
    merge: ['我们合成看看有什么变','化！'],
    produce: ['母棋升级啦！让我们看看','有什么变化！'],
  }[stage]
  lines.forEach((line,index)=>label(ctx,frame,line,716,shift+172+63*index,53,'#3768a4',null,610))
}


