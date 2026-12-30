// Allen confirmed 2026-12-30. Published 1x weights (not exact unrounded percentages).
// Source: https://game-kitchen.com/gossip-harbor/items/
// Keep rounded source weights, and normalize at sampling/preview time.
const food = {
  4:[100,0,0,0,0],5:[83,5,0,12,0],6:[81,5,2,12,0],
  7:[79,7,2,12,0],8:[76,10,2,12,0],9:[74,12,2,12,0],
  10:[74,10,5,12,0],11:[74,10,5,10,2],
};
const bev = {
  4:[100,0,0,0,0],5:[88,0,0,12,0],6:[81,5,2,12,0],
  7:[79,7,2,12,0],8:[76,10,2,12,0],9:[74,12,2,12,0],
  10:[74,10,5,12,0],11:[74,10,5,10,2],
};
const toy = {
  // Our level 4 can already produce; retain that existing tier.
  4:[100,0,0,0,0],5:[100,0,0,0,0],6:[92,0,0,8,0],
  7:[85,3,0,13,0],8:[81,2,2,14,0],9:[79,5,2,14,0],
  10:[76,7,2,14,0],11:[76,7,2,12,2],
};
const bed = {
  5:[100,0,0],6:[95,5,0],7:[90,10,0],8:[90,8,2],
  9:[89,8,3],10:[88,9,3],11:[87,9,4],
};
const plant = {
  // International source and Allen confirmed production starts at level 6.
  6:[100,0,0],7:[90,10,0],8:[80,20,0],9:[75,25,0],10:[80,15,5],
};
const boat = {
  // First three columns are reef mothers; fourth is directly produced shell lv1.
  5:[100,0,0,0],6:[90,10,0,0],7:[85,15,0,0],8:[85,10,5,0],
  9:[82,13,5,0],10:[80,15,5,0],11:[67,12,4,17],
};
const net = {5:[95,5]};
const dog = {4:[100,0,0],5:[90,10,0],6:[80,15,5],7:[70,20,10]};

const tables={food,bev,toy,bed,plant,boat,net,dog};
const sideLines={food:'meat',bev:'mint',toy:'wand'};
for(const table of Object.values(tables)){
  for(const row of Object.values(table))Object.freeze(row);
  Object.freeze(table);
}
export const producerDropRates=Object.freeze(tables);

// Return actual product or intermediate producer outputs; no fabricated rows.
export function referenceProducerOutputs(id,level){
  const row=Object.hasOwn(producerDropRates,id)?producerDropRates[id][level]:null;
  if(!row)return null;
  return row.flatMap((weight,index)=>{
    if(!weight)return [];
    if(id==='boat'&&index<3)return [{kind:'producer',producerId:'net',line:'fish',level:index+1,weight}];
    if(id==='boat')return [{kind:'product',line:'fish',level:1,weight}];
    const line=sideLines[id]&&index>=3?sideLines[id]:id==='net'?'fish':id;
    const pieceLevel=sideLines[id]&&index>=3?index-2:index+1;
    return [{kind:'product',line,level:pieceLevel,weight}];
  });
}
