import { designBox } from './hainan-onboarding.js'
import { scaleAt } from './panel-motion.js'

const art = new Map()
const artNames = ['parapet','wall','tab-plates','tab-diamond','tab-tea','close','panel','tile','buy','diamond',
  'daily-cash','daily-energy','daily-free','info','clock','hot-tea','hot-mask','hot-clip',
  'product-shadows','hot-fins','hot-goose','hot-coconut','hot-shell','hot-conch','hot-hay','rare','refresh','arrows']

export const shopArtImages = typeof Image === 'function' ? artNames.map(name => {
  const image = new Image()
  image.__bootSrc = new URL(`./shop-ui/${name}.png`, import.meta.url).href
  art.set(name,image)
  return image
}) : []

export const hotShopOffers = [
  ['tea','条纹红茶','bev',5,4], ['mask','潜水面罩','wand',3,15], ['clip','鼻夹','wand',1,4],
  ['fins','潜水脚蹼','wand',5,55], ['goose','大白鹅','bed',6,39], ['coconut','青椰子','mint',1,3],
  ['shell','普通扇贝壳','fish',1,6], ['conch','皇冠海螺','fish',5,39], ['hay','干草块','bed',1,45],
].map(([key,name,line,pieceLevel,price]) => ({
  key:'hot-'+key, name, line, pieceLevel, price, id:key==='hay'?'bed':'product',
  ...(key==='hay'?{producerLevel:1, rare:true}:{}),
}))
export const shopRefreshPrice = 45
const shopFrameMs = 1000 / 24
export const shopOpenMs = shopFrameMs * 5
export const shopTabRevealMs = shopFrameMs * 4

const clamp = (value,min,max) => Math.min(max,Math.max(min,value))
const has = (box,x,y) => x>=box.x && y>=box.y && x<box.x+box.w && y<box.y+box.h

export function shopLayout(frame, ui, daily) {
  const design=designBox(frame,0,0,1080,2340)
  const unit=design.w/1080
  const box=(x,y,w,h)=>({x:design.x+x*unit,y:design.y+y*unit,w:w*unit,h:h*unit})
  const close=box(968,424,102,112)
  const wall=box(0,780,1080,1560)
  const tabs={gems:box(0,2232,540,108),market:box(540,2232,540,108)}
  const clip=box(0,780,1080,1452)
  const maxScroll=Math.max(0,2894-2232)*unit
  const scroll=ui.tab==='gems'?0:ui.scroll
  const list=(x,y,w,h)=>box(x,y-scroll/unit,w,h)
  const makeOffer=(offer,index,isHot)=> {
    const x=94+(index%3)*305
    const y=(isHot?1563+Math.floor(index/3)*405:907)
    return {offer, tile:list(x,y,275,344), buy:list(x-1,y+262,277,99),
      info:list(x+219,y-17,64,65), stock:list(x+36,y+198,205,58),
      icon:list(x+41,y+45,193,139), rare:list(x-12,y-10,173,167)}
  }
  const offers=ui.tab==='gems'?[]:[
    ...daily.map((offer,index)=>makeOffer(offer,index,false)),
    ...hotShopOffers.map((offer,index)=>makeOffer(offer,index,true)),
  ]
  return {unit, design, close, wall, tabs, clip, maxScroll, offers,
    header:box(0,335,1080,450),
    daily:list(61,783,958,626), hot:list(61,1439,958,1443),
    dailyTimer:list(133,1292,815,70), hotTimer:list(133,2757,815,70),
    refresh:list(674,2760,166,63), gemPanel:box(61,783,958,360)}
}
export function shopControl(layout,x,y,guide) {
  if(has(layout.close,x,y))return 'close'
  if(guide!=='claim'){
    for(const [tab,box] of Object.entries(layout.tabs))if(has(box,x,y))return 'tab-'+tab
  }
  if(!has(layout.clip,x,y))return null
  for(const card of layout.offers){
    if(guide==='claim'&&card.offer.key!=='free')continue
    if(has(card.buy,x,y))return 'buy-'+card.offer.key
    if(guide!=='claim'&&has(card.info,x,y))return 'info-'+card.offer.key
  }
  if(guide!=='claim'&&layout.offers.length&&has(layout.refresh,x,y))return 'refresh'
  return null
}
export function shopCanScroll(layout, x, y) {
  return Boolean(layout.offers.length)&&has(layout.clip,x,y)
}
export function shopDragOffset(value, max, unit) {
  const bound=clamp(value,0,max)
  const outside=value-bound
  const limit=420*unit
  return bound+outside*.56/(1+Math.abs(outside)/Math.max(1,limit))
}
export function shopScrollNow(ui,now) {
  if(!ui.returnTo)return ui.scroll
  const {from,to,at}=ui.returnTo
  const elapsed=clamp((now-at)/320,0,1)
  if(elapsed===1)ui.returnTo=null
  ui.scroll=to+(from-to)*(1-elapsed)**3
  return ui.scroll
}

