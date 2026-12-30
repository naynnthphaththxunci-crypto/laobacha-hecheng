import { compactPanelPose, compactOpenMs } from './panel-motion.js'
import { energyPurchaseSequence as sequence } from './energy-purchase-art/sequence.js'

const width=928, height=1118
const framesPerSheet=sequence.cols*sequence.rows
const files=['panel','character',...Array.from({length:Math.ceil(sequence.count/framesPerSheet)},(_,i)=>'idle-'+i)]
const images=new Map()
if(typeof Image==='function'){
  for(const key of files){
    const image=new Image()
    image.__bootSrc=new URL('./energy-purchase-art/'+key+'.webp',import.meta.url).href
    images.set(key,image)
  }
}
export function energyPurchaseImages(){return [...images.values()]}
export function armEnergyPurchaseImages(){
  for(const image of images.values())if(!image.src)image.src=image.__bootSrc
}

// Source layout is 1080 × 2340; retain the PSD's original panel location.
export function energyPurchaseLayout(w,h,elapsed){
  const pose=compactPanelPose(Math.max(0,elapsed))
  const unit=Math.min(w/1080,h/2340)
  const cx=(w-1080*unit)/2+(60+width/2)*unit
  const cy=(h-2340*unit)/2+(420+height/2)*unit
  const scale=unit*pose.scale
  const card={x:cx-width*scale/2,y:cy-height*scale/2,w:width*scale,h:height*scale}
  const box=(x,y,w,h)=>({x:card.x+x*scale,y:card.y+y*scale,w:w*scale,h:h*scale})
  return {card,close:box(818,135,65,66),buy:box(506,789,318,138),scale,opacity:pose.opacity,
    ready:elapsed>=compactOpenMs && !!images.get('panel')?.naturalWidth,elapsed}
}
export function energyPurchaseFrame(elapsed){
  const count=sequence.count
  return Math.floor(Math.max(0,elapsed)*24/1000)%count
}
export function drawEnergyPurchase(ctx,frame,layout,price){
  const {card,scale,opacity,elapsed}=layout
  ctx.save()
  ctx.fillStyle='rgba(0,0,0,'+Math.min(.70,Math.max(0,elapsed)*.70/180)+')'
  ctx.fillRect(0,0,frame.w,frame.h)
  const panel=images.get('panel')
  if(panel?.naturalWidth && opacity>0){
    ctx.globalAlpha*=opacity
    ctx.translate(card.x,card.y)
    ctx.scale(scale,scale)
    ctx.drawImage(panel,0,0,width,height)
    const index=energyPurchaseFrame(elapsed)
    const sheet=images.get('idle-'+Math.floor(index/framesPerSheet))
    // Hold the source PSD pose until the whole loop is loaded, avoiding missing-frame flicker.
    if(files.slice(2).every(key=>images.get(key)?.naturalWidth) && sheet?.naturalWidth){
      const at=index%framesPerSheet
      ctx.drawImage(sheet,(at%sequence.cols)*sequence.tileW,Math.floor(at/sequence.cols)*sequence.tileH,
        sequence.tileW,sequence.tileH,...sequence.placement)
    }else{
      const fallback=images.get('character')
      if(fallback?.naturalWidth)ctx.drawImage(fallback,0,397,480,673)
    }
    ctx.font='bold 53px "975 Maru", sans-serif'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.lineJoin='round'
    ctx.lineWidth=5
    ctx.strokeStyle='#96322f'
    ctx.shadowColor='rgba(105,30,26,.65)'
    ctx.shadowOffsetY=3*scale
    ctx.shadowBlur=3*scale
    ctx.strokeText(String(price),721,854,120)
    ctx.fillStyle='#fff8ee'
    ctx.fillText(String(price),721,854,120)
  }
  ctx.restore()
}
