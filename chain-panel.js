import { detailCellScale, scaleAt } from './panel-motion.js'

const floralAssets = [
  'card','card-short','energy-chest-card','energy-chest-piece','welcome-chest-piece','cell','cell-arrow','selected','selected-arrow','unknown','unknown-arrow','corners',
  'count','energy','leaf','rule','new','upgrade','output','tooltip','alert','close',
  'tooltip-upgrade-text','tooltip-new-text','bread-source',
  ...Array.from({length:4},(_,index)=>'energy-chest-output-'+(index+1)),
  ...Array.from({length:4},(_,index)=>'welcome-chest-output-'+(index+1)),
  ...Array.from({length:8},(_,index)=>'bread-'+(index+1)),
]
const images = new Map()
if (typeof Image === 'function') {
  for (const key of floralAssets) {
    const image = new Image()
    image.__bootSrc = new URL(`./chain-panel-art/floral/${key}.webp`, import.meta.url).href
    images.set(key, image)
  }
}

export function chainPanelImages() {
  return [...images.values()]
}

const rect = (x,y,w,h=w) => ({x,y,w,h})
const bodySize = 188
const rowPitch = 224
const left = 120
const cellPitch = 217
const designWidth = 1080
const cardX = 38
const cardWidth = 1005
const maxCardWidth = 480

const shortCardHeight = 672
const energyChestCardHeight = 1251

export function chainPanelLayout(frame,count,hasSource,products,{energyChest=false,welcomeChest=false,consumableChest=false,outputCount=null}={}) {
  const cell = index => {
    const column=index%4
    const center=count<=3 ? 540+(column-(count-1)/2)*cellPitch : left+bodySize/2+column*cellPitch
    return rect(center-bodySize/2,367+Math.floor(index/4)*rowPitch,bodySize,206)
  }
  const cellBoxes=Array.from({length:count},(_,index)=>cell(index))
  const last=cellBoxes.at(-1)??rect(left,367,bodySize,206)
  let bottom=last.y+last.h
  const sections=[]
  for(const [key,entries] of [['source',hasSource?[{}]:[]],['now',products.now],['later',products.later]]){
    if(!entries.length)continue
    const energyRow=(energyChest||welcomeChest||consumableChest)&&key==='now'
    const top=energyRow?693:bottom+(key==='source'?116:sections.length?128:134)
    const slots=entries.map((_,index)=>{
      const spread=energyRow&&consumableChest?Math.min(4,entries.length-Math.floor(index/4)*4):Math.min(4,entries.length)
      const center=energyRow?542+(index%4-(spread-1)/2)*202.5:540+(index%4-(spread-1)/2)*199
      return rect(center-bodySize/2+(key==='source'?9:0),top+Math.floor(index/4)*222,bodySize,195)
    })
    sections.push({key,slots})
    bottom=slots.at(-1).y+slots.at(-1).h
  }
  const height=(energyChest||welcomeChest||consumableChest) ? Math.max(energyChestCardHeight,bottom+99) : bottom+99
  const cardArt=(welcomeChest||energyChest||consumableChest)&&height===energyChestCardHeight?'energy-chest-card'
    :height===shortCardHeight?'card-short':'card'
  const gameScale=frame.mergeFit?.scale ?? frame.w/designWidth
  const scale=Math.min(gameScale*.95,frame.h*.78/height,maxCardWidth/cardWidth)
  const x0=(frame.w-designWidth*scale)/2
  const y0=(frame.h-height*scale)/2
  const toScreen=box=>rect(x0+box.x*scale,y0+box.y*scale,box.w*scale,box.h*scale)
  const source=sections.find(section=>section.key==='source')?.slots[0]
  const hints=sections.find(section=>section.key==='later')?.slots.map((slot,index)=>(
    products.later[index].badge ? {index,rect:toScreen(slot)} : null
  )).filter(Boolean)??[]
  return {
    x0,y0,scale,height,cardArt,energyChest,welcomeChest,consumableChest,outputCount,cellBoxes,sections,hints,
    card:toScreen(rect(cardX,140,cardWidth,height-148)),
    close:toScreen(rect(910,141,93,94)),
    title:toScreen(rect(76,0,826,219)),
    source:source?toScreen(source):null,
  }
}

function art(ctx,key,x,y,w,h) {
  const image=images.get(key)
  if(image?.naturalWidth)ctx.drawImage(image,x,y,w??image.naturalWidth,h??image.naturalHeight)
}

