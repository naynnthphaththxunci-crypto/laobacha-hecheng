import { drawLevelArt } from './level-rewards.js'
import { boxPlacements, halfPlacement, rewardPlacements } from './crate-art/layout.js'

const images = new Map()
const names = [
  'box-1', 'box-2', 'box-3', 'box-4', 'box-5', 'half',
  'reward-bubble', 'reward-energy', 'reward-gems',
]

export function loadCrateArt() {
  return names.map(name => {
    const existing = images.get(name)
    if (existing) return existing
    const image = new Image()
    const path = name.startsWith('box-') ? `./hainan-ui/cover-${name.slice(4)}.webp`
      : name === 'reward-gems' ? './resource-art/gem-1.webp' : `./crate-art/${name}.webp`
    image.__bootSrc = new URL(path, import.meta.url).href
    images.set(name, image)
    return image
  })
}

export function crateReward(row, col) {
  return rewardPlacements[`${row},${col}`]
}

const relativeBox = (cell, [x, y, w, h]) => ({
  x: cell.x + cell.w * x, y: cell.y + cell.h * y, w: cell.w * w, h: cell.h * h,
})

function paint(ctx, name, box) {
  const image = images.get(name)
  if (!image?.naturalWidth) return false
  ctx.drawImage(image, box.x, box.y, box.w, box.h)
  return true
}

export function crateRewardSprite(kind) {
  return images.get(`reward-${kind}`)
}

