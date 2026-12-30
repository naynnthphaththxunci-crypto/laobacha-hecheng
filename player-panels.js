import { paintSkin } from './merge-redesign.js';
import { profileArt } from './profile-layout.js';
import { compactOpenMs, compactCloseMs, compactPanelPose, scaleAt } from './panel-motion.js';
const images = new Map();
const assets = [
  'tutorial-arrow', 'task', ...Object.keys(profileArt),
  ...Array.from({length:18},(_,index)=>'profile-face-'+index),
];

export function loadPlayerArt() {
  return assets.map(name => {
    const existing = images.get(name);
    if (existing) return existing;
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

const profileColumns=[174,430,686];
const profileRows=[1192,1427,1661,1897,2133,2368];
// Left and right edges sampled from the current PSD's avatar group mask.
const profileMask=[
  [1160, 434, 584],
  [1170, 186, 885],
  [1180, 163, 911],
  [1190, 153, 921],
  [1200, 148, 926],
  [1210, 144, 929],
  [1220, 143, 931],
  [1230, 142, 932],
  [1240, 141, 932],
  [1250, 141, 932],
  [1260, 140, 933],
  [1270, 140, 933],
  [1280, 140, 933],
  [1290, 139, 933],
  [1300, 139, 934],
  [1310, 139, 934],
  [1320, 139, 934],
  [1330, 139, 934],
  [1340, 139, 934],
  [1350, 139, 934],
  [1360, 139, 934],
  [1370, 139, 934],
  [1380, 139, 934],
  [1390, 139, 934],
  [1400, 140, 933],
  [1410, 140, 933],
  [1420, 140, 933],
  [1430, 140, 933],
  [1440, 140, 932],
  [1450, 140, 932],
  [1460, 141, 932],
  [1470, 141, 932],
  [1480, 141, 931],
  [1490, 141, 931],
  [1500, 142, 931],
  [1510, 142, 931],
  [1520, 142, 930],
  [1530, 143, 930],
  [1540, 143, 930],
  [1550, 143, 929],
  [1560, 143, 929],
  [1570, 144, 929],
  [1580, 144, 928],
  [1590, 144, 928],
  [1600, 145, 927],
  [1610, 145, 927],
  [1620, 146, 926],
  [1630, 146, 926],
  [1640, 147, 925],
  [1650, 148, 924],
  [1660, 150, 923],
  [1670, 153, 919],
  [1680, 159, 913],
  [1690, 168, 905],
  [1700, 190, 884],
  [1710, 435, 693],
  [1711, 511, 623]
];
const profileMaskBottom=1712;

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
  const clip=box(138,1159,796,profileMaskBottom-1159);
  // Frames fit in the viewport, but share the same elastic edge motion.
  const maxScroll=draft?.tab==='frames'?0:(profileRows.at(-1)+220+30-profileMaskBottom)*scale;
  const scroll=draft?.scroll??0;
  const grid=(index)=>{
    const cell=box(profileColumns[index%3],profileRows[Math.floor(index/3)],213,220);
    cell.y-=scroll;
    return cell;
  };
  return {base,box,art,clip,maxScroll,grid,close:art('surface-close'),rename:art('edit-name'),
    save:art('profile-save'),tabs:[box(151,1009,388,140),box(543,1009,385,140)],
    avatars:Array.from({length:18},(_,index)=>grid(index)),
    frames:Array.from({length:6},(_,index)=>grid(index)),
    toggles:['music','effects','hint'].map(key=>art('switch-'+key+'-on'))};
}

function validChoice(value,count) {
  return Number.isInteger(value)&&value>=0&&value<count ? value : 0;
}

export function profileSettings(state) {
  return { avatar:validChoice(state.profilePortrait,18), avatarFrame:validChoice(state.profileFrame,6),
    name:state.profileName??'', effects:state.effectsOn??!state.soundMuted,
    music:state.musicOn??!state.soundMuted, hint:state.mergeHintsOn??true };
}

function drawProfilePortrait(ctx,avatar,avatarFrame,frameBox) {
  paintPlayerArt(ctx,'profile-frame-'+avatarFrame,frameBox);
  paintPlayerArt(ctx,'profile-face-'+avatar,frameBox);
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
  const fraction=!Number.isFinite(neededXp)?1:neededXp>0?Math.max(0,Math.min(1,xp/neededXp)):0;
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
  label(ctx,Number.isFinite(neededXp)?xp+'/'+neededXp:'已满级',bar.x+bar.w*.52,bar.y+bar.h*.45,34*layout.base.scale,{light:true,outline:'#68503a'});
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
  const anchor=box(540,1185,0,0);
  scaleAt(ctx,anchor.x,anchor.y,pose.scale);
  for(const name of ['surface-paper','profile-title','surface-close','identity']) {
    paintPlayerArt(ctx,name,art(name));
  }
  drawProfilePortrait(ctx,draft.avatar,draft.avatarFrame,box(158,624,213,220));
  paintPlayerArt(ctx,'edit-name',art('edit-name'));
  const name=box(425,651,391,93);
  ctx.save();
  ctx.fillStyle='#68432e';
  ctx.font='800 '+40*scale+'px "975 Maru", sans-serif';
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
  for(const layer of [tab+'-art']){
    paintPlayerArt(ctx,layer,art(layer));
  }
  ctx.save();
  clipProfileViewport(ctx,base);
  const cells=framesTab?layout.frames:layout.avatars;
  const selection=framesTab?draft.avatarFrame:draft.avatar;
  cells.forEach((cell,index)=>{
    if(index===selection)paintPlayerArt(ctx,'avatar-highlight',{x:cell.x-24*scale,y:cell.y-25*scale,w:261*scale,h:269*scale});
    if(framesTab)paintPlayerArt(ctx,'profile-frame-'+index,cell);
    else drawProfilePortrait(ctx,index,0,cell);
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
  const {page,openedAt,closingAt,closingPose,capacity=5,nextPrice=null}=warehouse;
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
    else if(page*slots.length+index>=capacity){
      ctx.save();ctx.fillStyle='#5b526a99';ctx.fillRect(slot.x,slot.y,slot.w,slot.h);ctx.restore();
      if(page*slots.length+index===capacity&&nextPrice!=null){
        label(ctx,'+ 扩容',slot.x+slot.w/2,slot.y+slot.h*.34,32*base.scale,{light:true,outline:'#472344'});
        label(ctx,nextPrice+' 钻',slot.x+slot.w/2,slot.y+slot.h*.69,30*base.scale,{light:true,outline:'#472344'});
      }else label(ctx,'锁定',slot.x+slot.w/2,slot.y+slot.h/2,32*base.scale,{light:true,outline:'#472344'});
    }
  });
  const displayCount=Math.max(pieces.length,capacity+(nextPrice!=null?1:0));
  if (displayCount > slots.length) {
    const pages = Math.ceil(displayCount / slots.length);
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
