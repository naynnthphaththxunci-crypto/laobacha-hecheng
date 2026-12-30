// International v4.11.0 minimum player levels for normal-order item eligibility.
// Allen confirmed use on 2026-12-30. Recorded early orders are separate, retained unchanged.
// These are eligibility gates, not a difficulty curve or a guarantee of appearance.
export const orderUnlockLevels = Object.freeze({
  food: Object.freeze([null,null,null,1,1,1,1,1,1,1,1,1,1,1,1,1]),
  bev: Object.freeze([null,null,null,3,3,3,3,3,3,3,3,3,3,3,3]),
  meat: Object.freeze([null,null,null,2,2,5,10,16]),
  mint: Object.freeze([null,null,null,4,4,6,10,16]),
  fish: Object.freeze([null,null,6,6,6,7,10,15,15,15,15]),
  plant: Object.freeze([null,null,9,9,9,15,31,41]),
  toy: Object.freeze([null,null,null,9,9,9,9,9,9,9,9,9]),
  bed: Object.freeze([null,null,null,10,10,10,10,10,10,10,10,10,10]),
  wand: Object.freeze([null,null,null,9,15,21,31,41]),
});
export function normalOrderMinimumLevel(line,level){
  const value=Object.hasOwn(orderUnlockLevels,line)&&Number.isInteger(level)?orderUnlockLevels[line][level]:null;
  return Number.isInteger(value)&&value>0?value:null;
}
export function normalOrderLevelAllowed(line,level,playerLevel){
  const min=normalOrderMinimumLevel(line,level);
  return min!==null&&Number.isInteger(playerLevel)&&playerLevel>=min;
}
