import { referenceProducerOutputs } from './producer-drop-rates.js'
const mainWeights = ['e1', 'e2', 'e3', 'rare']

function product(line, level, weight) {
  return {kind: 'product', line, level, weight}
}

export function producerOutputs(producer, level, economy, multiplier = 1) {
  if (!producer) return []
  const minimum=producer.produceFrom ?? (producer.kind==='consumable' ? 1 :
    producer.kind==='plant' ? economy.plantOutputLevel??6 : economy.producerOutputLevel??4)
  if(level<minimum)return []
  const {id, line, kind, drops, side, sideFrom} = producer
  const confirmed=referenceProducerOutputs(id,level);
  if(confirmed)return confirmed;
  if(level===4&&(id==='food'||id==='bev'))return [product(line,1,1)]
  if (id === 'basket') {
    const chance = economy.basketLowChance ?? .7
    return [product('food', 2, chance), product('food', 3, 1 - chance)].filter(output => output.weight > 0)
  }
  if (id === 'piggy') {
    // Distribution of the product of the two rolls previously used by the piggy bank.
    const cdf = value => value > 0 ? value * (1 - Math.log(value)) : 0
    return [1, 2, 3, 4, 5].map(tier => product('coin', tier, cdf(tier / 5) - cdf((tier - 1) / 5)))
  }
  if (kind === 'plant' || id === 'dog') return [product(line, 1, 1)]
  if (id === 'net') return [product('fish', 1, 92), product('fish', 2, 8)]

  const drop = drops?.find(tier => tier.level === level) ?? drops?.[0]
  if (!drop) {
    const weights = economy.spawnTable?.find(row => row.mult === multiplier)?.weights?.filter(row => row.p > 0)
    return weights?.length ? weights.map(row => product(line, row.level, row.p)) : [product(line, 1, 1)]
  }
  if (kind === 'netSource') {
    return [1, 2, 3].map(tier => ({
      kind: 'producer', producerId: 'net', line: 'fish', level: tier, weight: drop['catch' + tier] ?? 0,
    })).filter(output => output.weight > 0)
  }
  const sideChance = side && level >= (sideFrom ?? Infinity) ? (drop.hard ?? 0) : 0
  const weights = mainWeights.map(key => drop[key] ?? 0)
  weights[0] += (drop.hard ?? 0) - sideChance
  // The level-5 reference lists flour, dough and in-shell peanuts.
  // The next upgrade adds the level-3 bread, so keep its other rolls in that tier.
  if (id === 'food' && level === 5) {
    weights[1] += weights[2] + weights[3]
    weights[2] = weights[3] = 0
  } else if (id === 'food' && level === 6) {
    weights[2] += weights[3]
    weights[3] = 0
  }
  const outputs = weights.map((weight, index) => product(line, index + 1, weight))
  if (sideChance > 0) outputs.push(product(side, 1, sideChance))
  return outputs.filter(output => output.weight > 0)
}

export function rollProducerOutput(outputs, random) {
  let roll = random() * outputs.reduce((total, output) => total + output.weight, 0)
  for (const output of outputs) {
    roll -= output.weight
    if (roll < 0) return output
  }
  return outputs.at(-1)
}

export function producerOutputPreview(producer,level,economy,maxLevel) {
  const now=producerOutputs(producer,level,economy)
  if (level>=maxLevel || (!now.length && producer?.id!=='plant')) return {now,later:[]}
  const next=producerOutputs(producer,level+1,economy)
  const key=output=>[output.kind,output.producerId??output.line,output.level].join(':')
  const same=new Map(now.map(output=>[key(output),output]))
  const total=now.reduce((sum,output)=>sum+output.weight,0)
  const nextTotal=next.reduce((sum,output)=>sum+output.weight,0)
  const later=next.flatMap(output=>{
    const current=same.get(key(output))
    if(!current)return [{...output,badge:'new'}]
    return output.weight/nextTotal>current.weight/total+1e-9 ? [{...output,badge:'upgrade'}] : []
  })
  return {now,later}
}
