const assets = [
  'wood', 'dining-room', 'counter', 'tray', 'tray-shadow', 'order-price',
  'arcade-room', 'arcade-counter', 'arcade-wood', 'arcade-done', 'order-note',
  'order-coin', 'check', 'done', 'build', 'stash',
  'undo', 'energy', 'coin', 'gem',
  'plus', 'shop', 'avatar', 'star', 'star-fill', 'shop-alert', 'reward',
  'reward-badge', 'daily', 'warehouse', 'ribbon-title',
  'tea-reward-guide', 'dock-coin', 'dock-gem', ...['empty','delete','sell','producer','open','opening','ready','welcome','undo','other','other-info','timers','labels'].map(key=>'dock-'+key), 'empty-order-guide', 'empty-order-shadow-24', 'empty-order-shadow-25',
  'intro-dialogue', 'guide-hand', 'dock-welcome', 'reward-entry-frame', 'reward-entry-arrow', 'reward-entry-badge',
  'story-entry-book', 'story-entry-badge', 'guide-story-frame', 'guide-story-book',
  'guide-story-badge', 'home-story-book', 'home-story-badge',
  ...[1, 5, 6, 8].map(index => 'guest-' + index),
];
export const mergeSkin = new Map(assets.map(name => {
  const image = new Image();
  const file = name === 'order-coin' ? 'order-reward-coin' : name;
  const path = './merge-redesign/' + file + (['dock-coin','dock-gem','dock-opening'].includes(name) ? '.png' : '.webp');
  image.__bootSrc = new URL(path, import.meta.url).href;
  return [name, image];
}));
export function paintSkin(ctx, name, box) {
  const image = mergeSkin.get(name);
  if (image?.naturalWidth && box.w > 0 && box.h > 0) {
    ctx.drawImage(image, box.x, box.y, box.w, box.h);
  }
}

// Layer bounds from the three supplied PSDs, in 1080 × 2340 coordinates.
export const guideNotebookBase = {x:23,y:355,w:266,h:264};
export const rewardEntryBase = {x:22,y:541,w:138,h:137};
const boardNotebookBase = {...rewardEntryBase,y:391};
export const homeNotebookBase = {x:57,y:2065,w:214,h:241};

export function boardNotebookBox(place,scroll,enlarged,hasReward) {
  if (enlarged) return {...place(guideNotebookBase),enlarged:true};
  return place(hasReward?boardNotebookBase:rewardEntryBase,scroll);
}

function notebookPart(box,[x,y,w,h],baseWidth) {
  const scale=box.w/baseWidth;
  return {x:box.x+x*scale,y:box.y+y*scale,w:w*scale,h:h*scale};
}

export function notebookBadgeBox(box,home) {
  if (home) return notebookPart(box,[135,-4,57,57],214);
  if (box.enlarged) return notebookPart(box,[201,-22,93,96],266);
  return notebookPart(box,[104,-11,49,49],138);
}

export function rewardEntryLayout(box) {
  return {
    icon:notebookPart(box,[6,1,128,128],138),
    badge:notebookPart(box,[97,-9,59,54],138),
    arrow:notebookPart(box,[97,87,55,68],138),
  };
}

// 72 frames at 30 ms. Keep the tall pose within the fixed bubble rim.
const notebookPeriod = 2160;
const notebookKeys = [
  // ms, width, height
  [0,1,1], [240,1.052,.76], [420,.984,1.125], [540,.966,1.045],
  [660,.985,.962], [840,1,1.015], [1080,1.02,1.115], [1260,1.01,1.01],
  [1440,1,1], [1620,1.025,1], [1860,1.012,.885], [2010,.97,1.025],
  [notebookPeriod,1,1],
];

function notebookPose(time) {
  let i=1;
  while (time>notebookKeys[i][0]) i++;
  const [t0,w0,h0]=notebookKeys[i-1], [t1,w1,h1]=notebookKeys[i];
  const t=(time-t0)/(t1-t0);
  const ease=t*t*(3-2*t);
  return [w0+(w1-w0)*ease,h0+(h1-h0)*ease];
}

// Staggered glints on the cover, rings and pencil. No rotating backdrop.
const notebookGlints = [
  [90, 26, 72, 14], [225, 106, 48, 13], [365, 68, 79, 10],
  [515, 139, 131, 16], [685, 52, 151, 13], [840, 30, 102, 11],
  [1040, 90, 55, 9], [1310, 145, 72, 14], [1460, 69, 148, 12],
  [1725, 34, 61, 13], [1905, 116, 120, 11], [2050, 95, 48, 13],
];