function tile(ctx,key,x,y,w,h) {
  ctx.save()
  const scale=ctx.getTransform().a
  ctx.shadowColor='rgba(93,58,58,.31)'
  ctx.shadowOffsetY=7*scale
  ctx.shadowBlur=7*scale
  art(ctx,key,x,y,w,h)
  ctx.restore()
}

function sheet(ctx,height,cardArt) {
  if(cardArt!=='card'&&images.get(cardArt)?.naturalWidth){
    art(ctx,cardArt,cardX,0,cardWidth,height)
    return
  }
  const image=images.get('card')
  if(!image?.naturalWidth)return
  const {naturalWidth:w,naturalHeight:h}=image
  const cap=273,foot=210
  ctx.drawImage(image,0,0,w,cap,cardX,0,cardWidth,cap)
  ctx.drawImage(image,0,cap,w,h-cap-foot,cardX,cap,cardWidth,height-cap-foot)
  ctx.drawImage(image,0,h-foot,w,foot,cardX,height-foot,cardWidth,foot)
}

function centerText(ctx,text,x,y,size,color,maxWidth,outline) {
  ctx.font=`bold ${size}px "975 Maru", sans-serif`
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  if(outline){
    ctx.lineWidth=outline.width
    ctx.lineJoin='round'
    ctx.strokeStyle=outline.color
    ctx.strokeText(text,x,y,maxWidth)
  }
  ctx.fillStyle=color
  ctx.fillText(text,x,y,maxWidth)
}

function heading(ctx,caption,y,{leaves=false,rule=false}={}) {
  const size=46
  const gap=caption.length*size/2
  if(leaves){
    art(ctx,'leaf',540-gap-69,y-21,43,38)
    ctx.save()
    ctx.translate(1080,0)
    ctx.scale(-1,1)
    art(ctx,'leaf',540-gap-69,y-21,43,38)
    ctx.restore()
  }
  if(rule){
    const inset=gap+(leaves?114:43)
    const width=Math.min(83,331-inset)
    art(ctx,'rule',540-inset-width,y-2,width,4)
    ctx.save()
    ctx.translate(1080,0)
    ctx.scale(-1,1)
    art(ctx,'rule',540-inset-width,y-2,width,4)
    ctx.restore()
  }
  centerText(ctx,caption,540,y,size,'#c7a577',420)
}

function drawCell(ctx,cell,box,last,drawPiece) {
  const {x,y}=box
  if(!cell.seen){
    tile(ctx,last?'unknown':'unknown-arrow',x,y-4,last?188:199,206)
    return
  }
  if(cell.piece.kind==='chest'&&cell.piece.box==='welcome'&&cell.current&&images.get('welcome-chest-piece')?.naturalWidth){
    tile(ctx,'welcome-chest-piece',x-14,y,202,191)
    return
  }
  const state=cell.current?'selected':'cell'
  tile(ctx,last?state:state+'-arrow',x,y,last?188:cell.current?196:198,cell.current?185:191)
  const {piece}=cell
  const breadKey='bread-'+piece.level
  if(piece.kind==='chest'&&piece.box==='energy'&&images.get('energy-chest-piece')?.naturalWidth){
    art(ctx,'energy-chest-piece',x,y,188,191)
  }else if(piece.kind==='product'&&piece.line==='food'&&images.get(breadKey)?.naturalWidth){
    art(ctx,breadKey,x,y,188,191)
  }else{
    drawPiece(piece,rect(x+14,y+13,154))
  }
  if(cell.energy)art(ctx,'energy',x+134,y+112,45,56)
  if(cell.current)art(ctx,'corners',x+11,y+12,160,164)
  if(!cell.count)return
  art(ctx,'count',x-3,y-36,65,72)
  centerText(ctx,String(cell.count),x+26,y-11,34,'#fff4db',55,{width:4,color:'#dd8c29'})
}

