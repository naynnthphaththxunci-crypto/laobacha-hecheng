import { items as suppliedItems, producers as suppliedProducers } from './hainan-art/placements.js'

function assetUrls(chains, directory) {
  return Object.fromEntries(Object.entries(chains).flatMap(([id, levels]) =>
    Object.entries(levels).map(([level, placement]) => [
      `./assets/${directory}/${id}_${level}.png`,
      new URL(`./hainan-art/${placement.asset}?v=${directory === "producers" && id === "net" ? "reef-shadow" : "piece-layout"}`, import.meta.url).href,
    ])))
}

const suppliedItemAssets = assetUrls(suppliedItems, 'items')
const suppliedProducerAssets = assetUrls(suppliedProducers, 'producers')
export { suppliedItemAssets, suppliedItems, suppliedProducerAssets, suppliedProducers }

export const suppliedLineNames = {
  food: '烤面包',
  meat: '花生点心',
  bev: '红茶',
  mint: '椰汁',
  toy: '充气玩具',
  wand: '海滨潜水用品',
  bed: '牲畜',
  plant: '芒果甜品',
  fish: '海岛珍稀贝壳',
  dog: '猫咪潮玩手办',
}

export const suppliedProducerNames = {
  food: '烘焙工坊',
  bev: '茶饮工坊',
  toy: '海滨用品',
  bed: '牧场',
  boat: '海洋采集工具',
  net: '海底礁石',
  plant: '芒果树',
  dog: '扭蛋机',
}

const levels = [...Object.values(suppliedItems), ...Object.values(suppliedProducers)]
export const suppliedPlacementSet = new Set(levels.flatMap(chain => Object.values(chain)))

export function pieceRect(box, placement, legacyCellWidth) {
  const scale = suppliedPlacementSet.has(placement) ? box.w : box.w / legacyCellWidth
  return {
    x: box.x + placement.x * scale,
    y: box.y + placement.y * scale,
    w: placement.w * scale,
    h: placement.h * scale,
  }
}
