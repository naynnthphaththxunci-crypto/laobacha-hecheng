// Allen 2026-12-30: approved base delivery coins, independent of sell/store prices.
// Source: https://game-kitchen.com/gossip-harbor/items/ (international v4.11.0).
// Array index equals product level; null means no verified normal-order value.
export const orderCoinValues = Object.freeze({
  food: Object.freeze([null, null, null, 2, 4, 8, 12, 20, 32, 50, 78, 118, 178, 270, 406, 612]),
  bev: Object.freeze([null, null, null, 2, 4, 8, 14, 24, 36, 56, 88, 132, 202, 304, 458]),
  meat: Object.freeze([null, null, null, 8, 14, 24, 38, 58]),
  mint: Object.freeze([null, null, null, 8, 14, 24, 41, 62]),
  fish: Object.freeze([null, null, 4, 8, 14, 24, 36, 56, 88, 132, 202]),
  plant: Object.freeze([null, null, 4, 8, 14, 24, 36, 54]),
  toy: Object.freeze([null, null, null, 8, 14, 24, 36, 56, 88, 132, 202, 318]),
  bed: Object.freeze([null, null, null, 8, 14, 24, 36, 56, 88, 132, 202, 304, 458]),
  wand: Object.freeze([null, null, null, 12, 22, 34, 54, 86]),
});

export function orderCoinValue(line, level) {
  if (!Number.isInteger(level) || level < 1) return null;
  const value = Object.hasOwn(orderCoinValues, line) ? orderCoinValues[line][level] : null;
  return Number.isInteger(value) && value > 0 ? value : null;
}

// Preserve repeated slots as separate items: each delivered item pays its own value.
export function tryOrderCoins(items) {
  if (!Array.isArray(items) || !items.length) return null;
  let sum = 0;
  for (const item of items) {
    const value = orderCoinValue(item?.line, item?.level);
    if (value === null) return null;
    sum += value;
  }
  return sum;
}

export function orderCoinsForItems(items) {
  const amount = tryOrderCoins(items);
  if (amount === null) throw new RangeError('Missing confirmed order coin value: '+JSON.stringify(items));
  return amount;
}