function paintNotebookGlints(ctx, time) {
  for (const [at,x,y,size] of notebookGlints) {
    const distance=Math.abs(time-at);
    const phase=Math.min(distance,notebookPeriod-distance)/220;
    if (phase>=1) continue;
    const strength=(1+Math.cos(phase*Math.PI))/2;
    const radius=size*(.35+.65*strength);
    ctx.save();
    ctx.translate(x,y);
    ctx.globalAlpha*=strength;
    const halo=ctx.createRadialGradient(0,0,0,0,0,radius*1.65);
    halo.addColorStop(0,'#fffdf0');
    halo.addColorStop(.28,'rgba(255,223,81,.76)');
    halo.addColorStop(1,'rgba(255,190,30,0)');
    ctx.fillStyle=halo;
    ctx.fillRect(-2*radius,-2*radius,4*radius,4*radius);
    ctx.scale(radius*.86,radius);
    ctx.fillStyle='#fffde5';
    ctx.beginPath();
    ctx.moveTo(0,-1);
    ctx.quadraticCurveTo(.1,-.1,1,0);
    ctx.quadraticCurveTo(.1,.1,0,1);
    ctx.quadraticCurveTo(-.1,.1,-1,0);
    ctx.quadraticCurveTo(-.1,-.1,0,-1);
    ctx.fill();
    ctx.restore();
  }
}

function paintBoardNotebook(ctx,box,elapsed) {
  const guide=box.enlarged;
  paintSkin(ctx,guide?'guide-story-frame':'reward-entry-frame',box);
  const book=guide ? notebookPart(box,[35,22,197,222],266) : notebookPart(box,[18,12,102,115],138);
  const time=elapsed%notebookPeriod;
  const [sx,sy]=notebookPose(time);
  ctx.save();
  ctx.translate(book.x,book.y);
  ctx.scale(book.w/130,book.h/145);
  ctx.translate(65,113);
  ctx.scale(sx,sy);
  ctx.translate(-65,-113);
  paintSkin(ctx,guide?'guide-story-book':'story-entry-book',{x:0,y:0,w:130,h:145});
  paintNotebookGlints(ctx,time);
  ctx.restore();
}

export function paintStoryNotebook(ctx, box, home, ready, now) {
  if (home) paintSkin(ctx, 'home-story-book', box);
  else if (ready) paintBoardNotebook(ctx,box,now);
  if (!ready) return;
  const phase = now % 1700;
  const hop = (t, duration) => t < 0 || t > duration ? 0 : 4*t*(duration-t)/(duration*duration);
  const lift = 14*hop(phase,340) + 5*hop(phase-340,200);
  const badge = notebookBadgeBox(box,home);
  badge.y -= lift*badge.w/57;
  paintSkin(ctx,home?'home-story-badge':box.enlarged?'guide-story-badge':'story-entry-badge',badge);
}

export function skinText(ctx, value, x, y, size, fill, outline, align = 'center') {
  ctx.save();
  ctx.font = Math.round(size) + 'px "975 Maru", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = align;
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(1, size * .15);
    ctx.lineJoin = 'round';
    ctx.strokeText(value, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(value, x, y);
  ctx.restore();
}

// PSD coordinates are relative to the counter surface at y = 578.
export function paintEmptyOrderGuide(ctx, frame, reward = false) {
  const {scale, centerLeft} = frame.mergeFit;
  const box = (x,y,w,h) => ({x:centerLeft+x*scale, y:frame.counter.y+(y-578)*scale, w:w*scale, h:h*scale});
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const opacity = ctx.globalAlpha * (reward ? 128/255 : 1);
  ctx.globalAlpha = opacity * 135/255;
  paintSkin(ctx,'empty-order-shadow-24',box(178,578,349,164));
  ctx.globalAlpha = opacity * 110/255;
  paintSkin(ctx,'empty-order-shadow-25',box(323,578,178,30));
  ctx.restore();
  if (reward) paintSkin(ctx,'tea-reward-guide',box(285,294,722,308));
  else paintSkin(ctx,'empty-order-guide',box(292,299,715,293));
}

export function paintNotebookHand(ctx, box, now) {
  paintGuideHandAt(ctx, box.x + box.w * .71, box.y + box.h * .49, box.w * (box.enlarged ? .42 : .68), now);
}

export function paintGuideHandAt(ctx, x, y, size, now) {
  // Move the fingertip along its pointing direction, pause on contact, then lift.
  const phase=(now%1100)/1100;
  const lift=phase<.3 ? (1+Math.cos(Math.PI*phase/.3))/2
    : phase<.45 ? 0 : phase<.75 ? (1-Math.cos(Math.PI*(phase-.45)/.3))/2 : 1;
  const hand = mergeSkin.get('guide-hand');
  if (!hand?.naturalWidth) return;
  const tipX = x + size * .16 * lift;
  const tipY = y + size * .19 * lift;
  const width = size * .94;
  const height = width * hand.naturalHeight / hand.naturalWidth;
  ctx.drawImage(hand, tipX - width * .11, tipY - height * .025, width, height);
}
