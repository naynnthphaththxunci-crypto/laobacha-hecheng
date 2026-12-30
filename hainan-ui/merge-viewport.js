import { ui } from './layout.js';
import { boardNotebookBox, rewardEntryBase } from '../merge-redesign.js';
import { orderTrayPositions } from './order-tray.js';

const narrowWidth = 1080;
const wideWidth = 1634;
const designHeight = 2340;
const orderPitch = 379;
const empty = {x:0,y:0,w:0,h:0};
const between = (a, b, fraction) => a + (b - a) * fraction;

export function mergeViewport(options) {
  const usableHeight = Math.max(1, options.h - options.insetBottom);
  const scale = Math.min(options.w / narrowWidth, usableHeight / designHeight);
  const designWidth = Math.min(wideWidth, options.w / scale);
  const width = designWidth * scale;
  const stageLeft = (options.w - width) / 2;
  const centerLeft = (options.w - narrowWidth * scale) / 2;
  const top = usableHeight - designHeight * scale;
  const wide = Math.max(0, (designWidth - narrowWidth) / (wideWidth - narrowWidth));

  const place = (box, left, originY) => ({
    x: left + box.x * scale, y: originY + box.y * scale, w: box.w * scale, h: box.h * scale,
  });
  const centered = box => place(box, centerLeft, top);
  const stage = box => place(box, stageLeft, top);
  const hudTop = Math.max(top - 108 * wide * scale, options.insetTop - 126 * scale);
  const hud = box => place(box, centerLeft, hudTop);
  const counterY = between(578, 449, wide);
  const trayY = between(555, 425, wide);
  const boardY = between(783, 658, wide);
  const boardCell = (2124 - boardY) * scale / 9;
  const board = {x:(options.w - boardCell * 7) / 2,y:top + boardY * scale,cell:boardCell};
  const boardArt = {x:board.x,y:board.y,w:boardCell*7,h:boardCell*9};
  const counter = stage({x:0,y:counterY,w:designWidth,h:184});

  const hasReward = options.showChest !== false;
  const dailyWidth = options.showDaily && !options.firstHammer ? 182 : 0;
  const stackWidth = options.showHammer || hasReward ? 163 : 0;
  const ribbonOffset = options.enlargeNotebook ? 320 : stackWidth + dailyWidth;
  const combinedOffset = Math.min(wide * 10, ribbonOffset) * (stackWidth && dailyWidth ? 1 : 0);
  const offset = options.entryOffset ?? ribbonOffset;
  const orderStart = 14 + offset - combinedOffset;
  const count = options.orderCount;
  const contentRight = count ? orderStart + (count - 1) * orderPitch + ui.orderCard.w : offset;
  const orderMaxScroll = Math.max(0, (contentRight - designWidth) * scale);
  const scroll = options.orderScroll;
  const orderClip = stage({
    x:0,y:250 + trayY - 555,w:designWidth,h:boardY - 250 - (trayY - 555),
  });
  const scrollX = scroll / scale;
  const entry = box => stage({...box,x:box.x-scrollX,y:box.y+between(0,-129,wide)});

  const orders = [], completes = [], orderRewards = [], orderGuests = [], orderIcons = [];
  for (let index = 0; index < count; index++) {
    const x = orderStart + index * orderPitch - scrollX;
    const tray = {...ui.orderCard,x,y:trayY};
    orders.push(stage(tray));
    completes.push(options.orderReady[index] ?
      stage({x:x+(tray.w-177)/2,y:trayY+55,w:177,h:105}) : empty);
    orderRewards.push(stage({x:x+208,y:trayY-62,w:145,h:50}));
    orderGuests.push(stage({x,y:trayY-305,w:tray.w,h:305}));
    for (const [slot, {rect, crop}] of orderTrayPositions(options.orderItems[index], tray).entries()) {
      orderIcons.push({order:index,slot,crop,rect:stage({...rect,x:x+rect.x,y:trayY+rect.y})});
    }
  }

  const houseBtn = stage({...ui.build,x:designWidth-193+5*wide});
  const pendingBtn = stage(ui.stash);
  const infoBar = centered(ui.info);
  const chainBtn = centered({x:826,y:2141,w:57,h:57});
  const dockY = Math.min(houseBtn.y,pendingBtn.y,infoBar.y);
  const buyWidth = Math.round(58 * Math.max(.72, scale*1080/390));
  const adWidth = Math.round(44 * Math.max(.72, scale*1080/390));
  const rushBtn = options.showRush ?
    {x:chainBtn.x-buyWidth-adWidth-12,y:infoBar.y+infoBar.h*.18,w:buyWidth,h:infoBar.h*.64} : empty;
  const adBtn = options.showRush ? {...rushBtn,x:rushBtn.x+buyWidth+4,w:adWidth} : empty;
  const avatarSlot = hud(ui.levelBase);
  const rewardTray = hasReward ? entry(rewardEntryBase) : empty;

  return {
    mergeFit:{left:stageLeft,centerLeft,top,hudTop,scale,width,designWidth,wide,counterY},
    orderClip,orderScroll:scroll,board,boardArt,counter,orders,completes,orderRewards,orderGuests,orderIcons,
    tableSlots:orders,orderPlates:orders,orderMaxScroll,orderPitch:orderPitch*scale,
    rewardTray,chestBtn:rewardTray,
    hammer:options.showHammer ? boardNotebookBox(entry,0,options.enlargeNotebook,hasReward) : empty,
    firstHammer:options.firstHammer,
    dailyEntry:dailyWidth ? entry({x:22+stackWidth,y:494,w:148,h:183}) : empty,
    pendingBtn,houseBtn,infoBar,chainBtn,rushBtn,adBtn,
    dock:{x:0,y:dockY,w:options.w,h:usableHeight-dockY},
    sellBtn:options.showRush ? empty : centered(ui.sell),
    hud:hud({x:0,y:130,w:narrowWidth,h:190}),
    avatarSlot,smileSlot:options.showSmile ? hud({x:714,y:Math.max(92, (options.insetTop-hudTop)/scale+5),w:266,h:53}) : empty,
    energySlot:hud(ui.barEnergy),coinSlot:hud(ui.barCoin),gemSlot:hud(ui.barGem),
    energyPlus:hud(ui.plus),gemPlus:hud(ui.gemPlus),shopBtn:hud(ui.shop),
    multBtn:hud({x:1001,y:Math.max(92, (options.insetTop-hudTop)/scale+5),w:49,h:53}),
    storyBtn:empty,taskBtn:empty,taskIcon:empty,bookIcon:empty,chestIcon:empty,
    badgeStory:empty,badgeChest:empty,badgeTask:empty,badgeShop:empty,
  };
}
