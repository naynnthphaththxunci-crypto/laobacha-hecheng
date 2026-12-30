import { storyDay, storyDayLayout } from './story-days.js';
import { storyTaskArt } from './story-task-art/layout.js';
import { renamedDialogue } from './merge-redesign/labels.js';
import { skinText, guideNotebookBase } from './merge-redesign.js';
// Pixel coordinates in the 1080 × 2340 story and tutorial PSDs.
const layout = {
  "watermelon-guide-portrait": [317, 271, 257, 316],
  "watermelon-guide-bubble": [586, 293, 461, 222],
  "arrow": [696, 1876, 180, 189],
  "kitchen": [850, 2080, 194, 211],
  "shop-intro-bubble": [337, 542, 649, 314],
  "shop-intro-portrait": [47, 508, 264, 382],
  "shop-tutorial-bubble": [338, 1350, 648, 310],
  "shop-tutorial-portrait": [45, 1331, 269, 395],
  "shop-tutorial-spotlight": [628, 1085, 438, 263],
  "shop-success": [137, 595, 798, 208],
  "shop-success-item": [393, 1027, 286, 269],
  "line-0-bubble": [95, -1412, 649, 311],
  "line-0-portrait": [767, -1441, 269, 405],
  "line-illustration": [0, -984, 1080, 723],
  "line-1-bubble": [338, -187, 648, 310],
  "line-1-portrait": [45, -206, 269, 395],
  "line-2-bubble": [338, 295, 648, 310],
  "line-2-portrait": [45, 276, 269, 395],
  "line-3-bubble": [95, 776, 649, 311],
  "line-3-portrait": [767, 746, 269, 406],
  "line-4-bubble": [338, 1238, 648, 310],
  "line-4-portrait": [45, 1219, 269, 395],
  "line-5-bubble": [95, 1690, 649, 311],
  "line-5-portrait": [767, 1654, 269, 412],
  "continue": [343, 2114, 393, 149],
  "skip": [821, 2135, 213, 106],
  "chapter2-0-bubble": [95, -1170, 649, 311],
  "chapter2-0-portrait": [767, -1187, 269, 393],
  "chapter2-1-bubble": [338, -711, 648, 310],
  "chapter2-1-portrait": [45, -733, 269, 398],
  "chapter2-2-bubble": [95, -240, 649, 311],
  "chapter2-2-portrait": [767, -270, 269, 406],
  "chapter2-3": [0, 145, 1080, 723],
  "chapter2-4-bubble": [338, 948, 648, 310],
  "chapter2-4-portrait": [45, 926, 269, 398],
  "chapter2-5-bubble": [338, 1410, 648, 310],
  "chapter2-5-portrait": [45, 1433, 269, 353],
  "chapter2-6": [0, 1776, 1080, 723],
  "chapter3-0-bubble": [338, -613, 648, 310],
  "chapter3-0-portrait": [45, -635, 269, 398],
  "chapter3-1-bubble": [95, -132, 649, 311],
  "chapter3-1-portrait": [767, -150, 269, 394],
  "chapter3-2-bubble": [338, 327, 648, 310],
  "chapter3-2-portrait": [45, 305, 269, 398],
  "chapter3-3-bubble": [95, 779, 649, 311],
  "chapter3-3-portrait": [767, 761, 269, 394],
  "chapter3-4-bubble": [338, 1236, 648, 310],
  "chapter3-4-portrait": [45, 1267, 269, 345],
  "chapter3-5-bubble": [95, 1714, 649, 311],
  "chapter3-5-portrait": [767, 1696, 269, 394],
  "chapter4-0-bubble": [96, -446, 649, 311],
  "chapter4-0-portrait": [767, -413, 269, 343],
  "chapter4-1-bubble": [338, -8, 648, 310],
  "chapter4-1-portrait": [45, -30, 269, 398],
  "chapter4-2-bubble": [96, 447, 649, 311],
  "chapter4-2-portrait": [767, 480, 269, 343],
  "chapter4-3-bubble": [338, 906, 648, 310],
  "chapter4-3-portrait": [45, 884, 269, 398],
  "chapter4-4": [0, 1298, 1080, 723],
  "chapter5-0-bubble": [96, -1303, 649, 311],
  "chapter5-0-portrait": [767, -1307, 269, 380],
  "chapter5-1-bubble": [338, -865, 648, 310],
  "chapter5-1-portrait": [45, -887, 269, 398],
  "chapter5-2": [0, -506, 1080, 723],
  "chapter5-3-bubble": [338, 269, 648, 310],
  "chapter5-3-portrait": [45, 269, 269, 376],
  "chapter5-4-bubble": [96, 707, 649, 311],
  "chapter5-4-portrait": [767, 702, 269, 381],
  "chapter5-5": [0, 1092, 1080, 723],
  "chapter5-6-bubble": [338, 1865, 648, 310],
  "chapter5-6-portrait": [45, 1852, 269, 389],
  "chapter6-0-bubble": [96, -560, 649, 311],
  "chapter6-0-portrait": [767, -564, 269, 380],
  "chapter6-1-bubble": [338, -122, 648, 310],
  "chapter6-1-portrait": [45, -144, 269, 398],
  "chapter6-2-bubble": [96, 330, 649, 311],
  "chapter6-2-portrait": [767, 326, 269, 380],
  "chapter6-3-bubble": [338, 768, 648, 310],
  "chapter6-3-portrait": [45, 746, 269, 398],
  "chapter6-4-bubble": [96, 1236, 649, 311],
  "chapter6-4-portrait": [767, 1232, 269, 380],
  "chapter6-5-bubble": [345, 1642, 641, 381],
  "chapter6-5-portrait": [45, 1816, 269, 391],
  "chapter7-0-bubble": [96, -1166, 649, 311],
  "chapter7-0-portrait": [767, -1202, 269, 412],
  "chapter7-1-bubble": [338, -728, 648, 310],
  "chapter7-1-portrait": [45, -728, 269, 376],
  "chapter7-2-bubble": [96, -291, 649, 311],
  "chapter7-2-portrait": [767, -327, 269, 412],
  "chapter7-3-bubble": [96, 167, 649, 311],
  "chapter7-3-portrait": [767, 131, 269, 412],
  "chapter7-4-bubble": [338, 596, 648, 310],
  "chapter7-4-portrait": [45, 619, 269, 353],
  "chapter7-5": [0, 935, 1080, 723],
  "chapter7-6-bubble": [96, 1702, 649, 311],
  "chapter7-6-portrait": [767, 1666, 269, 412],
  "chapter8-0": [0, 31, 1080, 723],
  "chapter8-1-bubble": [338, 781, 648, 310],
  "chapter8-1-portrait": [45, 781, 269, 376],
  "chapter8-2-bubble": [338, 1226, 648, 310],
  "chapter8-2-portrait": [45, 1226, 269, 376],
  "chapter8-3-bubble": [96, 1702, 649, 311],
  "chapter8-3-portrait": [767, 1681, 269, 397],
  "chapter8-4-bubble": [338, 2220, 648, 310],
  "chapter8-4-portrait": [45, 2218, 269, 378],
  "chapter8-5-bubble": [96, 2692, 649, 311],
  "chapter8-5-portrait": [767, 2671, 269, 397],
  "chapter8-6-bubble": [338, 3134, 648, 310],
  "chapter8-6-portrait": [45, 3131, 269, 379],
  "chapter8-7-bubble": [96, 3611, 649, 311],
  "chapter8-7-portrait": [767, 3590, 269, 397],
  "chapter9-0-bubble": [338, -239, 648, 310],
  "chapter9-0-portrait": [45, -258, 269, 395],
  "chapter9-1-bubble": [96, 222, 649, 311],
  "chapter9-1-portrait": [767, 201, 269, 397],
  "chapter9-2-bubble": [338, 667, 648, 310],
  "chapter9-2-portrait": [45, 648, 269, 395],
  "chapter9-3-bubble": [96, 1128, 649, 311],
  "chapter9-3-portrait": [767, 1107, 269, 397],
  "chapter9-4-bubble": [96, 1587, 649, 311],
  "chapter9-4-portrait": [767, 1566, 269, 397],
  "chapter9-5-bubble": [338, 2032, 648, 310],
  "chapter9-5-portrait": [45, 2017, 269, 391],
  "chapter10-0-bubble": [95, 48, 649, 311],
  "chapter10-0-portrait": [767, 42, 269, 382],
  "chapter10-1-bubble": [338, 485, 648, 310],
  "chapter10-1-portrait": [45, 460, 269, 401],
  "chapter10-2-bubble": [95, 942, 649, 311],
  "chapter10-2-portrait": [767, 911, 269, 407],
  "chapter10-3-bubble": [338, 1379, 648, 310],
  "chapter10-3-portrait": [45, 1360, 269, 395],
  "chapter10-4-bubble": [95, 1860, 649, 311],
  "chapter10-4-portrait": [767, 1829, 269, 407],
  "chapter10-5-bubble": [95, 2330, 649, 311],
  "chapter10-5-portrait": [767, 2299, 269, 407],
  "chapter10-6-bubble": [338, 2752, 648, 310],
  "chapter10-6-portrait": [45, 2734, 269, 394],
  "chapter11-0-bubble": [95, -1147, 649, 311],
  "chapter11-0-portrait": [767, -1178, 269, 407],
  "chapter11-1-bubble": [95, -652, 649, 311],
  "chapter11-1-portrait": [767, -658, 269, 382],
  "chapter11-2-bubble": [95, -174, 649, 311],
  "chapter11-2-portrait": [767, -205, 269, 407],
  "chapter11-3-bubble": [95, 285, 649, 311],
  "chapter11-3-portrait": [767, 254, 269, 407],
  "chapter11-4-bubble": [338, 744, 648, 310],
  "chapter11-4-portrait": [45, 744, 269, 376],
  "chapter11-5-bubble": [95, 1189, 649, 311],
  "chapter11-5-portrait": [767, 1158, 269, 407],
  "chapter11-6-bubble": [338, 1632, 648, 310],
  "chapter11-6-portrait": [45, 1613, 269, 395],
  "chapter12-0-bubble": [95, -302, 649, 311],
  "chapter12-0-portrait": [767, -308, 269, 382],
  "chapter12-1": [0, 93, 1080, 723],
  "chapter12-2-bubble": [338, 885, 648, 310],
  "chapter12-2-portrait": [45, 878, 269, 383],
  "chapter12-3-bubble": [338, 1343, 648, 310],
  "chapter12-3-portrait": [45, 1366, 269, 353],
  "chapter12-4-bubble": [95, 1788, 649, 311],
  "chapter12-4-portrait": [767, 1782, 269, 382],
  "chapter13-0-bubble": [338, -1407, 648, 310],
  "chapter13-0-portrait": [45, -1407, 269, 376],
  "chapter13-1-bubble": [338, -956, 648, 310],
  "chapter13-1-portrait": [45, -956, 269, 376],
  "chapter13-2": [0, -603, 1080, 723],
  "chapter13-3-bubble": [96, 186, 649, 311],
  "chapter13-3-portrait": [740, 176, 296, 386],
  "chapter13-4-bubble": [338, 677, 648, 310],
  "chapter13-4-portrait": [45, 701, 269, 352],
  "chapter13-5": [0, 998, 1080, 723],
  "chapter13-6-bubble": [338, 1785, 648, 310],
  "chapter13-6-portrait": [45, 1809, 269, 352],
  "chapter14-0-bubble": [338, -935, 648, 310],
  "chapter14-0-portrait": [45, -954, 269, 395],
  "chapter14-1-bubble": [95, 105, 649, 311],
  "chapter14-1-portrait": [767, 75, 269, 406],
  "chapter14-2-bubble": [338, 538, 648, 310],
  "chapter14-2-portrait": [45, 519, 269, 395],
  "chapter14-3-bubble": [95, 983, 649, 311],
  "chapter14-3-portrait": [767, 953, 269, 406],
  "chapter14-4-bubble": [95, 1435, 649, 311],
  "chapter14-4-portrait": [767, 1405, 269, 406],
  "chapter14-5-bubble": [338, 1875, 648, 310],
  "chapter14-5-portrait": [45, 1853, 269, 398],
  "chapter14-6-bubble": [338, 2317, 648, 310],
  "chapter14-6-portrait": [45, 2340, 269, 353],
  "intro-bubble": [338, 1347, 648, 310],
  "intro-portrait": [45, 1328, 269, 395],
  "guide-01-bubble": [338, 839, 648, 310],
  "guide-01-portrait": [45, 820, 269, 395],
  "guide-02-bubble": [338, 611, 648, 310],
  "guide-02-portrait": [45, 592, 269, 395],
  "guide-03-bubble": [338, 611, 648, 310],
  "guide-03-portrait": [45, 592, 269, 395],
  "guide-upgrade-bubble": [338, 611, 648, 310],
  "guide-upgrade-portrait": [45, 592, 269, 395],
  "guide-04-bubble": [338, 611, 648, 310],
  "guide-04-portrait": [45, 592, 269, 395],
  "guide-05-bubble": [338, 753, 648, 310],
  "guide-05-portrait": [45, 734, 269, 395],
  "guide-06-bubble": [338, 753, 648, 310],
  "guide-06-portrait": [45, 734, 269, 395],
  "reward-claim-bubble": [338, 744, 648, 310],
  "reward-claim-portrait": [45, 722, 269, 398],
  "reward-merge-bubble": [338, 744, 648, 310],
  "reward-merge-portrait": [45, 722, 269, 398],
  "reward-produce-bubble": [338, 744, 648, 310],
  "reward-produce-portrait": [45, 722, 269, 398],
  "energy-empty-bubble": [338, 543, 648, 310],
  "energy-empty-portrait": [44, 521, 270, 398],
  "energy-empty-highlight": [208, 176, 168, 54],
  "welcome-0-bubble": [338, 1317, 648, 310],
  "welcome-0-portrait": [44, 1295, 270, 398],
  "welcome-1-bubble": [338, 1611, 648, 310],
  "welcome-1-portrait": [44, 1589, 270, 398],
  "welcome-2-bubble": [338, 1611, 648, 310],
  "welcome-2-portrait": [44, 1589, 270, 398],
  "welcome-dock-open": [188, 2110, 704, 230],
  "welcome-dock-opening": [188, 2110, 704, 230],
  "reward-teaProduce-bubble": [338, 958, 648, 310],
  "reward-teaProduce-portrait": [45, 936, 269, 398],
  "reward-teaDetails-bubble": [338, 958, 648, 310],
  "reward-teaDetails-portrait": [45, 936, 269, 398],
}