function drawOutput(ctx,slot,entry,drawPiece,{source=false,energyChest=false,welcomeChest=false}={}) {
  const {x,y}=slot
  if(entry.hidden)tile(ctx,'unknown',x,y,188,195)
  else {
    tile(ctx,'output',x,y,188,195)
    const {piece}=entry
    const energyArt='energy-chest-output-'+piece.tier
    const welcomeArt='welcome-chest-output-'+(piece.kind==='gem'?piece.tier+2:piece.level)
    if(welcomeChest&&images.get(welcomeArt)?.naturalWidth){
      art(ctx,welcomeArt,x,y,188,195)
    }else if(energyChest&&piece.kind==='potion'&&images.get(energyArt)?.naturalWidth){
      art(ctx,energyArt,x,y,188,195)
    }else if(source&&piece.producerId==='food'&&piece.level===4&&images.get('bread-source')?.naturalWidth){
      art(ctx,'bread-source',x,y,188,195)
    }else{
      drawPiece(piece,rect(x+16,y+13,152))
    }
  }
  if(entry.percent!=null)centerText(ctx,entry.percent.toFixed(1)+'%',x+137,y+164,27,'#fffdf2',93,{width:3.5,color:'#aa9578'})
  if(entry.badge==='new')art(ctx,'new',x+128,y-25,90,74)
  if(entry.badge==='upgrade')art(ctx,'upgrade',x+124,y-20,64,67)
}

function drawTooltip(ctx,slot,hint,badge,now) {
  if(!slot)return
  const age=Math.max(0,now-hint.startedAt)
  const p=Math.min(1,age/340)
  const overshoot=1.9
  const scale=1+(overshoot+1)*(p-1)**3+overshoot*(p-1)**2
  if(scale<=0)return
  ctx.save()
  ctx.translate(slot.x+slot.w/2,slot.y+12)
  ctx.scale(scale,scale)
  art(ctx,'tooltip',-200,-162,400,162)
  const upgrade=badge==='upgrade'
  const textWidth=upgrade?261:194
  art(ctx,upgrade?'tooltip-upgrade-text':'tooltip-new-text',-textWidth/2,-105,textWidth,31)
  ctx.restore()
}

export function drawChainPanel(ctx,frame,layout,view,drawPiece,pose) {
  ctx.save()
  ctx.fillStyle='rgba(0,0,0,'+pose.dim+')'
  ctx.fillRect(0,0,frame.w,frame.h)
  if(pose.scale>0){
    ctx.globalAlpha*=pose.opacity
    ctx.translate(frame.w/2,frame.h/2)
    ctx.scale(pose.scale,pose.scale)
    ctx.translate(layout.x0-frame.w/2,layout.y0-frame.h/2)
    ctx.scale(layout.scale,layout.scale)
    sheet(ctx,layout.height,layout.cardArt)
    art(ctx,'close',920,151,73,74)
    ctx.save()
    const pixelScale=ctx.getTransform().a
    ctx.shadowColor='#734b41'
    ctx.shadowOffsetY=7*pixelScale
    ctx.shadowBlur=5*pixelScale
    centerText(ctx,view.title,538,136,68,'#fff8e2',460,{width:7,color:'#91483c'})
    ctx.restore()
    heading(ctx,'等级'+view.level,300,{leaves:true})
    view.cells.forEach((cell,index)=>{
      const box=layout.cellBoxes[index]
      const scale=detailCellScale(pose.cellFrame,index,view.cells.length)
      if(scale<=0)return
      ctx.save()
      scaleAt(ctx,box.x+box.w/2,box.y+box.h/2,scale)
      drawCell(ctx,cell,box,index===view.cells.length-1,drawPiece)
      ctx.restore()
    })
    for(const {key,slots} of layout.sections){
      if(key==='source'){
        const slot=slots[0]
        heading(ctx,'产自',slot.y-61,{rule:true})
        drawOutput(ctx,slot,{piece:view.source,hidden:!view.sourceSeen},drawPiece,{source:true})
        if(view.sourceUsesEnergy)art(ctx,'energy',slot.x+127,slot.y+109,45,56)
        if(view.sourceBadge)art(ctx,view.sourceBadge,slot.x+124,slot.y-20,64,67)
        continue
      }
      const later=key==='later'
      heading(ctx,later?'升级后额外产出':'可生成',slots[0].y-65,{leaves:!later,rule:true})
      slots.forEach((slot,index)=>drawOutput(ctx,slot,view[key][index],drawPiece,{energyChest:layout.energyChest,welcomeChest:layout.welcomeChest}))
    }
    if(layout.outputCount){
      const row=layout.sections.find(s=>s.key==='now');
      if(row)centerText(ctx,'共可产出 '+layout.outputCount+' 枚棋子',540,row.slots.at(-1).y+242,32,'#a88b67',650);
    }
    if(view.hint){
      const slot=layout.sections.find(section=>section.key==='later')?.slots[view.hint.index]
      const entry=view.later[view.hint.index]
      if(entry?.badge){
        drawTooltip(ctx,slot,view.hint,entry.badge,view.nowMs)
      }
    }
  }
  ctx.restore()
}
