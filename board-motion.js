const unit = value => Math.min(1, Math.max(0, value))
const ease = value => value * value * (3 - 2 * value)
const mix = (from, to, progress) => from + (to - from) * progress

const dragDampingMs = 52;

function settleDragAxis(position, velocity, target, elapsed, decay) {
  const offset = position - target;
  const rate = velocity + offset / dragDampingMs;
  const remaining = (offset + rate * elapsed) * decay;
  if (Math.abs(remaining) < .12 || remaining * offset <= 0) return [target, 0];
  return [target + remaining, (velocity - rate * elapsed / dragDampingMs) * decay];
}

export function followBoardDrag(drag, now, cellWidth) {
  const elapsed = Math.max(0, now - drag.updatedAt);
  drag.updatedAt = now;

  const dx = drag.x - drag.targetX;
  const dy = drag.y - drag.targetY;
  const gap = Math.hypot(dx, dy);
  const maxGap = cellWidth * .45;
  if (gap > maxGap) {
    const ratio = maxGap / gap;
    drag.x = drag.targetX + dx * ratio;
    drag.y = drag.targetY + dy * ratio;
  }

  const decay = Math.exp(-elapsed / dragDampingMs);
  [drag.x, drag.vx] = settleDragAxis(drag.x, drag.vx, drag.targetX, elapsed, decay);
  [drag.y, drag.vy] = settleDragAxis(drag.y, drag.vy, drag.targetY, elapsed, decay);
}

export function attractionOffsets(age, from, to, cellWidth) {
  const time = Math.max(0, age) % 1800;
  const approach = ease(unit(time / 340));
  const retreat = ease(unit((time - 370) / 420));
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);
  const pull = distance ? Math.min(cellWidth * .22 / distance, .22) * (approach - retreat) : 0;
  const x = dx * pull;
  const y = dy * pull;
  return [{ x, y }, { x: -x, y: -y }];
}

export { pieceTapDuration, pieceTapScale } from './piece-tap-curve.js'

export const spawnLandingPoint = 0.68

export function spawnDuration(configuredDuration) {
  return Math.max(480, Math.min(660, configuredDuration * 1.5))
}

export function spawnPose(from, to, cellWidth, elapsed, duration) {
  const t = unit(elapsed / duration)
  if (t < spawnLandingPoint) {
    const flight = t / spawnLandingPoint
    const travel = ease(flight)
    const lift = Math.sin(Math.PI * flight) * cellWidth * 0.57
    return {
      x: mix(from.x, to.x, travel),
      y: mix(from.y, to.y, travel) - lift,
      scale: mix(0.20, 1, 1 - (1 - flight) ** 2),
    }
  }

  const settle = (t - spawnLandingPoint) / (1 - spawnLandingPoint)
  let scale
  if (settle < 0.32) scale = mix(1, 1.20, ease(settle / 0.32))
  else if (settle < 0.70) scale = mix(1.20, 0.94, ease((settle - 0.32) / 0.38))
  else scale = mix(0.94, 1, ease((settle - 0.70) / 0.30))
  return { ...to, scale }
}

export function drawAtScale(ctx, box, scale, paint) {
  if (scale === 1) return paint()
  const x = box.x + box.w / 2
  const y = box.y + box.h * 0.58
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.translate(-x, -y)
  try {
    return paint()
  } finally {
    ctx.restore()
  }
}

const pieceParticles = [
  [.31, .51, .90], [.53, .68, .72], [.69, .54, 1],
  [.40, .64, .68], [.62, .45, .82], [.47, .46, .72],
  [.61, .71, .90], [.36, .73, .78],
]
let pieceParticleLayer