const art = new Map()
if (typeof Image === 'function') {
  for (const name of Object.keys(layout)) {
    const image = new Image()
    const captionedIllustration = ['chapter2-6', 'chapter5-5', 'chapter7-5'].includes(name)
    const version = captionedIllustration ? 'story-caption-stroke'
      : name.startsWith('shop-tutorial-') ? 'shop-guide-06'
      : name.startsWith('line-') ? 'story-opening-art' : 'story-masks'
    image.__bootSrc = renamedDialogue[name]
      ? new URL(`./merge-redesign/${name}.webp`, import.meta.url).href
      : new URL(`./onboarding-art/${name}.${/^(?:welcome-(?:[012]-bubble|dock-)|energy-empty-(?:bubble|highlight))/.test(name) ? "png" : "webp"}?v=${version}`, import.meta.url).href
    art.set(name, image)
  }
}

export function onboardingArtImages() {
  return [...art.values()]
}
export const storyFontReady = typeof FontFace === 'function'
  ? new FontFace('975 Maru', `url(${new URL('./onboarding-art/975MaruSC-Medium.woff2', import.meta.url).href})`)
    .load().then(face => document.fonts.add(face)).catch(console.error)
  : Promise.resolve();

export const cleaningMs = 2000
const openingStoryKeys = ['line-0', 'line-illustration', 'line-1', 'line-2', 'line-3', 'line-4', 'line-5']
export const storyChapterSteps = { s1: openingStoryKeys.length, s2: 7, s3: 6, s4: 5, s5: 7, s6: 6, s7: 7, s8: 8, s9: 6, s10: 7, s11: 7, s12: 5, s13: 7, s14: 7 }
const storyLineCount = storyChapterSteps.s1

