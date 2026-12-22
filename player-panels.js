import { paintSkin } from './merge-redesign.js';
import { profileArt } from './profile-layout.js';
import { compactOpenMs, compactCloseMs, compactPanelPose, scaleAt } from './panel-motion.js';
const images = new Map();
const assets = [
  'tutorial-arrow', 'task', ...Object.keys(profileArt),
  ...Array.from({length:9},(_,index)=>'profile-face-'+index),
];

export function loadPlayerArt() {
  return assets.map(name => {
    const image = new Image();
    image.__bootSrc = new URL(`./player-ui/${name}.webp`, import.meta.url).href;
    images.set(name, image);
    return image;
  });
}

export function paintPlayerArt(ctx, name, box) {
  const image = images.get(name);
  if (!image?.naturalWidth || box.w <= 0 || box.h <= 0) return;
  ctx.drawImage(image, box.x, box.y, box.w, box.h);
}

export function contains(box, x, y) {
  return box.w > 0 && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

function panel(frame, width, height) {
  const scale = Math.min(frame.w * 950 / 1080 / width, frame.h * 1293 / 2340 / height);
  return { x: (frame.w - width * scale) / 2, y: frame.h * 1085.5 / 2340 - height * scale / 2,
    w: width * scale, h: height * scale, scale };
}

function region(base, x, y, w, h) {
  const scale = base.scale;
  return { x: base.x + x * scale, y: base.y + y * scale, w: w * scale, h: h * scale };
}

function shade(ctx, frame) {
  ctx.fillStyle = 'rgba(22, 11, 24, .62)';
  ctx.fillRect(0, 0, frame.w, frame.h);
}

function label(ctx, text, x, y, size, { light = false, outline, maxWidth } = {}) {
  ctx.save();
  ctx.font = `800 ${size}px "975 Maru", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  if (outline) {
    ctx.lineWidth = size * .15;
    ctx.strokeStyle = outline;
    ctx.strokeText(text, x, y, maxWidth ?? 10000);
  }
  ctx.fillStyle = light ? '#fff8e6' : '#602e1e';
  ctx.fillText(text, x, y, maxWidth ?? 10000);
  ctx.restore();
}

export function scaleBox(box, scale) {
  return { x: box.x + box.w * (1 - scale) / 2, y: box.y + box.h * (1 - scale) / 2,
    w: box.w * scale, h: box.h * scale };
}

const profileColumns=[195,435,674];
const profileRows=[1097,1334,1571];
// Left and right edges sampled from the PSD's shared avatar and frame group mask.
const profileMask=[
  [1076,262,674],[1077,223,844],[1080,204,873],[1084,192,884],
  [1092,182,894],[1100,177,900],[1108,174,903],[1126,172,905],
  [1176,172,906],[1276,172,907],[1376,171,907],[1476,171,906],
  [1586,171,906],[1606,172,906],[1616,174,904],[1626,178,899],
  [1636,186,890],[1640,192,884],[1644,203,871],[1646,219,858],
  [1648,304,794],[1649,446,663],
];
const profileMaskBottom=1650;

export function profileViewportContains(layout,x,y){
  const {base}=layout;
  const px=(x-base.x)/base.scale,py=(y-base.y)/base.scale;
  if(py<profileMask[0][0]||py>=profileMaskBottom)return false;
  const next=profileMask.findIndex(([row])=>row>py);
  const a=profileMask[next<0?profileMask.length-1:next-1];
  const b=next<0?a:profileMask[next];
  const t=b===a?0:(py-a[0])/(b[0]-a[0]);
  return px>=a[1]+(b[1]-a[1])*t&&px<=a[2]+(b[2]-a[2])*t;
}

function clipProfileViewport(ctx,base){
  ctx.beginPath();
  profileMask.forEach(([y,left],i)=>{
    ctx[i===0?'moveTo':'lineTo'](base.x+left*base.scale,base.y+y*base.scale);
  });
  const [,left,right]=profileMask.at(-1);
  const bottom=base.y+profileMaskBottom*base.scale;
  ctx.lineTo(base.x+left*base.scale,bottom);
  ctx.lineTo(base.x+right*base.scale,bottom);
  for(let i=profileMask.length-1;i>=0;i--){
    const [y,,edge]=profileMask[i];
    ctx.lineTo(base.x+edge*base.scale,base.y+y*base.scale);
  }
  ctx.closePath();
  ctx.clip();
}

export function profileLayout(frame, draft) {
  const scale=Math.min(frame.w/1080,frame.h/2340);
  const base={x:(frame.w-1080*scale)/2,y:(frame.h-2340*scale)/2,scale};
  const box=(...values)=>region(base,...values);
  const art=name=>box(...profileArt[name]);
  const clip=box(171,1076,738,profileMaskBottom-1076);
  const maxScroll=(profileRows.at(-1)+212+14-profileMaskBottom)*scale;
  const scroll=draft?.tab==='frames'?0:Math.max(0,Math.min(maxScroll,draft?.scroll??0));
  const grid=(index)=>{
    const cell=box(profileColumns[index%3],profileRows[Math.floor(index/3)],211,212);
    cell.y-=scroll;
    return cell;
  };
  return {base,box,art,clip,maxScroll,grid,close:art('surface-close'),rename:art('edit-name'),
    save:art('profile-save'),tabs:[box(165,984,371,92),box(543,984,372,92)],
    avatars:Array.from({length:9},(_,index)=>grid(index)),
    frames:Array.from({length:4},(_,index)=>grid(index)),
    toggles:['music','effects','hint'].map(key=>art('switch-'+key+'-on'))};
}

function validChoice(value,count) {
  return Number.isInteger(value)&&value>=0&&value<count ? value : 0;
}

export function profileSettings(state) {
  return { avatar:validChoice(state.profilePortrait,9), avatarFrame:validChoice(state.profileFrame,4),
    name:state.profileName??'', effects:state.effectsOn??!state.soundMuted,
    music:state.musicOn??!state.soundMuted, hint:state.mergeHintsOn??true };
}

function drawProfilePortrait(ctx,avatar,avatarFrame,frameBox) {
  paintPlayerArt(ctx,'profile-face-'+avatar,{
    x:frameBox.x+frameBox.w*14/211,y:frameBox.y+frameBox.h*14/212,
    w:frameBox.w*182/211,h:frameBox.h*181/212,
  });
  paintPlayerArt(ctx,'profile-frame-'+avatarFrame,frameBox);
}

const saveFrames = [[0, 1], [.22, .82], [.52, 1.12], [.77, .96], [1, 1]];
function saveScale(elapsed) {
  const progress = Math.max(0, Math.min(1, elapsed / 150));
  const index = saveFrames.findIndex(([time]) => time >= progress);
  if (index <= 0) return 1;
  const [start, from] = saveFrames[index - 1];
  const [end, to] = saveFrames[index];
  return from + (to - from) * (progress - start) / (end - start);
}

function drawProfileXp(ctx,layout,xp,neededXp) {
  const bar=layout.art('profile-fill');
  paintPlayerArt(ctx,'profile-track',layout.art('profile-track'));
  const fill=images.get('profile-fill');
  const fraction=neededXp>0?Math.max(0,Math.min(1,xp/neededXp)):0;
  const width=bar.w*fraction;
  if(fill?.naturalWidth&&width>0){
    // Keep both round caps and stretch only the middle of the artwork.
    const sourceCap=Math.min(fill.naturalHeight/2,fill.naturalWidth/2);
    const cap=Math.min(bar.h*.5,width*.5);
    const middle=width-2*cap;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bar.x,bar.y,width,bar.h,Math.min(width/2,bar.h/2));
    ctx.clip();
    const sw=fill.naturalWidth,sh=fill.naturalHeight;
    ctx.drawImage(fill,0,0,sourceCap,sh,bar.x,bar.y,cap,bar.h);
    if(middle>0)ctx.drawImage(fill,sourceCap,0,sw-2*sourceCap,sh,bar.x+cap,bar.y,middle,bar.h);
    ctx.drawImage(fill,sw-sourceCap,0,sourceCap,sh,bar.x+width-cap,bar.y,cap,bar.h);
    ctx.restore();
  }
  for(const name of ['xp-mark','xp-gift','xp-alert'])paintPlayerArt(ctx,name,layout.art(name));
  label(ctx,xp+'/'+neededXp,bar.x+bar.w*.52,bar.y+bar.h*.45,34*layout.base.scale,{light:true,outline:'#68503a'});
}

export { compactOpenMs as profileOpenMs, compactCloseMs as profileCloseMs };
export function profilePose(draft,now){
  return compactPanelPose(now-(draft.closingAt??draft.openedAt),draft.closingPose);
}

export function drawProfile(ctx,frame,state,draft,neededXp,now) {
  const layout=profileLayout(frame,draft);
  const {base,box,art,clip,save}=layout;
  const scale=base.scale;
  const settings=profileSettings(state);
  const framesTab=draft.tab==='frames';
  const pose=profilePose(draft,now);
  ctx.save();
  ctx.globalAlpha*=pose.opacity;
  shade(ctx,frame);
  const anchor=box(540,1158,0,0);
  scaleAt(ctx,anchor.x,anchor.y,pose.scale);
  for(const name of ['surface-paper','surface-base','surface-clip','surface-close','identity']) {
    paintPlayerArt(ctx,name,art(name));
  }
  drawProfilePortrait(ctx,draft.avatar,draft.avatarFrame,box(210,632,184,184));
  paintPlayerArt(ctx,'edit-name',art('edit-name'));
  const name=box(457,638,320,76);
  ctx.save();
  ctx.fillStyle='#285b35';
  ctx.font='800 '+36*scale+'px "975 Maru", sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText(draft.name||'这里是名字',name.x+name.w/2,name.y+name.h/2,name.w);
  ctx.restore();
  for(const key of ['music','effects','hint']){
    const layer='switch-'+key+'-'+(settings[key]?'on':'off');
    paintPlayerArt(ctx,layer,art(layer));
  }
  drawProfileXp(ctx,layout,state.xp,neededXp);
  const tab=framesTab?'tab-frames':'tab-avatars';
  for(const layer of [tab+'-art',tab+'-foot','tab-avatar-text','tab-frame-text']){
    paintPlayerArt(ctx,layer,art(layer));
  }
  ctx.save();
  clipProfileViewport(ctx,base);
  const cells=framesTab?layout.frames:layout.avatars;
  const selection=framesTab?draft.avatarFrame:draft.avatar;
  cells.forEach((cell,index)=>{
    if(index===selection)paintPlayerArt(ctx,'avatar-highlight',{x:cell.x-24*scale,y:cell.y-27*scale,w:259*scale,h:267*scale});
    if(framesTab)paintPlayerArt(ctx,'profile-frame-'+index,cell);
    else drawProfilePortrait(ctx,index,0,cell);
    if(index===selection)paintPlayerArt(ctx,'avatar-check',{x:cell.x+137*scale,y:cell.y+146*scale,w:90*scale,h:66*scale});
  });
  if(!framesTab){
    const shadowY=clip.y+clip.h-23*scale;
    const shadow=ctx.createLinearGradient(0,shadowY,0,clip.y+clip.h);
    shadow.addColorStop(0,'#40312b00');
    shadow.addColorStop(1,'#40312b48');
    ctx.fillStyle=shadow;
    ctx.fillRect(clip.x,shadowY,clip.w,23*scale);
  }
  ctx.restore();
  paintPlayerArt(ctx,'profile-save',scaleBox(save,saveScale(now-draft.savedAt)));
  ctx.restore();
}

export function drawHudAvatar(ctx,box,state) {
  const {avatar,avatarFrame}=profileSettings(state);
  drawProfilePortrait(ctx,avatar,avatarFrame,box);
}

export function taskLayout(frame) {
  const base = panel(frame, 1070, 1470);
  const box = (...values) => region(base, ...values);
  return { base, box, close: box(853, 145, 157, 152), start: box(240, 1065, 590, 168) };
}

export const taskOpenMs = 290;

export function drawTask(ctx, frame, title, price, drawCoin, drawPortrait, elapsed) {
  const { base, box, start } = taskLayout(frame);
  const scale = base.scale;
  shade(ctx, frame);
  const points = [[0, .74], [90, 1.075], [156, .965], [220, 1.025], [taskOpenMs, 1]];
  const next = points.findIndex(([time]) => time > elapsed);
  let bounce = 1;
  if (next > 0) {
    const [fromTime, fromScale] = points[next - 1];
    const [toTime, toScale] = points[next];
    const progress = Math.max(0, (elapsed - fromTime) / (toTime - fromTime));
    bounce = fromScale + (toScale - fromScale) * (.5 - .5 * Math.cos(progress * Math.PI));
  }
  const centerX = base.x + base.w / 2;
  const centerY = base.y + base.h / 2;
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(bounce, bounce);
  ctx.translate(-centerX, -centerY);
  paintPlayerArt(ctx, 'task', base);
  const portrait = box(153, 383, 265, 253);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(portrait.x + portrait.w / 2, portrait.y + portrait.h / 2, portrait.w / 2, portrait.h / 2, 0, 0, Math.PI * 2);
  ctx.clip();
  drawPortrait(portrait);
  ctx.restore();
  label(ctx, title, base.x + 648 * scale, base.y + 501 * scale, 59 * scale, { maxWidth: 405 * scale });
  const textStyle = { light: true, outline: '#446331' };
  label(ctx, '开始', start.x + start.w * .34, start.y + start.h / 2, 70 * scale, textStyle);
  drawCoin(box(522, 1114, 84, 62));
  label(ctx, String(price), start.x + start.w * .70, start.y + start.h / 2, 68 * scale, textStyle);
  ctx.restore();
}

export function warehouseLayout(frame) {
  const scale = Math.min(frame.w / 1080, frame.h / 2340);
  const base = { x: (frame.w - 1080 * scale) / 2, y: Math.max(0, frame.h - 2340 * scale), scale, w: 1080 * scale, h: 2340 * scale };
  const box = (...values) => region(base, ...values);
  const slots = Array.from({ length: 16 }, (_, index) =>
    box(125 + (index % 4) * 208, [716, 1001, 1296, 1600][Math.floor(index / 4)], 182, 181));
  return { base, slots, close: box(927, 460, 140, 140), previous: box(365, 1940, 125, 90),
    next: box(590, 1940, 125, 90) };
}

export function drawWarehouse(ctx, frame, pieces, warehouse, now, paintPiece) {
  const { base, slots, previous, next } = warehouseLayout(frame);
  const {page,openedAt,closingAt,closingPose}=warehouse;
  const pose=compactPanelPose(now-(closingAt??openedAt),closingPose);
  ctx.save();
  ctx.globalAlpha*=pose.opacity;
  shade(ctx, frame);
  const anchor=region(base,540,1235,0,0);
  scaleAt(ctx,anchor.x,anchor.y,pose.scale);
  paintSkin(ctx, 'warehouse', region(base, 7, 460, 1059, 1595));
  paintSkin(ctx, 'ribbon-title', region(base, 296, 406, 481, 177));
  slots.forEach((slot, index) => {
    const piece = pieces[page * slots.length + index];
    if (piece) paintPiece(piece, scaleBox(slot, .88));
  });
  if (pieces.length > slots.length) {
    const pages = Math.ceil(pieces.length / slots.length);
    const style = { light: true, outline: '#472344' };
    if (page) label(ctx, '‹', previous.x + previous.w / 2, previous.y + previous.h / 2, 78 * base.scale, style);
    if (page + 1 < pages) label(ctx, '›', next.x + next.w / 2, next.y + next.h / 2, 78 * base.scale, style);
    label(ctx, `${page + 1}/${pages}`, base.x + base.w / 2, previous.y + previous.h / 2, 50 * base.scale, style);
  }
  ctx.restore();
}

export function drawMainTaps(ctx, taps, now) {
  for (const { x, y, time } of taps) {
    const progress = (now - time) / 490;
    if (progress < 0 || progress >= 1) continue;
    const radius = 6 + 22 * (1 - Math.pow(1 - progress, 2));
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress * 1.75);
    ctx.shadowColor = '#ffee83';
    ctx.shadowBlur = 9;
    ctx.strokeStyle = '#fff2a9';
    ctx.lineWidth = 1 + 2 * (1 - progress);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.stroke();
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, '#fff8a9dd');
    glow.addColorStop(1, '#ffe97800');
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.globalAlpha = 1 - progress;
    ctx.fillStyle = '#fff4b6';
    for (let index = 0; index < 8; index++) {
      const angle = index * Math.PI / 4 + .2 * (index % 3);
      const distance = radius * (.71 + index % 3 * .17) + 15 * progress;
      ctx.beginPath();
      ctx.arc(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, (1.35 + index % 2) * (1 - progress), 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }
}


export const hammerJumpMs = 420;
export function rewardFlightPose({ fromX, fromY, toX, toY, bend }, progress) {
  const travel = progress ** 2 * (3 - 2 * progress);
  const rest = 1 - travel;
  const controlX = (fromX + toX) / 2 + bend;
  const controlY = fromY - 80;
  return {
    x: rest ** 2 * fromX + 2 * rest * travel * controlX + travel ** 2 * toX,
    y: rest ** 2 * fromY + 2 * rest * travel * controlY + travel ** 2 * toY,
    scale: progress < .32 ? .38 + .79 * progress / .32 : 1.17 - .84 * (progress - .32) / .68,
  };
}

export function hammerJump(box, elapsed) {
  const rise = Math.min(1, Math.max(0, elapsed / 240));
  const settle = Math.min(1, Math.max(0, (elapsed - 240) / 180));
  const offset = rise < 1 ? (1 - rise) ** 3 * .92 - .13 * rise : -.13 * (1 - settle) ** 2 + .055 * Math.sin(Math.PI * settle);
  const scale = elapsed < 240 ? .76 + .31 * (1 - (1 - rise) ** 2) : 1 + .07 * (1 - settle) - .07 * Math.sin(Math.PI * settle);
  return { ...scaleBox(box, scale), y: box.y + box.h * offset };
}