function drawRewardBubble(ctx, reward, box) {
  const icon = crateRewardSprite(reward.kind)
  paint(ctx, 'reward-bubble', box)
  if (icon?.naturalWidth) {
    const fit = box.w * .55 / Math.max(icon.naturalWidth, icon.naturalHeight)
    const w = icon.naturalWidth * fit
    const h = icon.naturalHeight * fit
    paint(ctx, `reward-${reward.kind}`, {
      x: box.x + (box.w - w) / 2, y: box.y + box.h * .13, w, h,
    })
  }

  ctx.save()
  ctx.font = `900 ${Math.round(box.h * .25)}px "975 Maru", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineWidth = Math.max(1, box.w * .047)
  ctx.strokeStyle = '#624126'
  ctx.fillStyle = '#fffaf2'
  const label = `×${reward.amount}`
  const x = box.x + box.w / 2
  const y = box.y + box.h * .74
  ctx.strokeText(label, x, y)
  ctx.fillText(label, x, y)
  ctx.restore()
}

function crateArt(cell, row, col) {
  const variant = boxPlacements[`${row},${col}`]?.[0] ?? 5
  const name = `box-${variant}`
  const image = images.get(name)
  const size = Math.min(cell.w, cell.h) * .98
  const ratio = size / Math.max(image?.naturalWidth || 1, image?.naturalHeight || 1)
  const w = (image?.naturalWidth || 1) * ratio
  const h = (image?.naturalHeight || 1) * ratio
  return { name, box: { x: cell.x + (cell.w - w) / 2, y: cell.y + (cell.h - h) / 2, w, h } }
}

export function drawCrateCover(ctx, cell, row, col, half) {
  if (half) {
    paint(ctx, 'half', relativeBox(cell, halfPlacement))
    return
  }
  const art = crateArt(cell, row, col)
  paint(ctx, art.name, art.box)
  const reward = crateReward(row, col)
  if (reward) drawRewardBubble(ctx, reward, relativeBox(cell, reward.rect))
}

const fractures = [
  [[0, 0], [.46, 0], [.36, .39], [0, .32]],
  [[.46, 0], [1, 0], [1, .35], [.59, .49], [.36, .39]],
  [[0, .32], [.36, .39], [.54, .72], [.36, 1], [0, 1]],
  [[.36, .39], [.59, .49], [1, .35], [1, .67], [.54, .72]],
  [[.54, .72], [1, .67], [1, 1], [.36, 1]],
]

export const crateHopMs = 170
const fragmentMs = 360
const rewardRiseMs = 460

export function crateBreakDuration(row, col, half) {
  if (half) return fragmentMs
  return crateHopMs + (crateReward(row, col) ? rewardRiseMs : fragmentMs)
}

function drawReleasedReward(ctx, cell, reward, elapsed) {
  const t = Math.min(1, elapsed / rewardRiseMs)
  const lift = 1 - (1 - t) ** 2
  const scale = 1 + Math.sin(Math.PI * t) * .22
  const bubble = relativeBox(cell, reward.rect)
  const x = bubble.x + bubble.w / 2
  const y = bubble.y + bubble.h / 2 - lift * cell.h * .78

  ctx.save()
  ctx.globalAlpha *= 1 - Math.max(0, (t - .44) / .56)
  drawRewardBubble(ctx, reward, {
    x: x - bubble.w * scale / 2, y: y - bubble.h * scale / 2,
    w: bubble.w * scale, h: bubble.h * scale,
  })
  ctx.restore()

  const burst = Math.max(0, (t - .22) / .78)
  if (!burst) return
  ctx.save()
  ctx.globalAlpha *= (1 - burst) * Math.min(1, burst * 5)
  ctx.fillStyle = reward.kind === 'energy' ? '#fff2a6' : '#eddbff'
  for (let i = 0; i < 7; i++) {
    const angle = i * Math.PI * 2 / 7
    const distance = cell.w * (.3 + .42 * burst)
    const px = x + Math.cos(angle) * distance
    const py = y + Math.sin(angle) * distance
    const size = cell.w * (.05 + (i % 2) * .02)
    ctx.beginPath()
    ctx.moveTo(px, py - size)
    ctx.lineTo(px + size * .62, py)
    ctx.lineTo(px, py + size)
    ctx.lineTo(px - size * .62, py)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

export function drawCrateBreak(ctx, cell, row, col, age, half) {
  if (age < 0 || age >= crateBreakDuration(row, col, half)) return
  const { name, box } = half
    ? { name: 'half', box: relativeBox(cell, halfPlacement) }
    : crateArt(cell, row, col)
  const reward = half ? null : crateReward(row, col)
  if (!half && age < crateHopMs) {
    const t = age / crateHopMs
    const arch = 4 * t * (1 - t)
    const lift = arch * cell.h * .22
    const x = box.x + box.w / 2
    const foot = box.y + box.h
    ctx.save()
    ctx.translate(x, foot - lift)
    ctx.scale(1 - .15 * arch, 1 + .20 * arch)
    ctx.translate(-x, -foot)
    drawCrateCover(ctx, cell, row, col, false)
    ctx.restore()
    return
  }
  const elapsed = half ? age : age - crateHopMs
  const progress = elapsed / fragmentMs
  if (progress < 1) fractures.forEach((points, index) => {
    const [anchorX, anchorY] = points.reduce(([x, y], [px, py]) =>
      [x + px / points.length, y + py / points.length], [0, 0])
    const travel = 1 - (1 - progress) ** 2
    const x = box.x + anchorX * box.w, y = box.y + anchorY * box.h
    ctx.save()
    ctx.globalAlpha *= 1 - progress ** 1.5
    ctx.translate(x + (anchorX - .5) * travel * cell.w, y - (.22 + .05 * index) * travel * cell.h + progress ** 2 * cell.h * .47)
    ctx.rotate((index % 2 ? 1 : -1) * progress * .65)
    ctx.translate(-x, -y)
    ctx.beginPath()
    points.forEach(([px, py], point) => {
      const method = point === 0 ? 'moveTo' : 'lineTo'
      ctx[method](box.x + px * box.w, box.y + py * box.h)
    })
    ctx.closePath()
    ctx.clip()
    paint(ctx, name, box)
    ctx.restore()
  })
  if (reward) drawReleasedReward(ctx, cell, reward, elapsed)
}

export function crateRewardButton(frame) {
  const w = Math.min(164, frame.w * .45)
  const h = w * 221 / 422
  const centerY = frame.h * .64 + 21
  return { x: (frame.w - w) / 2, y: centerY - h / 2, w, h }
}

export function drawCrateReward(ctx, frame, reward, elapsed) {
  const bounce = Math.max(0, Math.min(1, elapsed / 270))
  const scale = 1 - (1 - bounce) ** 2 * Math.cos(bounce * Math.PI * 2.7)
  const size = Math.min(105, frame.w * .25)
  const midX = frame.w / 2
  const centerY = frame.h * .48
  const button = crateRewardButton(frame)
  ctx.save()
  const shade = Math.max(0, Math.min(1, elapsed / 240))
  ctx.fillStyle = `rgba(0,0,0,${.8 * shade * shade * (3 - 2 * shade)})`
  ctx.fillRect(0, 0, frame.w, frame.h)
  ctx.globalAlpha *= Math.min(1, Math.max(0, elapsed / 130))
  ctx.translate(midX, centerY)
  ctx.scale(Math.max(.35, scale), Math.max(.35, scale))
  ctx.translate(-midX, -centerY)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#fff0cc'
  ctx.font = '800 27px "975 Maru", sans-serif'
  ctx.fillText('恭喜获得', midX, frame.h * .36)
  const glow = ctx.createRadialGradient(midX, centerY, 0, midX, centerY, size)
  glow.addColorStop(0, '#ffd5716b')
  glow.addColorStop(1, '#ffd57100')
  ctx.fillStyle = glow
  ctx.fillRect(midX-size, centerY-size, size*2, size*2)
  const icon = crateRewardSprite(reward.kind)
  if (icon?.naturalWidth) {
    const factor = size / Math.max(icon.naturalWidth, icon.naturalHeight)
    const w = icon.naturalWidth * factor, h = icon.naturalHeight * factor
    paint(ctx, `reward-${reward.kind}`, { x: midX - w / 2, y: centerY - h / 2, w, h })
  }
  ctx.fillStyle = '#fff0cc'
  ctx.font = '800 21px "975 Maru", sans-serif'
  ctx.fillText(`${reward.kind === 'energy' ? '体力' : '钻石'} ×${reward.amount}`, midX, frame.h * .57)
  drawLevelArt(ctx, 'gift-claim', button)
  ctx.restore()
}