export function designBox(frame, x, y, w, h) {
  const scale = Math.min(frame.w / 1080, frame.h / 2340)
  return { x: (frame.w - 1080 * scale) / 2 + x * scale, y: (frame.h - 2340 * scale) / 2 + y * scale, w: w * scale, h: h * scale }
}

export function onboardingBox(frame, name) {
  return designBox(frame, ...layout[name])
}

export function onboardingImage(name) {
  const image = art.get(name)
  return image?.naturalWidth ? image : null
}

export function paintOnboarding(ctx, frame, name, box = onboardingBox(frame, name)) {
  const image = onboardingImage(name)
  if (!image) return
  ctx.drawImage(image, box.x, box.y, box.w, box.h)
  const caption = dialogueCaptions[name]
  if (caption) {
    const { lines, color, center = .52 } = caption
    const scale = box.w / 648
    ctx.font = `${51 * scale}px "975 Maru", "PingFang SC", sans-serif`
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.fillStyle = color
    lines.forEach((line, index) => ctx.fillText(line, box.x + box.w * center,
      box.y + box.h * .5 + (index - (lines.length - 1) / 2) * 62 * scale, box.w * .86))
  }
  const label = renamedDialogue[name]
  if (label) skinText(ctx, '姐妮', box.x + label.x * box.w, box.y + label.y * box.h, label.size * box.w, '#fff')
}

