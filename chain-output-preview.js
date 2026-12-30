import { rollProducerOutput } from './producer-output.js'

const product = (line, level, badge) => ({kind:'product',line,level,badge})
const material = (producerId, level) => ({kind:'producer',producerId,level})
const food = level => product('food',level)
const tea = level => product('bev',level)
const peanut = product('meat',1)
const coconut = product('mint',1)
const breadOutputs = [food(1),food(2),food(3),peanut]
const teaOutputs = [tea(1),tea(2),tea(3),coconut]
const higher = (piece,badge) => ({...piece,badge})
const mystery = {hidden:true,badge:'new'}

// In supplied mockups, the contents and order of both rows are authored per tier.
const producerPreviews = {
  food: {
    4: {now:[food(1)],later:[higher(food(2),'new'),mystery]},
    5: {now:[food(1),food(2),peanut],later:[higher(food(3),'new')]},
    7: {now:breadOutputs,later:[higher(food(2),'upgrade')]},
    8: {now:breadOutputs,later:[higher(food(2),'upgrade')]},
    9: {now:breadOutputs,later:[higher(food(3),'upgrade')]},
  },
  bev: {
    4: {now:[tea(1)],later:[mystery]},
    5: {now:[tea(1),coconut],later:[higher(tea(2),'new'),higher(tea(3),'new'),{hidden:true}]},
    7: {now:teaOutputs,later:[higher(tea(2),'upgrade')]},
    8: {now:teaOutputs,later:[higher(tea(2),'upgrade')]},
  },
}

export function authoredProducerPreview(id,level) {
  return producerPreviews[id]?.[level]
}

const coin = level => product('coin',level)
const gem = level => ({kind:'gem',tier:level})
const energy = level => ({kind:'potion',tier:level})
const weighted = (piece,weight,guaranteed=0) => ({piece,weight,guaranteed})
// Consumable one-level chests: one shared definition for gameplay and the info panel.
const consumableChests = {
  gem:{taps:8,entries:[weighted(gem(1),55.6),weighted(gem(2),44.4)]},
  meat:{taps:9,entries:[weighted(product('meat',2),44.4),weighted(product('meat',3),55.6)]},
  coconut:{taps:9,entries:[weighted(product('mint',2),44.4),weighted(product('mint',3),55.6)]},
  picnic:{taps:16,entries:[
    weighted(food(3),25),weighted(food(4),20),weighted(product('meat',3),5),
    weighted(tea(3),25),weighted(tea(4),20),weighted(product('mint',3),5),
  ]},
  pearl:{taps:8,entries:[weighted(product('fish',3),50),weighted(product('fish',4),50)]},
}
export const consumableChestNames = {gem:'钻石宝箱',meat:'花生宝箱',coconut:'椰子水礼盒',picnic:'野餐篮',pearl:'珍珠宝箱'}
export const consumableChestRewardBoxes = {gemChest:'gem',meatbox:'meat',coconutChest:'coconut',picnicChest:'picnic',pearlChest:'pearl'}
const standardMaterials = {red:['food','bev','boat'],green:['toy','plant','bed']}
const shopProbabilities = [
  [weighted(coin(1),40),weighted(energy(1),60)],
  [weighted(coin(1),36.3),weighted(coin(2),9),weighted(energy(1),45.7),weighted(energy(2),9)],
  [weighted(coin(1),35.1),weighted(coin(2),13),weighted(coin(3),4.3),
    weighted(energy(1),34.7),weighted(energy(2),8.6),weighted(energy(3),4.3)],
]
export const shopChestNames=['牛皮纸礼盒','薄荷铁皮盒','红金大宝箱']

function chestEntries(box,tier) {
  if(consumableChests[box])return tier===1?consumableChests[box].entries:null
  if(box==='surprise')return shopProbabilities[tier-1]
  const materials=standardMaterials[box]
  if(!materials)return null
  const odds=tier===2?[16.6,8.3,8.3]:[25,12.5,12.5]
  const guaranteed=materials.map((id,index)=>weighted(material(id,tier),odds[index],index===0?2:1))
  const currency=tier===2?[weighted(coin(1),8.3),weighted(gem(1),8.3),weighted(coin(2),25.2),weighted(gem(2),25)]
    :[weighted(coin(1),25),weighted(gem(1),25)]
  return [...guaranteed,...currency]
}

export function chestOutputPreview(box,tier) {
  const now=chestEntries(box,tier)
  if(!now)return null
  const next=box==='surprise'?shopProbabilities[tier]:tier===1?chestEntries(box,2):null
  const key=({piece})=>[piece.kind,piece.producerId??piece.line,piece.level??piece.tier].join(':')
  const current=new Set(now.map(key))
  return {
    now:now.map(({piece,weight})=>({...piece,percent:weight})),
    later:(next??[]).filter(entry=>!current.has(key(entry))).map(({piece})=>piece),
  }
}

export function configuredChestTaps(box,tier=1) {
  if(consumableChests[box])return tier===1?consumableChests[box].taps:null
  if(standardMaterials[box])return tier===2?16:8
  return box==='surprise'?6:null
}

export function rollConfiguredChest(box,tier,random) {
  const entries=chestEntries(box,tier)
  if(!entries)return null
  const fixed=entries.flatMap(({piece,guaranteed})=>Array.from({length:guaranteed},()=>piece))
  const pool=entries.filter(entry=>!entry.guaranteed)
  const drops=[...fixed]
  while(drops.length<configuredChestTaps(box,tier)){
    drops.push(rollProducerOutput(pool,random).piece)
  }
  for(let index=drops.length-1;index>0;index--){
    const chosen=Math.floor(random()*(index+1))
    const drop=drops[index]
    drops[index]=drops[chosen]
    drops[chosen]=drop
  }
  return drops
}
