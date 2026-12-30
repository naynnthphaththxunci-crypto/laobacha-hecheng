// Ordinary product gem prices and separate non-tradable generator reference values.
import { suppliedItems } from './piece-art.js'
export const shopGemValues = Object.freeze({
  food: Object.freeze([null,null,null,1,2,4,7,13,25,47,89,170,320,610,1160,2210]),
  bev: Object.freeze([null,null,null,1,2,4,7,13,25,47,89,170,320,610,1160]),
  meat: Object.freeze([null,1,2,4,7,14,25,48]),
  mint: Object.freeze([null,1,3,6,11,21,35,67]),
  fish: Object.freeze([null,6,12,23,43,82,160,300,560,1070,2040]),
  plant: Object.freeze([null,2,5,10,18,34,65,118]),
  toy: Object.freeze([null,null,1,2,4,7,14,26,50,94,180,342]),
  bed: Object.freeze([null,1,3,6,11,21,39,74,140,270,510,970,1840]),
  wand: Object.freeze([null,4,8,15,29,55,100,200]),
})
// Confirmed 2026-12-30: economic reference only; never a shop offer or board sale price.
export const producerGemValues = Object.freeze({
  food: Object.freeze([null,40]),
  bev: Object.freeze([null,40]),
  toy: Object.freeze([null,45]),
  bed: Object.freeze([null,45]),
  plant: Object.freeze([null,45]),
  boat: Object.freeze([null,80]),
  dog: Object.freeze([null,60]),
  net: Object.freeze([null,3,6,10,20,50]),
});
export function producerGemValue(id,level){
  if(!Number.isInteger(level)||level<1||!Object.hasOwn(producerGemValues,id))return null;
  return producerGemValues[id][level]??null;
}
export const hotShopOffers = Object.freeze(Object.entries(shopGemValues).flatMap(([line,prices])=>
  prices.flatMap((price,pieceLevel)=>{
    const item=suppliedItems[line]?.[pieceLevel];
    return Number.isInteger(price)&&item ? [Object.freeze({key:`hot-${line}-${pieceLevel}`,id:'product',name:item.name,line,pieceLevel,price})]:[];
  })
))
// Sample without replacement, with a different set whenever there are unused candidates.
export function pickShopOffers(pool,previous,rng,count=9){
  if(count<=0)return [];
  const remaining=pool.slice(),result=[];
  while(remaining.length&&result.length<count){
    result.push(remaining.splice(Math.floor(rng()*remaining.length),1)[0]);
  }
  if(pool.length>count&&result.every(offer=>previous.includes(offer.key))){
    const outside=remaining.filter(offer=>!previous.includes(offer.key));
    if(outside.length)result[result.length-1]=outside[Math.floor(rng()*outside.length)];
  }
  return result;
}