function paint(ctx,name,box) {
  const img=art.get(name)
  if(img?.naturalWidth)ctx.drawImage(img,box.x,box.y,box.w,box.h)
}
// Shadow positions in the atlas and offsets from each icon in 商城.psd.
const productShadows = {
  'daily-cash': [2, 2, 151, 76, -1, 60],
  'daily-energy': [187, 2, 98, 58, 64, 84],
  'daily-free': [372, 2, 111, 90, 67, 46],
  'hot-tea': [557, 2, 174, 83, 15, 62],
  'hot-mask': [2, 152, 94, 68, 89, 70],
  'hot-clip': [187, 152, 151, 142, 14, 1],
  'hot-fins': [372, 152, 106, 124, 72, 36],
  'hot-goose': [557, 152, 88, 48, 11, 126],
  'hot-coconut': [2, 302, 118, 56, 25, 77],
  'hot-shell': [187, 302, 78, 91, 65, 33],
  'hot-conch': [372, 302, 102, 81, 51, 66],
  'hot-hay': [557, 302, 135, 83, 56, 46],
}
function icon(ctx,name,box) {
  const img=art.get(name)
  if(!img?.naturalWidth)return
  const scale=Math.min(box.w/img.naturalWidth,box.h/img.naturalHeight)
  const w=img.naturalWidth*scale,h=img.naturalHeight*scale
  const x=box.x+(box.w-w)/2, y=box.y+(box.h-h)/2
  const shadows=art.get('product-shadows')
  if(shadows?.naturalWidth){
    const [sx,sy,sw,sh,dx,dy]=productShadows[name]
    ctx.drawImage(shadows,sx,sy,sw,sh,x+dx*scale,y+dy*scale,sw*scale,sh*scale)
  }
  paint(ctx,name,{x,y,w,h})
}
function label(ctx,text,x,y,size,color,outline=null) {
  ctx.save()
  ctx.font=`bold ${size}px "975 Maru", sans-serif`
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  if(outline){
    ctx.lineWidth=size*.15
    ctx.lineJoin='round'
    ctx.strokeStyle=outline
    ctx.strokeText(text,x,y)
  }
  ctx.fillStyle=color
  ctx.fillText(text,x,y)
  ctx.restore()
}
function caption(ctx,text,box,size,color,outline) {
  label(ctx,text,box.x+box.w/2,box.y+box.h*.52,size,color,outline)
}
function panel(ctx,box,unit,title) {
  const img=art.get('panel')
  if(img?.naturalWidth){
    const top=104,bottom=84,h=img.naturalHeight
    ctx.drawImage(img,0,0,img.naturalWidth,top,box.x,box.y,box.w,top*unit)
    ctx.drawImage(img,0,top,img.naturalWidth,h-top-bottom,box.x,box.y+top*unit,box.w,box.h-(top+bottom)*unit)
    ctx.drawImage(img,0,h-bottom,img.naturalWidth,bottom,box.x,box.y+box.h-bottom*unit,box.w,bottom*unit)
  }
  label(ctx,title,box.x+box.w/2,box.y+43*unit,46*unit,'#fff8ed','#a63e33')
}
function button(ctx,box,key,scale,draw) {
  ctx.save()
  scaleAt(ctx,box.x+box.w/2,box.y+box.h/2,scale(key))
  draw()
  ctx.restore()
}
function timer(ctx,box,unit,time,hot) {
  ctx.fillStyle='#f0dbc0'
  ctx.strokeStyle='#d9b18e'
  ctx.lineWidth=2.5*unit
  ctx.beginPath();ctx.roundRect(box.x,box.y,box.w,box.h,box.h/2);ctx.fill();ctx.stroke()
  const center=box.x+box.w*(hot ? .37 : .50)
  ctx.save()
  ctx.font=`bold ${38*unit}px "975 Maru", sans-serif`
  const width=ctx.measureText(time).width
  ctx.restore()
  paint(ctx,'clock',{x:center-width/2-31*unit,y:box.y+10*unit,w:49*unit,h:48*unit})
  label(ctx,time,center+26*unit,box.y+box.h/2,38*unit,'#885532')
}
function drawOffer(ctx,card,unit,stock,scale) {
  const {offer,tile,buy,info}=card
  paint(ctx,'tile',tile)
  icon(ctx,offer.key.startsWith('hot-')?offer.key:'daily-'+offer.key,card.icon)
  ctx.fillStyle='#d7c7af'
  ctx.beginPath()
  ctx.roundRect(card.stock.x,card.stock.y,card.stock.w,card.stock.h,card.stock.h*.32)
  ctx.fill()
  caption(ctx,'剩余：'+stock,card.stock,35*unit,'#523727')
  button(ctx,buy,'buy-'+offer.key,scale,()=>{
    if(stock)paint(ctx,'buy',buy)
    else{
      ctx.fillStyle='#94836f'
      ctx.beginPath();ctx.roundRect(buy.x,buy.y,buy.w,buy.h,buy.h*.29);ctx.fill()
    }
    if(stock&&offer.price){
      paint(ctx,'diamond',{x:buy.x+51*unit,y:buy.y+17*unit,w:64*unit,h:64*unit})
      label(ctx,String(offer.price),buy.x+buy.w*.63,buy.y+buy.h*.52,55*unit,'#fff','#347b54')
    }else caption(ctx,stock?'免费':'售罄',buy,51*unit,'#fff',stock?'#347b54':'#70604e')
  })
  if(offer.rare)paint(ctx,'rare',card.rare)
  button(ctx,info,'info-'+offer.key,scale,()=>paint(ctx,'info',info))
}
export function paintShopInterface(ctx,layout,ui,options) {
  const {unit,clip,wall,tabs,header,close}=layout
  const {pose,scale,stock,time,gems,marketUnlocked,now,contentTab=ui.tab}=options
  ctx.save()
  ctx.translate(0,pose.body*unit)
  paint(ctx,'wall',wall)
  ctx.save()
  ctx.beginPath();ctx.rect(clip.x,clip.y,clip.w,clip.h);ctx.clip()
  if(contentTab==='gems'){
    panel(ctx,layout.gemPanel,unit,'钻石')
    const box=layout.gemPanel
    paint(ctx,'diamond',{x:box.x+385*unit,y:box.y+160*unit,w:78*unit,h:78*unit})
    label(ctx,String(gems),box.x+box.w*.55,box.y+199*unit,53*unit,'#754c30')
  }else{
    panel(ctx,layout.daily,unit,'每日特价')
    panel(ctx,layout.hot,unit,'热卖商品')
    for(const card of layout.offers){
      if(card.buy.y+card.buy.h>clip.y&&card.info.y<clip.y+clip.h)drawOffer(ctx,card,unit,stock(card.offer),scale)
    }
    timer(ctx,layout.dailyTimer,unit,time,false)
    timer(ctx,layout.hotTimer,unit,time,true)
    const box=layout.refresh
    button(ctx,box,'refresh',scale,()=>{
      paint(ctx,'refresh',box)
      paint(ctx,'arrows',{x:box.x+10*unit,y:box.y+13*unit,w:42*unit,h:35*unit})
      paint(ctx,'diamond',{x:box.x+53*unit,y:box.y+11*unit,w:40*unit,h:40*unit})
      label(ctx,String(shopRefreshPrice),box.x+125*unit,box.y+box.h*.52,37*unit,'#fff','#a84738')
    })
    if(ui.info){
      const card=layout.offers.find(card=>card.offer.key===ui.info)
      if(card){
        const y=card.icon.y+card.icon.h*.69
        ctx.fillStyle='rgba(73,44,32,.90)'
        ctx.beginPath();ctx.roundRect(card.tile.x+9*unit,y,card.tile.w-18*unit,51*unit,12*unit);ctx.fill()
        label(ctx,card.offer.name,card.tile.x+card.tile.w/2,y+26*unit,28*unit,'#fff8e9')
      }
    }
  }
  ctx.restore()
  paint(ctx,'parapet',header)
  button(ctx,close,'close',scale,()=>paint(ctx,'close',close))
  ctx.restore()
  ctx.save()
  ctx.translate(0,pose.tabs*unit)
  drawShopTabs(ctx,tabs,unit,ui,now,marketUnlocked)
  ctx.restore()
}