export function drawPieceParticles(ctx, box, now, drawPiece) {
  const scale = Math.max(1, Math.hypot(ctx.getTransform().a, ctx.getTransform().b))
  const padding = box.w * .18
  const left = box.x - padding
  const top = box.y - padding
  const width = Math.ceil((box.w + padding * 2) * scale)
  const height = Math.ceil((box.h + padding * 2) * scale)
  pieceParticleLayer ??= new OffscreenCanvas(width, height)
  if (pieceParticleLayer.width < width) pieceParticleLayer.width = width
  if (pieceParticleLayer.height < height) pieceParticleLayer.height = height

  const layer = pieceParticleLayer.getContext('2d')
  layer.resetTransform()
  layer.clearRect(0, 0, pieceParticleLayer.width, pieceParticleLayer.height)
  layer.save()
  layer.scale(scale, scale)
  layer.translate(-left, -top)
  drawPiece(layer)
  layer.globalCompositeOperation = 'source-atop'

  const time = now + box.x * 13 + box.y * 7
  for (const [index, [originX, originY, size]] of pieceParticles.entries()) {
    const age = ((time + index * 283) % 1900) / 1900
    const opacity = Math.sin(Math.PI * age) ** 2
    const x = box.x + box.w * (originX + .025 * Math.sin(age * Math.PI * 2))
    const y = box.y + box.h * (originY - .26 * age)
    const radius = box.w * .033 * size * (.6 + opacity * .4)

    layer.globalAlpha = opacity * .4
    layer.fillStyle = '#fcb34e'
    layer.beginPath()
    layer.arc(x, y, radius * 1.65, 0, Math.PI * 2)
    layer.fill()
    layer.globalAlpha = opacity * .95
    layer.fillStyle = '#fff8da'
    layer.beginPath()
    layer.arc(x, y, radius, 0, Math.PI * 2)
    layer.fill()
  }
  layer.restore()
  ctx.drawImage(pieceParticleLayer, 0, 0, width, height, left, top, width / scale, height / scale)
}

function paintStar(ctx, x, y, radius, opacity, outline = true) {
  ctx.globalAlpha = opacity
  ctx.lineWidth = Math.max(0.8, radius * 0.22)
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#da8b25'
  ctx.fillStyle = outline ? '#fff8de' : '#fff'
  ctx.beginPath()
  ctx.moveTo(x, y - radius)
  ctx.quadraticCurveTo(x + radius * 0.18, y - radius * 0.18, x + radius * 0.85, y)
  ctx.quadraticCurveTo(x + radius * 0.18, y + radius * 0.18, x, y + radius)
  ctx.quadraticCurveTo(x - radius * 0.18, y + radius * 0.18, x - radius * 0.85, y)
  ctx.quadraticCurveTo(x - radius * 0.18, y - radius * 0.18, x, y - radius)
  ctx.closePath()
  if (outline) ctx.stroke()
  ctx.fill()
}

const producerStars = [
  [0.22, 0.35, 0, 0.17],
  [0.68, 0.28, 560, 0.15],
  [0.56, 0.77, 1120, 0.16],
]

