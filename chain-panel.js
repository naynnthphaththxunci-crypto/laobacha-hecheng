import { detailCellScale, scaleAt } from './panel-motion.js'

const floralAssets = [
  'card','cell','cell-arrow','selected','selected-arrow','unknown','unknown-arrow','corners',
  'count','energy','leaf','new','upgrade','output','tooltip','alert',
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
const rowPitch = 223
const left = 118
const cellPitch = 215

export function chainPanelLayout(frame,count,hasSource,products) {
  const cell = index => {
    const column=index%4
    const center=count<=3 ? 540+(column-(count-1)/2)*cellPitch : left+bodySize/2+column*cellPitch
    return rect(center-bodySize/2,369+Math.floor(index/4)*rowPitch,bodySize,199)
  }
  const cellBoxes=Array.from({length:count},(_,index)=>cell(index))
  const last=cellBoxes.at(-1)??rect(left,369,bodySize,199)
  let bottom=last.y+last.h
  const sections=[]
  for(const [key,entries] of [['source',hasSource?[{}]:[]],['now',products.now],['later',products.later]]){
    if(!entries.length)continue
    const top=bottom+(sections.length?128:134)
    const slots=entries.map((_,index)=>{
      const spread=entries.length>4 ? 4 : entries.length
      const center=540+(index%4-(spread-1)/2)*199
      return rect(center-bodySize/2,top+Math.floor(index/4)*222,bodySize,202)
    })
    sections.push({key,slots})
    bottom=slots.at(-1).y+slots.at(-1).h
  }
  const height=bottom+100
  const scale=Math.min(frame.w/1080,frame.h*.94/height)
  const x0=(frame.w-1080*scale)/2
  const y0=(frame.h-height*scale)/2
  const toScreen=box=>rect(x0+box.x*scale,y0+box.y*scale,box.w*scale,box.h*scale)
  const source=sections.find(section=>section.key==='source')?.slots[0]
  const hints=sections.find(section=>section.key==='later')?.slots.map((slot,index)=>(
    products.later[index].badge ? {index,rect:toScreen(slot)} : null
  )).filter(Boolean)??[]
  return {
    x0,y0,scale,height,cellBoxes,sections,hints,
    card:toScreen(rect(46,137,987,height-145)),
    close:toScreen(rect(900,167,97,85)),
    title:toScreen(rect(110,42,840,226)),
    source:source?toScreen(source):null,
  }
}

function art(ctx,key,x,y,w,h) {
  const image=images.get(key)
  if(image?.naturalWidth)ctx.drawImage(image,x,y,w??image.naturalWidth,h??image.naturalHeight)
}

function sheet(ctx,height) {
  const image=images.get('card')
  if(!image?.naturalWidth)return
  const {naturalWidth:w,naturalHeight:h}=image
  const cap=273,foot=238
  ctx.drawImage(image,0,0,w,cap,46,0,w,cap)
  ctx.drawImage(image,0,cap,w,h-cap-foot,46,cap,w,height-cap-foot)
  ctx.drawImage(image,0,h-foot,w,foot,46,height-foot,w,foot)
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
    ctx.fillStyle='#eedbb5'
    for(const side of [-1,1]){
      const end=540+side*inset
      ctx.fillRect(end-(side<0?Math.min(158,331-inset):0),y-2,Math.min(158,331-inset),4)
    }
  }
  centerText(ctx,caption,540,y,size,'#c7a577',420)
}

function drawCell(ctx,cell,box,last,drawPiece) {
  const {x,y}=box
  if(!cell.seen){
    art(ctx,last?'unknown':'unknown-arrow',x,y-4,last?188:199,207)
    return
  }
  const state=cell.current?'selected':'cell'
  art(ctx,last?state:state+'-arrow',x,y,last?188:200,199)
  drawPiece(cell.piece,rect(x+14,y+13,154))
  if(cell.energy)art(ctx,'energy',x+134,y+112,45,56)
  if(cell.current)art(ctx,'corners',x+15,y+21,153,148)
  if(!cell.count)return
  art(ctx,'count',x-7,y-35,71,76)
  centerText(ctx,String(cell.count),x+26,y-7,36,'#fff4db',55,{width:3,color:'#317b8a'})
}

function drawOutput(ctx,slot,entry,drawPiece) {
  const {x,y}=slot
  if(entry.hidden)art(ctx,'unknown',x,y,188,202)
  else {
    art(ctx,'output',x,y,188,202)
    drawPiece(entry.piece,rect(x+16,y+13,152))
  }
  if(entry.percent!=null)centerText(ctx,entry.percent.toFixed(1)+'%',x+137,y+164,27,'#fffdf2',93,{width:3.5,color:'#aa9578'})
  if(entry.badge==='new')art(ctx,'new',x+128,y-25,90,74)
  if(entry.badge==='upgrade')art(ctx,'upgrade',x+124,y-20,64,67)
}

function drawTooltip(ctx,slot,hint,text,now) {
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
  centerText(ctx,text,0,-94,32,'#1b6a54',365)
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
    sheet(ctx,layout.height)
    centerText(ctx,view.title,538,141,65,'#fff8e2',495,{width:7,color:'#45663a'})
    heading(ctx,'等级'+view.level,305,{leaves:true})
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
        heading(ctx,'产自',slot.y-53)
        drawOutput(ctx,slot,{piece:view.source,hidden:!view.sourceSeen},drawPiece)
        if(view.sourceUsesEnergy)art(ctx,'energy',slot.x+132,slot.y+114,45,56)
        if(view.sourceBadge)art(ctx,view.sourceBadge,slot.x+124,slot.y-20,64,67)
        continue
      }
      const later=key==='later'
      heading(ctx,later?'升级后额外产出':'可生成',slots[0].y-65,{leaves:!later,rule:true})
      slots.forEach((slot,index)=>drawOutput(ctx,slot,view[key][index],drawPiece))
    }
    if(view.hint){
      const slot=layout.sections.find(section=>section.key==='later')?.slots[view.hint.index]
      const entry=view.later[view.hint.index]
      if(entry?.badge){
        const text=entry.badge==='upgrade'?'棋子生成概率提高':'可以生成新的棋子'
        drawTooltip(ctx,slot,view.hint,text,view.nowMs)
      }
    }
  }
  ctx.restore()
}