// 点击切换 at 24 fps. The outgoing plate is inactive at frame 3.
function shopTabPose(ui, now) {
  const frame = ui.switchAt == null ? 11 : clamp((now-ui.switchAt)/shopFrameMs,0,11)
  const active = frame < 3 ? ui.fromTab : frame < 4 ? null : ui.tab
  return { active, frame }
}

const teaScales = [1,1,1,.81,.89,.98,1.03,1.01,.99,.99,1,1]
const teaLift = [0,0,0,0,9,19,24,22,9,-3,-3,0]
const diamondX = [1,.95,.89,.96,1.04,1.10,1.06,1.01,.98,.99,1,1]
const diamondY = [1,.94,.86,.94,1.04,1.11,1.07,1.01,.98,.99,1,1]
const diamondAngle = [0,-1.5,-3,-1,1.5,3,2,0,-1,-.5,0,0]

function drawShopTabs(ctx,tabs,unit,ui,now,marketUnlocked) {
  const plates=art.get('tab-plates')
  if(!plates?.naturalWidth)return
  const {active,frame}=shopTabPose(ui,now)
  const index=Math.floor(frame)
  for(const [key,box] of Object.entries(tabs)){
    const isGem=key==='gems'
    const enabled=isGem||marketUnlocked
    const sourceY=(isGem?active!==key:active===key)?108:0
    ctx.save()
    if(!enabled)ctx.globalAlpha=.55
    if(key===ui.tab&&index>=2&&index<4)ctx.filter='brightness(.88)'
    ctx.drawImage(plates,isGem?0:540,sourceY,540,108,box.x,box.y,box.w,box.h)
    ctx.restore()
  }

  function paintTabIcon(key,name,x,y,w,h) {
    const box=tabs[key]
    const animating=ui.tab===key && frame<11
    ctx.save()
    if(key==='market'&&!marketUnlocked)ctx.globalAlpha=.55
    const pivotX=box.x+(x+w/2)*unit
    const pivotY=box.y+(y+h/2)*unit
    ctx.translate(pivotX,pivotY)
    if(animating&&key==='gems'){
      ctx.rotate(diamondAngle[index]*Math.PI/180)
      ctx.scale(diamondX[index],diamondY[index])
    }else if(animating){
      ctx.translate(0,-teaLift[index]*unit)
      ctx.scale(teaScales[index],teaScales[index])
    }
    paint(ctx,name,{x:-w*unit/2,y:-h*unit/2,w:w*unit,h:h*unit})
    ctx.restore()
  }
  paintTabIcon('gems','tab-diamond',205,13,114,92)
  paintTabIcon('market','tab-tea',227,12,94,94)
}

// Positions sampled from the 24 fps opening comp, in design pixels.
export function shopEntrance(age) {
  const frame=clamp(age*24/1000,0,5)
  const sample=keys=>{
    const index=Math.floor(frame)
    return keys[index]+(keys[Math.min(5,index+1)]-keys[index])*(frame-index)
  }
  return {body:sample([2135,1590,1060,530,0,0]),tabs:sample([108,108,108,108,0,0]),
    dim:sample([0,.28,.67,.70,.70,.70])}
}
