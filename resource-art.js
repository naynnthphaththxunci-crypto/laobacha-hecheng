const placements = {
  'coin-1': [0.241611, 0.302013, 0.610738, 0.47651],
  'coin-2': [0.174497, 0.308725, 0.758389, 0.496644],
  'coin-3': [0.154362, 0.288591, 0.738255, 0.557047],
  'coin-4': [0.09396, 0.261745, 0.85906, 0.610738],
  'coin-5': [0.060403, 0.154362, 0.90604, 0.791946],
  'energy-1': [0.241611, 0.208054, 0.570470, 0.657718],
  'energy-2': [0.201342, 0.167785, 0.691275, 0.738255],
  'energy-3': [0.100671, 0.127517, 0.825503, 0.791946],
  'energy-4': [0.114094, 0.107383, 0.838926, 0.838926],
  'energy-5': [0.046980, 0.067114, 0.959732, 0.906040],
  'gem-1': [0.248322, 0.335570, 0.597315, 0.483221],
  'gem-2': [0.154362, 0.281879, 0.785235, 0.550336],
  'gem-3': [0.114094, 0.255034, 0.852349, 0.617450],
  'gem-4': [0.067114, 0.154362, 0.966443, 0.765101],
  'energy-chest': [0.120805, 0.161074, 0.879195, 0.765101],
  'red-chest': [0.167785, 0.214765, 0.718121, 0.66443],
  'red-chest-2': [0.09396, 0.09396, 0.872483, 0.892617],
  'green-chest': [0.167785, 0.214765, 0.704698, 0.677852],
  'green-chest-2': [0.09396, 0.053691, 0.872483, 0.90604],
  'gem-chest': [0.073826, 0.080537, 0.865772, 0.899329],
  'meat-chest': [18/149, 6/149, 133/149, 142/149],
  'coconut-chest': [14/149, 10/149, 136/149, 139/149],
  'picnic-chest': [8/149, 10/149, 153/149, 134/149],
  'pearl-chest': [14/149, 14/149, 139/149, 130/149],
  'piggy': [0.09396, 0.194631, 0.845638, 0.765101],
  'welcome': [0.120805, 0.120805, 0.805369, 0.778523],
  'surprise-chest-2': [0.12, 0.13, 0.80, 0.71],
  'surprise-chest-3': [0.08, 0.08, 0.86, 0.76],
  'surprise-chest-1': [0.127517, 0.248322, 0.845638, 0.644295],
  'selection': [-0.0671, -0.0604, 1.1208, 1.1141],
  'crown': [-10 / 149, 115 / 149, 53 / 149, 43 / 149],
  // 000.psd: (112,1238) within cell (19,1229), 50×50 pixels.
  'chest-alert': [93 / 149, 9 / 149, 50 / 149, 50 / 149],
}

const images = new Map()
if (typeof Image === 'function') {
  for (const key of Object.keys(placements)) {
    const image = new Image()
    image.__bootSrc = new URL(`./resource-art/${key}.${key==='chest-alert'?'png':'webp'}`, import.meta.url).href + '?v=pieces-90'
    images.set(key, image)
  }
}

export function resourceArtImages() {
  return [...images.values()]
}

export function resourceImage(key) {
  const image = images.get(key)
  return image?.naturalWidth ? image : null
}

export function paintResource(ctx, key, cell) {
  const image = resourceImage(key)
  if (!image) return false
  const [x, y, w, h] = placements[key]
  ctx.drawImage(image, cell.x + cell.w * x, cell.y + cell.h * y, cell.w * w, cell.h * h)
  return true
}

export function isTieredChest(box) {
  return box === 'red' || box === 'green'
}

export function resourceKey(piece) {
  if (piece.kind === 'potion') return `energy-${piece.tier}`
  if (piece.kind === 'gem') return `gem-${piece.tier}`
  if (piece.kind === 'producer' && piece.producerId === 'piggy') return 'piggy'
  if (piece.kind === 'chest') {
    if (piece.box === 'energy') return 'energy-chest'
    if (piece.box === 'welcome') return 'welcome'
    if (piece.box === 'surprise') return `surprise-chest-${piece.tier ?? 1}`
    if (isTieredChest(piece.box)) return `${piece.box}-chest${piece.tier === 2 ? '-2' : ''}`
    if (['gem','meat','coconut','picnic','pearl'].includes(piece.box)) return `${piece.box}-chest`
  }
  if (piece.kind === 'product') {
    if (piece.line === 'coin') return `coin-${piece.level}`
    if (piece.line === 'gemline') return `gem-${piece.level}`
  }
  return null
}