const dialogueCaptions = {
  'guide-05-bubble': { lines: ['做得真棒！尝试提交一次', '订单吧！'], color: '#39669b' },
  'reward-teaDetails-bubble': { lines: ['点击详情，了解下！'], color: '#39669b' },
  'chapter4-0-bubble': { lines: ['侬侬来帮忙啦！'], color: '#956323', center: .46 },
  'chapter4-1-bubble': { lines: ['哇～今天侬侬好勤劳哦！'], color: '#39669b' },
  'chapter7-4-bubble': { lines: ['侬侬给麦莲端！'], color: '#956323' },
  'chapter7-6-bubble': { lines: ['哎呀！侬侬这么能干！', '辛苦啦！'], color: '#a72e46', center: .46 },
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
function chapterArtKey(day,key){return "chapter-days/"+key+"-"+day;}
function loadChapterImage(key){
  if(taskImages.has(key))return;
  const image=new Image();
  image.__bootSrc=new URL(`./story-task-art/${key}.webp?v=chapter-design-62`,import.meta.url).href;
  taskImages.set(key,image);
  image.src=image.__bootSrc;
}
function chapterArt(row){
  const day=row.fallback?1:row.day;
  const keys=[chapterArtKey(day,'track'),chapterArtKey(day,'first'),...row.milestones.flatMap(m=>m.sprites?['chapter-days/reward-bubble',...m.sprites]:['chapter-days/'+m.key])];
  keys.forEach(loadChapterImage);
}

let taskArtPromise
export function loadStoryTaskArt() {
  for(let n=1;n<=76;){const row=storyDayLayout(n);chapterArt(row);n=row.start+row.slots;}
  taskArtPromise ??= Promise.all([...Object.keys(storyTaskArt), ...'0123456789'].map(async key=>{
    const image=new Image();
    const isDigit=/^\d$/.test(key);
    const src=new URL(`./story-task-art/${key}.${isDigit?'png':'webp'}?v=${isDigit?'day-digits-aligned-1':'story-progress'}`,import.meta.url).href;
    image.__bootSrc=src;
    taskImages.set(key,image);
    for(let attempt=0;attempt<3;attempt++){
      image.src=attempt?src+'&retry='+attempt:src;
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

export function hainanTaskControlBox(frame,key){
  return designBox(frame,...storyTaskArt[key]);
}

function drawStoryDayDigits(ctx,frame,days){
  const images=String(days).split('').map(digit=>taskImages.get(digit));
  if(images.some(image=>!image?.naturalWidth))return;
  const box=designBox(frame,91,2134,142,90);
  const gap=box.w*.055;
  const ratios=images.map(image=>image.naturalWidth/image.naturalHeight);
  // Keep days 1–99 at one visual scale, including single-digit days.
  // 0.80 covers the widest trimmed source digit; reserve horizontal spacing
  // for that width even when the number contains a narrow "1".
  const digitCapacity=Math.max(2,images.length);
  const height=Math.min(box.h,(box.w-gap*(digitCapacity-1))/(digitCapacity*.80));
  if(height<=0)return;
  let x=box.x+(box.w-ratios.reduce((width,ratio)=>width+ratio*height,0)-gap*(images.length-1))/2;
  for(const [index,image] of images.entries()){
    const width=ratios[index]*height;
    ctx.drawImage(image,x,box.y+box.h-height,width,height);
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
// Fill each chapter according to its own PSD dividers.
function paintTaskProgress(ctx,frame,taskNo,completed){
  const row=storyDayLayout(taskNo), day=row.fallback?1:row.day;
  chapterArt(row);
  paintTaskArt(ctx,frame,chapterArtKey(day,'track'),row.track);
  const current=Math.max(0,taskNo-row.start);
  const count=Math.max(0,Math.min(completed-row.start+1,row.slots));
  const firstKey=chapterArtKey(day,'first');
  const gold=taskImages.get('fill');
  const [fx,fy,fw,fh]=row.fillFirst;
  function paintSlot(slot,opacity){
    ctx.save();ctx.globalAlpha*=opacity;
    if(slot===0)paintTaskArt(ctx,frame,firstKey,row.fillFirst);
    else if(gold?.naturalWidth){
      const left=row.edges[slot],right=row.edges[slot+1],last=slot===row.slots-1;
      const box=designBox(frame,left+3,fy+4,Math.max(1,right-left-6),Math.max(1,fh-8));
      const w=gold.naturalWidth,h=gold.naturalHeight;
      ctx.drawImage(gold,(last?650:116)/753*w,9/80*h,(last?103:90)/753*w,62/80*h,box.x,box.y,box.w,box.h);
    }
    ctx.restore();
  }
  for(let i=0;i<count;i++)paintSlot(i,1);
  if(current>=count&&current<row.slots)paintSlot(current,.65);
}

export function drawHainanTask(ctx,frame,title,fee,elapsed,taskId,completed,xp,pressElapsed,closeElapsed,paintBeachBall){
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
      const card = `card-${taskId.slice(1)}`;
      if (storyTaskArt[card]) paintTaskArt(ctx,frame,card);
      else {
        paintTaskArt(ctx,frame,'card');
        label(ctx,frame,title,650,914,58,'#a94f2c',null,435);
      }
    });
    animate(motion.xp,553.998,1225.992,()=>{
      if(taskId==='s7'){
        paintTaskArt(ctx,frame,'red-chest-slot',[290,1132,235,237]);
        paintTaskArt(ctx,frame,'task-slot',[553,1132,235,237]);
        paintTaskArt(ctx,frame,'task-xp');
        label(ctx,frame,String(xp),743,1320,43,'#241811',null,75);
        return;
      }
      const reward = `reward-${taskId.slice(1)}`;
      if(storyTaskArt[reward]){
        paintTaskArt(ctx,frame,reward);
        return;
      }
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
  drawStoryDayDigits(ctx,frame,storyDay(taskNo));
  // These are previews of the existing, automatically issued story rewards.
  // Once the corresponding story is completed the preview disappears.
  const milestones=storyDayLayout(taskNo).milestones;
  for(const milestone of milestones){
    if(!milestone.confirmed||completed>=milestone.story)continue;
    const [x,y,w,h]=milestone.box;
    const key='chapter-days/'+milestone.key;
    const paint=()=>{
      if(!milestone.sprites){paintTaskArt(ctx,frame,key,milestone.box);return;}
      paintTaskArt(ctx,frame,'chapter-days/reward-bubble',milestone.box);
      const n=milestone.sprites.length;
      for(let i=0;i<n;i++){
        const img=taskImages.get(milestone.sprites[i]);
        if(!img?.naturalWidth)continue;
        const size=Math.min(w*(n===1?.74:.42),h*.64);
        const center=x+w*(n===1?.5:(i+.5)/n);
        const scale=Math.min(size/img.naturalWidth,size/img.naturalHeight);
        const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
        const b=designBox(frame,center-iw/2,y+h*.42-ih/2,iw,ih);
        ctx.drawImage(img,b.x,b.y,b.w,b.h);
      }
    };
    if(closing)paint();
    else animate(motion.reward,x+w/2,y+h-5,paint);
  }
  ctx.restore();
}

const storyRowGap = 60
// Reserve the same footer clearance on every story, based on the approved layout.
const storyFooterGap = 134
const storyBottom = layout.continue[1] - storyFooterGap

function storyRowBounds(key, illustrationScale = 1) {
  const illustration = layout[key]
  if (illustration) return { y: illustration[1], height: illustration[3] * illustrationScale, illustration }
  const [, portraitY, , portraitHeight] = layout[key + '-portrait']
  const [, bubbleY, , bubbleHeight] = layout[key + '-bubble']
  const y = Math.min(portraitY, bubbleY)
  return { y, height: Math.max(portraitY + portraitHeight, bubbleY + bubbleHeight) - y, illustration }
}

function storyRows(keys, startY, illustrationScale = 1) {
  let y = startY
  return keys.map(key => {
    const row = { ...storyRowBounds(key, illustrationScale), key, y }
    y += row.height + storyRowGap
    return row
  })
}

function storyRowsForFrame(frame, keys, rows, startY) {
  const designWidth = designBox(frame, 0, 0, 1080, 0).w
  const illustrationScale = frame.w / designWidth
  return illustrationScale > 1.001 && rows.some(row => row.illustration)
    ? storyRows(keys, startY, illustrationScale)
    : rows
}

function drawStoryIllustration(ctx, frame, row, y, progress) {
  ctx.save()
  ctx.globalAlpha *= progress
  const box = designBox(frame, 0, y + 380 * (1 - progress), 1080, row.height)
  paintOnboarding(ctx, frame, row.key, { ...box, x: 0, w: frame.w })
  ctx.restore()
}

function storyScroll(rows, count, bottom) {
  const row = rows[count - 1]
  return row ? Math.max(0, row.y + row.height - bottom) : 0
}

const storyShadeOpacity = .7
const openingStoryStart = 328
const openingStoryRows = storyRows(openingStoryKeys, openingStoryStart)

export function drawHainanStory(ctx, frame, count, elapsed, press) {
  shadeOnboarding(ctx, frame, storyShadeOpacity)
  const rows = storyRowsForFrame(frame, openingStoryKeys, openingStoryRows, openingStoryStart)
  const visible = Math.min(count, storyLineCount)
  const progress = 1 - (1 - Math.max(0, Math.min(1, elapsed / 300))) ** 3
  const previous = storyScroll(rows, visible - 1, storyBottom)
  const offset = previous + (storyScroll(rows, visible, storyBottom) - previous) * progress
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, frame.w, onboardingBox(frame, 'continue').y)
  ctx.clip()
  for (let index = 0; index < visible; index++) {
    const row = rows[index]
    const newest = index === visible - 1 && count <= storyLineCount
    if (row.illustration) drawStoryIllustration(ctx, frame, row, row.y - offset, newest ? progress : 1)
    else drawOnboardingDialogue(ctx, frame, row.key, newest ? elapsed : Infinity, row.y - offset)
  }
  ctx.restore()
  paintStoryButton(ctx, frame, 'skip', press)
  if (count >= storyLineCount) paintStoryButton(ctx, frame, 'continue', press)
  else label(ctx, frame, '点击任意位置继续', 540, 2190, 41, '#fff')
}

export function drawCleaning(ctx, frame, elapsed) {
  const progress = Math.min(1, elapsed / cleaningMs)
  shadeOnboarding(ctx, frame, storyShadeOpacity * Math.max(0, 1 - progress * 7))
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

const chapterStoryStart = 310
const chapterKeys = Object.fromEntries(
  Object.entries(storyChapterSteps).slice(1).map(([taskId, count]) => [
    taskId, Array.from({ length: count }, (_, index) => `chapter${taskId.slice(1)}-${index}`)
  ])
)
const chapterRows = Object.fromEntries(
  Object.entries(chapterKeys).map(([taskId, keys]) => [taskId, storyRows(keys, chapterStoryStart)])
)

export function drawChapterStory(ctx, frame, count, elapsed, taskId, press) {
  const rows = storyRowsForFrame(frame, chapterKeys[taskId], chapterRows[taskId], chapterStoryStart)
  const steps = rows.length
  shadeOnboarding(ctx, frame, storyShadeOpacity)
  const shown = Math.min(count, steps)
  const progress = easeBetween(0, 1, elapsed / 380)
  const previous = storyScroll(rows, shown - 1, storyBottom)
  const current = storyScroll(rows, shown, storyBottom)
  const offset = count > steps ? current : previous + (current - previous) * progress
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, frame.w, onboardingBox(frame, 'continue').y)
  ctx.clip()
  for (let index = 0; index < shown; index++) {
    const row = rows[index]
    const newest = index === shown - 1 && count <= steps
    const y = row.y - offset
    if (row.illustration) drawStoryIllustration(ctx, frame, row, y, newest ? progress : 1)
    else drawOnboardingDialogue(ctx, frame, row.key, newest ? elapsed : Infinity, y)
  }
  ctx.restore()
  paintStoryButton(ctx, frame, 'skip', press)
  if (count > steps) paintStoryButton(ctx, frame, 'continue', press)
  else label(ctx, frame, '点击任意位置继续', 540, 2190, 41, '#fff')
}

export function drawRewardDialogue(ctx, frame, stage, targetCell) {
  const shift = targetCell ? (targetCell.y > frame.h * .54 ? 640 : 1590) : 740
  drawOnboardingDialogue(ctx, frame, `reward-${stage}`, Infinity, shift)
}