export function drawProducerSparkles(ctx, box, now, phaseOffset) {
  const time = now * 1.2 + phaseOffset
  ctx.save()
  ctx.shadowColor = 'rgba(246, 255, 255, 0.8)'
  ctx.shadowBlur = box.w * 0.085
  for (const [x, y, delay, size] of producerStars) {
    const t = (((time - delay) % 1680 + 1680) % 1680) / 1030
    if (t <= 0 || t >= 1) continue
    const glow = Math.sin(Math.PI * t)
    const cx = box.x + box.w * (x + t * 0.09)
    const cy = box.y + box.h * (y - t * 0.11)
    paintStar(ctx, cx, cy, box.w * size * (0.68 + glow * 0.32), glow, false)
    ctx.globalAlpha = glow * 0.64
    ctx.beginPath()
    ctx.arc(cx + box.w * 0.14, cy - box.h * 0.09, box.w * 0.025, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export function producerEnergyBadgeRect(cell, aspectRatio) {
  const w = cell.w * 0.27
  const h = w / aspectRatio
  return { x: cell.x + cell.w * 0.79, y: cell.y + cell.h * 1.08 - h, w, h }
}

let boltFrame
let boltFrameTime

export function drawProducerEnergyBadge(ctx, cell, icon, now) {
  if (!icon?.naturalWidth || !icon.naturalHeight) return
  const box = producerEnergyBadgeRect(cell, icon.naturalWidth / icon.naturalHeight)
  if (!boltFrame) {
    boltFrame = document.createElement('canvas')
    boltFrame.height = 128
    boltFrame.width = Math.round(128 * icon.naturalWidth / icon.naturalHeight)
  }
  const phase = (now % 2200) / 2200
  const glow = ((1 - Math.cos(2 * Math.PI * phase)) / 2) ** 1.6
  if (boltFrameTime !== now) {
    const {width, height} = boltFrame
    const layer = boltFrame.getContext('2d')
    layer.clearRect(0, 0, width, height)
    layer.drawImage(icon, 0, 0, width, height)
    layer.save()
    layer.globalCompositeOperation = 'source-atop'
    layer.globalAlpha = .62 * glow
    layer.fillStyle = '#fff8b4'
    layer.fillRect(0, 0, width, height)
    layer.restore()
    boltFrameTime = now
  }
  ctx.save()
  ctx.shadowColor = `rgba(255,218,74,${.76 * glow})`
  ctx.shadowBlur = box.w * (.18 + .44 * glow) * ctx.getTransform().a
  ctx.drawImage(boltFrame, box.x, box.y, box.w, box.h)
  ctx.restore()
}

const landingSparks = [
  [-0.84, -0.34], [-0.48, -0.78], [0.22, -0.87],
  [0.79, -0.41], [0.85, 0.37], [-0.77, 0.43],
]

export function drawSpawnLanding(ctx, box, age, duration) {
  const t = age / duration
  if (t < 0 || t >= 1) return
  const x = box.x + box.w / 2
  const y = box.y + box.h * 0.55
  const spread = box.w * (0.31 + 0.27 * (1 - (1 - t) ** 2))
  const opacity = (1 - t) ** 2
  ctx.save()
  ctx.globalAlpha = opacity * 0.76
  const glow = ctx.createRadialGradient(x, y, 0, x, y, spread)
  glow.addColorStop(0, '#fffef3')
  glow.addColorStop(0.55, '#fff5ccab')
  glow.addColorStop(1, '#fff5cc00')
  ctx.fillStyle = glow
  ctx.fillRect(x - spread, y - spread, spread * 2, spread * 2)
  for (const [dx, dy] of landingSparks) {
    paintStar(ctx, x + dx * spread, y + dy * spread, box.w * (0.07 - 0.04 * t), opacity, false)
  }
  ctx.restore()
}

const mergeStars = [
  [-0.77, -0.40, 0.18], [-0.41, -0.79, 0.14], [0.33, -0.72, 0.18],
  [0.78, -0.30, 0.15], [0.65, 0.39, 0.17], [-0.62, 0.41, 0.13],
]

export function drawMergeSparkles(ctx, box, age, duration) {
  const t = unit(age / duration)
  if (t === 0 || t === 1) return
  const spread = 0.28 + 0.72 * (1 - (1 - t) ** 2)
  const opacity = Math.min(1, t * 10) * (1 - t ** 2)
  const x = box.x + box.w / 2
  const y = box.y + box.h * 0.45
  ctx.save()
  for (const [dx, dy, size] of mergeStars) {
    paintStar(ctx, x + dx * box.w * spread, y + dy * box.h * spread,
      box.w * size * (0.75 + 0.25 * Math.sin(Math.PI * t)), opacity)
  }
  ctx.restore()
}

export const mergePreviewFadeMs = 150

export function mergePreviewOpacity(preview, now) {
  const target = preview.closing ? 0 : 1
  const duration = preview.closing ? mergePreviewFadeMs : 165
  return mix(preview.from, target, ease(unit((now - preview.changed) / duration)))
}

function traceMergeRibbon(ctx, radius, sweep, spread, width) {
  const samples = 24
  ctx.beginPath()
  for (const edge of [1, -1]) {
    for (let sample = 0; sample <= samples; sample++) {
      const t = edge === 1 ? sample / samples : 1 - sample / samples
      const angle = -sweep * (1 - t)
      const taper = Math.sin(Math.PI * t) ** .72 * mix(.24, 1, t)
      const distance = radius * (1 + spread * (1 - t) ** 2 + edge * width * taper)
      const x = Math.cos(angle) * distance
      const y = Math.sin(angle) * distance
      if (edge === 1 && sample === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
  }
  ctx.closePath()
}

export function drawMergePreview(ctx, cell, age, opacity) {
  if (opacity <= 0) return
  const radius = Math.min(cell.w, cell.h) * .71
  const turn = age / 160
  const swell = Math.sin(age / 315) ** 2
  const {a, b} = ctx.getTransform()
  const pixelScale = Math.hypot(a, b)
  ctx.save()
  ctx.translate(cell.x + cell.w / 2, cell.y + cell.h * .51)
  ctx.scale(mix(.81, 1, opacity), mix(.72, .94, opacity))
  ctx.globalAlpha *= opacity

  const halo = ctx.createRadialGradient(0, 0, radius * .52, 0, 0, radius * 1.65)
  halo.addColorStop(0, '#fff0c400')
  halo.addColorStop(.40, '#fff1d378')
  halo.addColorStop(.63, '#ffe1a054')
  halo.addColorStop(1, '#ffd98b00')
  ctx.fillStyle = halo
  ctx.globalCompositeOperation = 'screen'
  ctx.fillRect(-radius * 1.65, -radius * 1.65, radius * 3.3, radius * 3.3)
  ctx.globalCompositeOperation = 'source-over'

  const ribbons = [
    [0, 1.02, 1.00],
    [2.28, .95, .84],
    [4.48, 1.04, .74],
  ]
  for (const [angle, track, power] of ribbons) {
    ctx.save()
    ctx.rotate(turn + angle)
    const distance = radius * track
    const sweep = mix(1.24, 2.11, swell) * mix(.8, 1, power)
    traceMergeRibbon(ctx, distance, sweep, mix(.60, .07, swell), mix(.36, .23, swell) * power)

    // Fade out toward the end of the trail and concentrate the light at the leading edge.
    const light = ctx.createLinearGradient(-distance * .45, -distance * 1.35, distance, -distance * .17)
    light.addColorStop(0, '#fff1ce00')
    light.addColorStop(.32, '#ffe9b648')
    light.addColorStop(.58, '#fff4d8d9')
    light.addColorStop(.80, '#fffbefff')
    light.addColorStop(1, '#fffffaff')
    ctx.shadowColor = '#fff1ca'
    ctx.shadowBlur = distance * .32 * pixelScale
    ctx.fillStyle = light
    ctx.fill()
    ctx.shadowBlur = 0

    const bead = distance * mix(.14, .23, swell) * power
    const flare = ctx.createRadialGradient(distance, 0, 0, distance, 0, bead * 2)
    flare.addColorStop(0, '#fffdf5f2')
    flare.addColorStop(.32, '#fff4dca4')
    flare.addColorStop(1, '#fff1ca00')
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = flare
    ctx.fillRect(distance - bead * 2, -bead * 2, bead * 4, bead * 4)
    ctx.restore()
  }

  const baseAlpha = ctx.globalAlpha
  for (let i = 0; i < 4; i++) {
    const phase = (age / 930 + i / 4) % 1
    const angle = -turn * .48 + i * 1.61
    const distance = radius * mix(.90, 1.52, phase)
    const dot = radius * mix(.04, .081, 1 - phase)
    ctx.globalAlpha = baseAlpha * Math.sin(Math.PI * phase)
    ctx.fillStyle = '#fff9e9'
    ctx.beginPath()
    ctx.arc(Math.cos(angle) * distance, Math.sin(angle) * distance, dot, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}
