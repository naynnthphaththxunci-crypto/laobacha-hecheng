import { designBox, hainanTaskPressMs, storyButtonPressScale } from './hainan-onboarding.js'
const art = new Map()
const popupParts = ['01','02','03','04','05','06','07','11','12','13','14','15','16','card','claim']
export function loadLevelPopupArt() {
  return loadArt(popupParts.map(part => 'upgrade-' + part))
}
export function loadLevelArt() {
  return loadArt(['energy-chest', 'welcome', 'tray', 'count', 'arrow', 'gift-background', 'gift-rays', 'gift-boxes', 'gift-title', 'gift-prompt', 'gift-diamonds', 'upgrade-claim',
    'gift-energy','gift-gem','gift-energy-label','gift-gem-label','gift-claim'])
}
function loadArt(names) {
  return names.map(name => {
    if (art.has(name)) return art.get(name)
    const image = new Image()
    image.__bootSrc = new URL(`./level-ui/${name}.webp`, import.meta.url).href
    art.set(name, image)
    return image
  })
}

// Reward icons use the whole source image and fit inside their slot with the original aspect ratio.
export function drawRewardSprite(ctx, image, box) {
  if (!image?.naturalWidth || !image.naturalHeight || box.w <= 0 || box.h <= 0) return false
  const scale = Math.min(box.w / image.naturalWidth, box.h / image.naturalHeight)
  const w = image.naturalWidth * scale, h = image.naturalHeight * scale
  ctx.drawImage(image, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h)
  return true
}

export function drawLevelArt(ctx, name, box, stretch = false) {
  const image = art.get(name)
  if (!stretch) return drawRewardSprite(ctx, image, box)
  if (!image?.naturalWidth) return false
  ctx.drawImage(image, box.x, box.y, box.w, box.h)
  return true
}

const clamp = value => Math.max(0, Math.min(1, value))

function paintRewardShade(ctx, frame, progress = 1) {
  ctx.fillStyle = 'rgba(12,10,8,' + .68 * progress + ')'
  ctx.fillRect(0,0,frame.w,frame.h)
}
function text(ctx, label, x, y, size, outline = '#136493', width = 10000) {
  ctx.save()
  ctx.font = `800 ${size}px "975 Maru", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineWidth = Math.max(2, size * .15)
  ctx.strokeStyle = outline
  ctx.fillStyle = '#fff8eb'
  ctx.strokeText(label, x, y, width)
  ctx.fillText(label, x, y, width)
  ctx.restore()
}

function centered(ctx, box, scale, angle, paint) {
  const x = box.x + box.w / 2, y = box.y + box.h / 2
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(scale, scale)
  ctx.translate(-x, -y)
  paint()
  ctx.restore()
}

const levelFrameMs = 1000 / 24
const bannerParts = [
  ['15', [104,899,179,322], [201.75,892.38], [[15,100],[23,100],[25,105],[27,100]], 10, [[0,100],[5,216],[9,53]], [[0,0,0],[5,0,0],[9,137,0]], [[15,0,-294],[19,0,0]]],
  ['16', [797,899,179,322], [900.587,873.234], [[15,100],[23,100],[25,105],[27,100]], 10, [[0,100],[5,216],[9,53]], [[0,0,0],[5,0,0],[9,-156,0]], [[15,0,-287],[19,0,0]]],
  ['12', [98,418,492,352], [579.94,752.167], [[13,25],[17,150],[19,84],[21,100],[25,118],[27,100],[29,108],[31,100]], 10, [[0,100],[4,222],[9,51]], [[0,0,0],[4,0,0],[9,-22,73]]],
  ['11', [554,303,526,479], [576.868,767.529], [[15,23],[18,159],[20,83],[22,100],[25,117],[27,100],[29,107],[31,100]], 10, [[0,100],[4,176],[9,42]], [[0,0,0],[4,0,0],[9,48,67]]],
  ['13', [160,408,309,268], [540,712.227], [[12,31],[15,171],[19,100],[22,73],[25,115],[27,92],[30,100]], 11, [[0,100],[5,226],[10,31]], [[0,0,0],[5,313,105],[10,6,144]]],
  ['14', [612,408,309,268], [622.394,657.722], [[12,11],[15,155.4],[19,100],[22,86],[25,127],[27,73],[30,100]], 9, [[0,100],[3,181],[8,67]], [[0,0,0],[3,0,0],[8,0,89]]],
  ['01', [47,628,991,467], [540,860.185], [[0,0],[5,141],[9,96],[12,100],[20,100],[22,83],[25,110],[28,100]], 10, [[0,100],[4,166],[9,40]]],
  ['title', [14,542,1065,334], [540,698.865], [[0,100],[24,100],[25,95],[28,92.875],[30,95.725],[33,100]], 10, [[0,100],[4,154],[9,62]], [[0,0,0],[4,0,-64],[9,0,112]], [[24,0,0],[27,-10,-14],[33,0,0]]],
  ['07', [168,818,748,169], [540,894.338], [[16,100],[20,163],[25,85],[27,100]], 10, [[0,100],[5,217],[9,55]], [[0,0,0],[5,0,83],[9,0,38]]],
]
const titleParts = [
  ['02',[317,542,520,265]], ['03',[14,594,259,282]], ['04',[245,587,229,222]],
  ['05',[634,587,204,228]], ['06',[827,586,252,272]],
]

function frameValue(keys, time, axis = 1) {
  if (time <= keys[0][0]) return keys[0][axis]
  for (let index = 1; index < keys.length; index++) {
    const before = keys[index - 1], after = keys[index]
    if (time <= after[0]) return before[axis] + (after[axis] - before[axis]) * (time - before[0]) / (after[0] - before[0])
  }
  return keys.at(-1)[axis]
}

export const levelReadyMs = 33 * levelFrameMs
export const levelExitMs = count => (24 + 2 * Math.max(0, count - 1)) * levelFrameMs

export function levelClaimButton(frame, idleElapsed = 0) {
  const box = designBox(frame, 317, 1663, 446, 235)
  const growth = .055 * (.5 - .5 * Math.cos(idleElapsed / 1800 * Math.PI * 2))
  return {x:box.x-box.w*growth/2,y:box.y-box.h*growth/2,w:box.w*(1+growth),h:box.h*(1+growth)}
}

function upgradeRewardCard(frame, index, count) {
  const columns = Math.min(count, 4)
  const size = columns > 3 ? 200 : 250
  const pitch = columns > 3 ? 232 : 290
  const row = Math.floor(index / columns)
  const rowCount = Math.min(columns, count - row * columns)
  const x = 540 + (index % columns - (rowCount - 1) / 2) * pitch - size / 2
  const y = (count > 4 ? 1240 : 1295) + row * (size + 14)
  return designBox(frame, x, y, size, size)
}

function upgradeImage(ctx, name, box) {
  const image = art.get('upgrade-' + name)
  if (image?.naturalWidth && box.w > 0) ctx.drawImage(image, box.x, box.y, box.w, box.h)
}

function glint(ctx, x, y, size, alpha, color = '#fff1be') {
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(x, y)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, -size)
  ctx.quadraticCurveTo(size * .19, -size * .17, size * .72, 0)
  ctx.quadraticCurveTo(size * .19, size * .17, 0, size)
  ctx.quadraticCurveTo(-size * .19, size * .17, -size * .72, 0)
  ctx.quadraticCurveTo(-size * .19, -size * .17, 0, -size)
  ctx.fill()
  ctx.restore()
}

function rewardGlow(ctx, box, age, index) {
  const phase = age / 3100 + index / 4
  const x = box.x + box.w / 2, y = box.y + box.h / 2
  const radius = box.w * (.81 + .07 * Math.sin(phase * Math.PI * 2))
  const glow = ctx.createRadialGradient(x, y, box.w * .31, x, y, radius)
  glow.addColorStop(0, 'rgba(255,199,78,.36)')
  glow.addColorStop(1, 'rgba(255,199,78,0)')
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.fillStyle = glow
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  for (let n = 0; n < 4; n++) {
    const life = (phase + n * .29) % 1
    const ox = [-.59,.54,-.50,.51][n]
    const oy = [-.42,-.48,.4,.42][n] - life * .12
    glint(ctx, x + box.w * ox, y + box.w * oy, box.w * (.027 + .018 * Math.sin(Math.PI * life)),
      .86 * Math.sin(Math.PI * life) ** 2)
  }
  ctx.restore()
}

const titleIdleKeys = [[0,1,0],[70,.98,1],[185,1.085,-13],[300,.99,1],[395,1.018,-3],[480,1,0]]

function paintIdleHorn(ctx,frame,name,rect,elapsed,strength) {
  const box = designBox(frame,...rect)
  const left = name === '13'
  const phase = (elapsed + (left ? 0 : 90)) % 2450
  const first = Math.sin(Math.PI * clamp(phase / 220)) ** 2
  const second = Math.sin(Math.PI * clamp((phase - 250) / 320)) ** 2
  const pulse = strength * (.075 * first + .052 * second)
  // Pin the narrow end while the bell expands outward.
  const x = box.x + box.w * (left ? .83 : .16)
  const y = box.y + box.h * .84
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(1+pulse,1+pulse*.64)
  ctx.translate(-x,-y)
  upgradeImage(ctx,name,box)
  ctx.restore()
}

function paintIdleRibbon(ctx,frame,name,rect,elapsed,strength) {
  const box = designBox(frame,...rect)
  const phase = elapsed / 3150 * Math.PI * 2 + (name === '15' ? 0 : 1.7)
  const sway = Math.sin(phase) * strength
  // The top sits behind the blue sign, with the motion increasing toward the tip.
  ctx.save()
  ctx.translate(box.x+box.w/2,box.y+box.h*.09)
  ctx.transform(1,.012*sway,.064*sway,1+.018*Math.cos(phase)*strength,0,0)
  ctx.translate(-box.x-box.w/2,-box.y-box.h*.09)
  upgradeImage(ctx,name,box)
  ctx.restore()
}

function paintIdleLeaves(ctx,frame,name,rect,pivot,elapsed,strength) {
  const right = name === '11'
  const phase = elapsed / (right ? 4300 : 3900) * Math.PI * 2 + (right ? 1.5 : 0)
  const root = designBox(frame,...pivot,0,0)
  ctx.save()
  ctx.translate(root.x,root.y)
  ctx.rotate(Math.sin(phase) * (right ? .023 : .028) * strength)
  ctx.translate(-root.x,-root.y)
  upgradeImage(ctx,name,designBox(frame,...rect))
  ctx.restore()
}

const celebrationColors = ['#ffe391','#ff9eb7','#99e8ff','#bcf5ad','#d6b9ff']
const fireworkLaunchMs = 230
const celebrationPeriod = 4700
const entryFireworks = [[30,208,410,279,0],[155,868,355,270,2],[385,550,242,215,4],[720,898,654,225,1]]
const idleFireworks = [[160,183,465,242,4],[1120,895,385,255,0],[2250,529,247,210,2],[3340,870,660,229,1]]
const entryStreamers = [[60,180,320,1,17],[165,895,295,-1,17],[590,510,211,1,9]]
const idleStreamers = [[375,170,344,1,11],[1430,897,310,-1,12],[2530,538,246,1,9],[3630,897,568,-1,9]]

export function levelBurstCue(age) {
  const cycle = Math.floor((age - levelReadyMs) / celebrationPeriod)
  const cycleStart = levelReadyMs + cycle * celebrationPeriod
  let cue = null
  for (const [start] of entryFireworks) {
    const at = start + fireworkLaunchMs
    if (at <= age) cue = {at,volume:1}
  }
  if (cycle >= 0) {
    for (const [start] of idleFireworks) {
      const at = cycleStart + start + fireworkLaunchMs
      if (at <= age) cue = {at,volume:.67}
    }
  }
  return cue
}

export const levelFlyStartMs = 11 * levelFrameMs
export const levelLandingMs = index => (16 + index * 2) * levelFrameMs

function drawUpgradeFirework(ctx, elapsed, x, y, radius, palette, strength) {
  const burstMs = 1160
  if (elapsed < 0 || elapsed >= fireworkLaunchMs + burstMs) return
  const color = celebrationColors[palette]
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.strokeStyle = color
  if (elapsed < fireworkLaunchMs) {
    const time = elapsed / fireworkLaunchMs
    const headY = y + 258 * (1 - time) ** 1.5
    const tailY = y + 258 * (1 - Math.max(0,time - .21)) ** 1.5
    ctx.globalAlpha *= strength * (.45 + .38 * time)
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.moveTo(x,tailY)
    ctx.lineTo(x,headY)
    ctx.stroke()
    glint(ctx,x,headY,8,1)
  } else {
    const time = (elapsed - fireworkLaunchMs) / burstMs
    const spread = 1 - (1 - time) ** 2.5
    const fade = Math.min(1,time * 12) * (1-time) ** 1.3
    ctx.globalAlpha *= strength * fade
    ctx.lineCap = 'round'
    ctx.lineWidth = 2.1 + 3.3 * (1-time)
    ctx.beginPath()
    for (let index = 0; index < 30; index++) {
      const angle = index * Math.PI * 2 / 30 + palette * .2
      const distance = radius * spread * (.72 + (index % 5) * .072)
      const dx = Math.cos(angle), dy = Math.sin(angle)
      const fall = 50 * time ** 2
      const tail = Math.min(distance,35 * (1-time))
      ctx.moveTo(x + dx * (distance - tail),y + dy * (distance - tail) + fall)
      ctx.lineTo(x + dx * distance,y + dy * distance + fall)
    }
    ctx.stroke()
    if (time < .24) glint(ctx,x,y,31*(1-time/.24),.92)
    for (let index = 0; index < 7; index++) {
      const angle = index * Math.PI * 2 / 7 + palette
      const ring = radius * spread * .58
      glint(ctx,x + Math.cos(angle)*ring,y + Math.sin(angle)*ring + 48*time*time,9*(1-time)+3,.72)
    }
  }
  ctx.restore()
}

function drawUpgradeStreamers(ctx, elapsed, x, y, side, count, strength) {
  if (elapsed < 0 || elapsed >= 1600) return
  const time = elapsed / 1600
  const spread = 1 - (1-time) ** 2
  const fade = Math.min(1,time * 14) * (1-time) ** .8
  ctx.save()
  ctx.globalAlpha *= strength * fade
  for (let index = 0; index < count; index++) {
    const seed = index * 2.39996
    const drift = side * (52 + index * 14) * spread
    const px = x + drift + Math.sin(time * 6 + seed) * 32
    const py = y + (index % 5) * 18 - (84 + index * 5) * spread + (370 + (index % 3) * 65) * time ** 2
    const twist = Math.sin(seed + time * 16)
    const width = 5.2 + 6.6 * Math.abs(twist)
    const length = 20 + (index % 4) * 7
    ctx.save()
    ctx.translate(px,py)
    ctx.rotate(seed + time * (index % 2 === 0 ? 3.7 : -3.7))
    ctx.fillStyle = celebrationColors[index % celebrationColors.length]
    ctx.beginPath()
    ctx.moveTo(-width,0)
    ctx.quadraticCurveTo(twist * length * .68,length * .42,-width,length)
    ctx.lineTo(width,length)
    ctx.quadraticCurveTo(twist * length * .68 + width,length * .42,width,0)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}

function paintUpgradeCelebration(ctx, frame, age, pressAge) {
  const strength = 1 - clamp((pressAge ?? 0) / hainanTaskPressMs)
  if (strength <= 0) return
  const canvas = designBox(frame,0,0,1080,2340)
  const idle = age >= levelReadyMs
  const time = (age - levelReadyMs) % celebrationPeriod
  ctx.save()
  ctx.beginPath()
  ctx.rect(canvas.x,canvas.y,canvas.w,canvas.h)
  ctx.clip()
  ctx.translate(canvas.x,canvas.y)
  ctx.scale(canvas.w/1080,canvas.h/2340)
  for (const [start,...pose] of entryFireworks) drawUpgradeFirework(ctx,age-start,...pose,strength)
  for (const [start,...pose] of entryStreamers) drawUpgradeStreamers(ctx,age-start,...pose,strength*.92)
  if (idle) {
    for (const [start,...pose] of idleFireworks) drawUpgradeFirework(ctx,time-start,...pose,strength*.85)
    for (const [start,...pose] of idleStreamers) drawUpgradeStreamers(ctx,time-start,...pose,strength*.77)
  }
  ctx.restore()
}

function arrivalEffect(ctx, target, exitFrame, count) {
  const x = target.x + target.w * .44, y = target.y + target.h * .4
  for (let index = 0; index < count; index++) {
    const life = (exitFrame - (16 + index * 2)) / 8
    if (life < 0 || life >= 1) continue
    const distance = target.w * (.20 + .45 * life)
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha *= .66 * (1 - life)
    ctx.strokeStyle = '#ffdd7e'
    ctx.lineWidth = Math.max(1, target.w * .035 * (1 - life))
    ctx.beginPath()
    ctx.ellipse(x, y, distance, distance * .67, -.22, 0, Math.PI * 2)
    ctx.stroke()
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI * (.12 + i * .18)
      glint(ctx, x + Math.cos(angle) * distance, y + Math.sin(angle) * distance,
        target.w * (.08 - .04 * life), 1)
    }
    ctx.restore()
  }
}

export function drawLevelUp(ctx, frame, rewards, age, drawReward, pressAge, target) {
  const entryFrame = age / levelFrameMs
  const idleElapsed = Math.max(0, age - (pressAge ?? 0) - levelReadyMs)
  const idleStrength = clamp(idleElapsed / 300) * (1 - clamp((pressAge ?? 0) / hainanTaskPressMs))
  const exitFrame = pressAge != null && pressAge >= hainanTaskPressMs ? (pressAge - hainanTaskPressMs) / levelFrameMs : null
  const dim = exitFrame == null ? clamp(entryFrame / 6) : 1 - clamp(exitFrame / 9)
  paintRewardShade(ctx,frame,dim)
  paintUpgradeCelebration(ctx,frame,age,pressAge)
  for (const [name, rect, pivot, entry, end, leave, exitOffset, entryOffset] of bannerParts) {
    if (exitFrame == null ? entryFrame < entry[0][0] : exitFrame >= end) continue
    const time = exitFrame ?? entryFrame
    const keys = exitFrame == null ? entry : leave
    const offset = exitFrame == null ? entryOffset : exitOffset
    const scale = frameValue(keys,time) / 100
    const point = designBox(frame, ...pivot, 0, 0)
    const shift = offset ? designBox(frame, 0, 0, frameValue(offset,time), frameValue(offset,time,2)) : null
    ctx.save()
    if (shift) ctx.translate(shift.w, shift.h)
    ctx.translate(point.x,point.y)
    if (name === 'title' && exitFrame == null) {
      ctx.rotate(frameValue([[24,0],[27,-3],[30,1.5],[33,0]],time) * Math.PI / 180)
      ctx.scale(scale,frameValue([[24,100],[28,100],[30,116],[33,100]],time)/100)
    } else ctx.scale(scale,scale)
    ctx.translate(-point.x,-point.y)
    if (name === 'title') {
      titleParts.forEach(([key,rect], index) => {
        const elapsed = entryFrame - (4 + index * 2)
        if (elapsed < 0) return
        const box = designBox(frame,...rect)
        const idleTime = (idleElapsed - 1450) % 4300 - (index - 1) * 32
        const strength = index === 0 ? 0 : idleStrength
        const idleScale = 1 + (frameValue(titleIdleKeys,idleTime) - 1) * strength
        box.y += frameValue(titleIdleKeys,idleTime,2) * strength * (box.w / rect[2])
        centered(ctx,box,frameValue([[0,.12],[5,1.19],[9,1]],elapsed)*idleScale,0,() => upgradeImage(ctx,key,box))
      })
    } else if (idleStrength > 0 && (name === '11' || name === '12')) {
      paintIdleLeaves(ctx,frame,name,rect,pivot,idleElapsed,idleStrength)
    } else if (idleStrength > 0 && (name === '13' || name === '14')) {
      paintIdleHorn(ctx,frame,name,rect,idleElapsed,idleStrength)
    } else if (idleStrength > 0 && (name === '15' || name === '16')) {
      paintIdleRibbon(ctx,frame,name,rect,idleElapsed,idleStrength)
    } else upgradeImage(ctx,name,designBox(frame,...rect))
    ctx.restore()
  }

  rewards.forEach((reward,index) => {
    const begin = 14 + index * 2
    if (entryFrame < begin) return
    let box = upgradeRewardCard(frame,index,rewards.length)
    let scale = frameValue([[0,0],[5,1.2],[8,.73],[11,1]],entryFrame - begin)
    if (exitFrame != null) {
      const time = exitFrame - index * 2
      if (time >= 16) return
      const travel = clamp((time - 11) / 5)
      const lift = index === 0 ? 1.98 : index === 1 ? 1.63 : 1.57
      scale = frameValue([[7,1],[11,lift],[16,.55]],time)
      const offsetX = (target.x + target.w / 2 - box.x - box.w / 2) * travel
      const offsetY = (target.y + target.h / 2 - box.y - box.h / 2) * travel
      box = { ...box, x:box.x + offsetX, y:box.y + offsetY }
    } else if (scale > .7) rewardGlow(ctx,box,age,index)
    centered(ctx, box, Math.max(.01,scale), 0, () => {
      upgradeImage(ctx,'card',box)
      const inset = box.w * .073
      drawReward(reward,{ x:box.x + inset, y:box.y + inset, w:box.w - inset * 2, h:box.h - inset * 2 })
      text(ctx,'×' + (reward.energy ?? reward.gems ?? reward.amount ?? reward.count ?? 1),
        box.x + box.w * .78, box.y + box.h * .82, box.w * .23, '#713120')
    })
  })
  if (exitFrame != null && target.w > 0) arrivalEffect(ctx,target,exitFrame,rewards.length)
  if (entryFrame < 22 || exitFrame >= 5) return
  const button = levelClaimButton(frame,idleElapsed)
  ctx.save()
  if (exitFrame != null) ctx.globalAlpha *= frameValue([[0,1],[4,0]],exitFrame)
  const buttonScale = frameValue([[22,0],[26,27/22],[29,16/22],[32,1]],entryFrame)
  centered(ctx, button, buttonScale * storyButtonPressScale(pressAge), 0, () => upgradeImage(ctx,'claim',button))
  ctx.restore()
}

export function kitchenLevelClaimScale(pressAge) {
  if (pressAge == null || pressAge < hainanTaskPressMs) return 1
  const exitFrame = (pressAge - hainanTaskPressMs) / levelFrameMs
  return frameValue([[16,1],[18,.76],[20,1],[22,.81],[24,1]],exitFrame)
}

export function drawRewardEntry(ctx, box, count, now, drawItem, showArrow = true) {
  drawLevelArt(ctx, 'tray', box)
  const content = { x: box.x + box.w * .16, y: box.y + box.h * .15, w: box.w * .68, h: box.h * .69 }
  const breath = 1 + .055 * Math.sin(now / 260)
  centered(ctx, content, breath, 0, () => drawItem(content))
  const badge = { x: box.x + box.w * .70, y: box.y - box.h * .07, w: box.w * .36, h: box.h * .32 }
  drawLevelArt(ctx, 'count', badge)
  text(ctx, String(count), badge.x + badge.w / 2, badge.y + badge.h / 2, badge.h * .64, '#a32628')
  if (!showArrow) return
  const t = (now % 1120) / 1120
  const down = t < .37 ? Math.sin(t / .37 * Math.PI / 2) : t < .68 ? Math.cos((t - .37) / .31 * Math.PI / 2) : 0
  const squash = Math.max(0, 1 - Math.abs(t - .37) / .115)
  const w = box.w * .40, h = box.h * .47
  drawLevelArt(ctx, 'arrow', { x: box.x + box.w * .67 - w * .08 * squash,
    y: box.y + box.h * .65 + down * box.h * .17 + h * .16 * squash,
    w: w * (1 + .16 * squash), h: h * (1 - .24 * squash) }, true)
}

// AE composition 新手大礼包出现: 0° at frame 13, 360° at frame 96, 24 fps.
const giftRotationMs = (96 - 13) * 1000 / 24
const giftOpenMs = 320
const diamondFrames = 22
const diamondFps = 30
const claimScaleKeys = [[1,0], [9,.205/.195], [13,.165/.195], [16,1]]
const giftPopMs = 600
const giftStaggerMs = 115
const diamondRevealMs = diamondFrames * 1000 / diamondFps

export function giftClaimReadyMs(rewards) {
  const duration = rewards.length === 1 && rewards[0].id === 'pack'
    ? diamondRevealMs : giftPopMs + (rewards.length - 1) * giftStaggerMs
  return giftOpenMs + duration
}

function drawGiftItems(ctx, frame, rewards, age, paintItem) {
  const columns = Math.min(3, rewards.length)
  const rows = Math.ceil(rewards.length / columns)
  const size = Math.min(380, 860 / columns, 690 / rows)
  const origin = designBox(frame, 550, 1230, 0, 0)
  rewards.forEach((reward, index) => {
    const progress = clamp((age - index * giftStaggerMs) / giftPopMs)
    if (!progress) return
    const row = Math.floor(index / columns)
    const rowCount = Math.min(columns, rewards.length - row * columns)
    const x = 540 + (index % columns - (rowCount - 1) / 2) * size * 1.1
    const y = 1110 + (row - (rows - 1) / 2) * size * 1.28
    const box = designBox(frame, x - size / 2, y - size / 2, size, size)
    const travel = 1 - (1 - progress) ** 2
    const arc = 4 * progress * (1 - progress)
    box.x += (origin.x - box.x - box.w / 2) * (1 - travel)
    box.y += (origin.y - box.y - box.h / 2) * (1 - travel) - arc * box.h * .75
    const scale = frameValue([[0,.14],[.55,1.09],[.82,.96],[1,1]],progress)
    const iconSize = Math.min(box.w * .85, designBox(frame, 0, 0, 240, 0).w)
    const iconBox = { x: box.x + (box.w - iconSize) / 2, y: box.y + (box.h - iconSize) / 2,
      w: iconSize, h: iconSize }
    centered(ctx, box, scale, 0, () => paintItem(reward, iconBox))
    const label = reward.id === 'pack' ? '钻石 ×' + reward.gems :
      reward.id === 'energy' ? '体力 ×' + reward.energy : reward.name + ' ×1'
    ctx.save()
    ctx.globalAlpha *= clamp((progress - .65) / .35)
    text(ctx, label, box.x + box.w / 2, box.y + box.h * 1.11, Math.min(box.w * .18, designBox(frame,0,0,48,0).w), '#853819', box.w * 1.06)
    ctx.restore()
  })
}

// Bounds from 新手大礼包.psd. The label bounds include the 6 px stroke.
const pairedGiftArt = [
  { icon:'gift-energy', box:[252,897,194,238], label:[185,1178,328,79] },
  { icon:'gift-gem', box:[632,916,197,181], label:[625,1178,283,79] },
]

export function isPairedGift(rewards) {
  return rewards?.length===2 && rewards.some(r=>r.id==='energy' && r.energy===100)
    && rewards.some(r=>r.id==='pack' && r.gems===10)
}

function drawPairedGift(ctx,frame,age) {
  pairedGiftArt.forEach(({icon,box,label},index)=>{
    const t = clamp((age-index*giftStaggerMs)/giftPopMs)
    if (!t) return
    const dest = designBox(frame,...box)
    const origin = designBox(frame,540,1200,0,0)
    const rest = (1-t)**2
    dest.x += (origin.x-dest.x-dest.w/2)*rest
    dest.y += (origin.y-dest.y-dest.h/2)*rest - 4*t*(1-t)*dest.h*.74
    const scale = frameValue([[0,.14],[.55,1.09],[.82,.96],[1,1]],t)
    centered(ctx,dest,scale,0,()=>drawLevelArt(ctx,icon,dest))
    ctx.save()
    ctx.globalAlpha *= clamp((t-.65)/.35)
    drawLevelArt(ctx,icon+'-label',designBox(frame,...label),true)
    ctx.restore()
  })
}

export function giftClaimButton(frame,rewards) {
  if (isPairedGift(rewards)) return designBox(frame,327,1525,422,221)
  return designBox(frame, 344, 1545, 400, 211)
}

function diamondSheetBox(frame) {
  return designBox(frame, 330.57, 195.30, 441.07, 1176.18)
}

function drawDiamondReveal(ctx, frame, age) {
  const sheet = art.get('gift-diamonds')
  if (sheet?.naturalWidth) {
    // The atlas uses the same crop of each 960 × 960 source frame to preserve motion.
    const index = Math.min(diamondFrames - 1, Math.floor(age * diamondFps / 1000))
    const box = diamondSheetBox(frame)
    ctx.drawImage(sheet, index % 8 * 192, Math.floor(index / 8) * 512, 192, 512,
      box.x, box.y, box.w, box.h)
  }
}

function drawGiftReward(ctx, frame, age, rewards, paintItem) {
  const paired = isPairedGift(rewards)
  const ready = giftClaimReadyMs(rewards) - giftOpenMs
  if (rewards.length === 1 && rewards[0].id === 'pack') {
    drawDiamondReveal(ctx, frame, age)
    if (age >= ready) drawDiamondLabel(ctx, frame, rewards[0].gems)
  } else if (paired) {
    drawPairedGift(ctx,frame,age)
  } else {
    drawGiftItems(ctx, frame, rewards, age, paintItem)
  }
  const button = giftClaimButton(frame,rewards)
  const scale = frameValue(claimScaleKeys, (age - ready) / levelFrameMs + 1)
  if (scale > 0) centered(ctx, button, scale, 0, () => drawLevelArt(ctx, paired ? 'gift-claim' : 'upgrade-claim', button, true))
  if (age < 160) {
    ctx.fillStyle = 'rgba(255,240,193,' + .78 * (1 - age / 160) + ')'
    ctx.fillRect(0, 0, frame.w, frame.h)
  }
}

function drawDiamondLabel(ctx, frame, amount) {
  const label = designBox(frame, 540, 1440, 0, 50)
  text(ctx, '钻石 ×' + amount, label.x, label.y, label.h, '#853819')
}

function drawGiftBackdrop(ctx, frame) {
  const screen = { x: 0, y: 0, w: frame.w, h: frame.h }
  drawLevelArt(ctx, 'gift-background', screen, true)
  drawLevelArt(ctx, 'gift-title', designBox(frame, 73, 257, 975, 434), true)
}

export function drawStarterGift(ctx, frame, age, tapAge, taps, rewards, paintItem) {
  drawGiftBackdrop(ctx, frame)
  if (taps >= 3 && tapAge >= giftOpenMs) {
    drawGiftReward(ctx, frame, tapAge - giftOpenMs, rewards, paintItem)
    return
  }
  const rays = designBox(frame, 22, 633, 1036, 1036)
  const pivot = designBox(frame, 540, 1170, 0, 0)
  ctx.save()
  ctx.translate(pivot.x, pivot.y)
  ctx.rotate((age % giftRotationMs) / giftRotationMs * Math.PI * 2)
  ctx.translate(-pivot.x, -pivot.y)
  ctx.globalCompositeOperation = 'overlay'
  drawLevelArt(ctx, 'gift-rays', rays, true)
  ctx.restore()

  const boxes = designBox(frame, 160, 923, 779, 513)
  const opening = taps >= 3
  const phase = clamp(tapAge / (opening ? giftOpenMs : 220))
  const pulse = Math.sin(Math.PI * phase) * (1 - phase)
  const scale = opening ? 1 + .18 * Math.sin(phase * Math.PI) : 1 - .1 * Math.sin(phase * Math.PI * 2) * (1 - phase)
  const tilt = pulse * (taps % 2 ? -.075 : .075)
  centered(ctx, boxes, scale, tilt, () => drawLevelArt(ctx, 'gift-boxes', boxes, true))
  drawLevelArt(ctx, 'gift-prompt', designBox(frame, 315, 1709, 450, 56), true)
  if (opening) {
    ctx.fillStyle = 'rgba(255,240,193,' + .78 * phase ** 2 + ')'
    ctx.fillRect(0, 0, frame.w, frame.h)
  }
}

// Fan offsets in design pixels. The same timeline drives the sprites and the counter.
const diamondFan = [[104,-103], [-89,-112], [183,16], [-191,18], [75,116], [-78,130], [0,0]]
const xpFan = [[-84,-126,.74], [87,-117,.85], [-165,10,.78], [151,24,.92], [0,109,1.13]]
const rewardColors = {
  coin: ['#ffde6c', '#fff0a1', '#fffdf1'],
  energy: ['#f8dc48', '#fff778', '#ffffeb'],
  gem: ['#77ccff', '#bbeaff', '#f3fbff'],
  xp: ['#74caff', '#aee9ff', '#f8fdff'],
}
const landingMs = 285
const xpImpact = [[0,0], [12,-.095], [39,.36], [64,.11], [92,-.09], [125,.052], [197,0]]
const splitMs = 115
const launchMs = 275
const travelMs = 435
const staggerMs = 68
const firstArrivalMs = launchMs + travelMs
const lastArrival = fan => firstArrivalMs + (fan.length - 1) * staggerMs
export const diamondFlightMs = lastArrival(diamondFan)
export const rewardCollectionMs = diamondFlightMs + landingMs

export function rewardCollectionPulse(age) {
  if (age < firstArrivalMs) return 1
  const impact = Math.min(diamondFan.length - 1, Math.floor((age - firstArrivalMs) / staggerMs))
  return 1 + frameValue(xpImpact, age - firstArrivalMs - impact * staggerMs)
}

export function drawCollectedReward(ctx, frame, age, start, target, sprite, kind) {
  const unit = Math.min(frame.w / 1080, frame.h / 2340) * .63
  drawRewardFan(ctx, age, start, target, unit, diamondFan, sprite, .46, kind)
}
const xpLeadMs = 65
export const storyXpFlightMs = xpLeadMs + lastArrival(xpFan) + landingMs

export function storyXpArrivalCount(age) {
  return arrivalCount(age - xpLeadMs, xpFan.length)
}

// Use the flight clock even when frames are skipped. The actual XP is granted once at the end.
export function storyXpHud(age, amount) {
  const elapsed = age - xpLeadMs - firstArrivalMs
  if (elapsed < 0) return { credit: 0, scale: 1 }
  const index = storyXpArrivalCount(age) - 1
  const since = elapsed - index * staggerMs
  const sweep = 1 - (1 - clamp(since / 55)) ** 2
  let bounce = 0
  for (let hit = 0; hit <= index; hit++) {
    const [, , strength] = xpFan[hit]
    bounce += strength * frameValue(xpImpact, elapsed - hit * staggerMs)
  }
  return { credit: amount * (index + sweep) / xpFan.length, scale: 1 + bounce }
}

function arrivalCount(age, hits) {
  return Math.min(hits, Math.max(0, Math.floor((age - firstArrivalMs) / staggerMs) + 1))
}

export function rewardArrivalCount(age) {
  return arrivalCount(age, diamondFan.length)
}

export function diamondCreditPreview(age, amount) {
  return Math.floor(amount * rewardArrivalCount(age) / diamondFan.length)
}

export const gemBounceMs = 360

export function gemBounceScale(age) {
  if (age < 0 || age >= gemBounceMs) return 1
  const t = age / gemBounceMs
  return 1 + .37 * Math.sin(2 * Math.PI * t) * (1 - t) ** 2
}

function rewardLight(ctx, x, y, radius, strength, hue = '#fff18f') {
  if (strength <= 0 || radius <= 0) return
  ctx.save()
  ctx.globalAlpha *= strength
  const light = ctx.createRadialGradient(x,y,0,x,y,radius)
  light.addColorStop(0, '#fffefa')
  light.addColorStop(.32, hue + 'd1')
  light.addColorStop(1, hue + '00')
  ctx.fillStyle = light
  ctx.fillRect(x-radius,y-radius,2*radius,2*radius)
  ctx.restore()
}

function rewardPoint(time, start, end, dx, dy, delay, bend) {
  const spread = 1 - (1 - clamp((time - splitMs) / (launchMs - splitMs))) ** 3
  const t = clamp((time - launchMs - delay) / travelMs)
  const travel = t * t * (1.65 - .65 * t)
  const arc = 4 * travel * (1 - travel)
  return {
    x: (start.x + dx * spread) * (1-travel) + end.x * travel + bend * arc,
    y: (start.y + dy * spread) * (1-travel) + end.y * travel,
    travel
  }
}

function drawRewardTrail(ctx, point, age, width, index, [hue, light, white]) {
  const head = point(age), tail = point(age-115)
  const ribbon = ctx.createLinearGradient(tail.x,tail.y,head.x,head.y)
  ribbon.addColorStop(0, hue + '00')
  ribbon.addColorStop(.65, light + '94')
  ribbon.addColorStop(1, white)
  ctx.save()
  ctx.lineCap = 'round'
  ctx.strokeStyle = ribbon
  ctx.beginPath()
  ctx.moveTo(tail.x,tail.y)
  for (let k=1;k<=6;k++) {
    const p = point(age-115+k*115/6)
    ctx.lineTo(p.x,p.y)
  }
  ctx.globalAlpha = .28
  ctx.lineWidth = width * .62
  ctx.stroke()
  ctx.globalAlpha = .85
  ctx.lineWidth = width * .16
  ctx.stroke()
  // Leave sparks fixed along the curve as the leading sprite moves away.
  for (let k=0;k<5;k++) {
    const life = (age/190 + k/5 + index*.31) % 1
    const p = point(age-life*190)
    const offset = Math.sin(k*17+index*11) * width * .52
    glint(ctx,p.x+offset,p.y,width*(.06+.09*(1-life)),1-life,white)
  }
  ctx.restore()
}

export function drawPairedFlight(ctx,frame,age,rewards,energyTarget,gemTarget) {
  if (age<0 || age>=diamondFlightMs+gemBounceMs) return
  const unit=Math.min(frame.w/1080,frame.h/2340)
  if (age<205) {
    ctx.save()
    ctx.globalAlpha=1-age/205
    drawGiftBackdrop(ctx,frame)
    drawLevelArt(ctx,'gift-claim',giftClaimButton(frame,rewards),true)
    for(const {icon,label} of pairedGiftArt)drawLevelArt(ctx,icon+'-label',designBox(frame,...label),true)
    ctx.restore()
  }
  pairedGiftArt.forEach(({icon,box},index)=>{
    const dest=designBox(frame,...box)
    const start={x:dest.x+dest.w/2,y:dest.y+dest.h/2}
    if(age<205){
      ctx.save()
      ctx.globalAlpha=1-clamp((age-splitMs)/90)
      centered(ctx,dest,frameValue([[0,1],[100,1.14],[205,.48]],age),0,()=>drawLevelArt(ctx,icon,dest))
      ctx.restore()
    }
    // Keep the two sprays apart, with the same arrival ticks as the single diamond gift.
    drawRewardFan(ctx,age,start,index?gemTarget:energyTarget,unit*.73,diamondFan,art.get(icon),.62,index?null:'energy')
  })
}

export function drawCrateClaimFlight(ctx, frame, age, target, sprite, kind) {
  const unit = Math.min(frame.w / 1080, frame.h / 2340)
  const start = {x:frame.w / 2,y:frame.h * .48}
  drawRewardFan(ctx,age,start,target,unit,diamondFan,sprite,.65,kind)
}

export function drawDiamondFlight(ctx, frame, age, target, amount) {
  if (age < 0 || age >= diamondFlightMs + gemBounceMs) return
  const sheet = diamondSheetBox(frame)
  // Center of the settled cluster in the 192 × 512 atlas frame.
  const start = {x:sheet.x+sheet.w*95.5/192, y:sheet.y+sheet.h*434/512}
  const unit = sheet.w/441.07
  if (age < 205) {
    ctx.save()
    ctx.globalAlpha = 1 - age/205
    drawGiftBackdrop(ctx, frame)
    drawDiamondLabel(ctx, frame, amount)
    drawLevelArt(ctx, 'upgrade-claim', giftClaimButton(frame), true)
    ctx.restore()
    const pop = frameValue([[0,1],[100,1.14],[205,.48]],age)
    ctx.save()
    ctx.globalAlpha = 1 - clamp((age-splitMs)/90)
    centered(ctx, { ...start, w:0, h:0 }, pop, 0, () => drawDiamondReveal(ctx,frame,diamondRevealMs))
    ctx.restore()
  }
  drawRewardFan(ctx,age,start,target,unit,diamondFan,art.get('gift-gem'),.65)
}

export function drawStoryXp(ctx, frame, amount, elapsed, target, star) {
  const unit = Math.min(frame.w/1080,frame.h/2340)
  const start = {x:frame.w*.5, y:frame.h*.54}
  const age = elapsed - xpLeadMs
  if (age < 205 && star?.naturalWidth) {
    const pop = frameValue([[-xpLeadMs,0],[60,1.13],[113,1],[205,.4]],age)
    const size = 204 * unit * pop
    ctx.save()
    ctx.globalAlpha = 1 - clamp((age-splitMs)/90)
    ctx.translate(start.x,start.y)
    ctx.rotate(-.22*(1-clamp(elapsed/145)))
    rewardLight(ctx,0,0,size*.98,.94)
    ctx.drawImage(star,-size/2,-size/2,size,size)
    glint(ctx,-size*.23,-size*.22,size*.135,1)
    ctx.restore()
  }
  drawRewardFan(ctx,age,start,target,unit,xpFan,star,.24,'xp')
  if (elapsed < 760) {
    ctx.save()
    ctx.globalAlpha = clamp(elapsed/95)*clamp((760-elapsed)/235)
    const lift = 32*(1-(1-clamp(elapsed/600))**2)
    text(ctx,'经验 +'+amount,start.x,start.y+(259-lift)*unit,58*unit,'#814016')
    ctx.restore()
  }
}

function drawRewardFan(ctx,age,start,target,unit,fan,sprite,curvature,kind) {
  if (age < 0 || age >= lastArrival(fan) + landingMs || target.w <= 0) return
  const colors = rewardColors[kind] ?? rewardColors.coin
  const [hue, light, white] = colors
  const end = {x:target.x+target.w/2, y:target.y+target.h/2}
  const bend = (end.x-start.x)*curvature
  const burst = clamp((age-splitMs)/340)
  if (burst > 0 && burst < 1) {
    rewardLight(ctx,start.x,start.y,unit*(190+burst*190),Math.sin(Math.PI*burst)**2,light)
    for (let i=0;i<14;i++) {
      const angle = i*Math.PI/7
      const r = (1-(1-burst)**2)*(245+i%3*39)*unit
      glint(ctx,start.x+Math.cos(angle)*r,start.y+Math.sin(angle)*r,unit*(10+i%4*5),Math.sin(Math.PI*burst),white)
    }
  }
  if (age <= splitMs) return
  const split = clamp((age-splitMs)/100)
  fan.forEach(([x,y,strength=1],index)=>{
    const delay = index*staggerMs
    const elapsed = age-launchMs-delay
    const point = time => rewardPoint(time,start,end,x*unit,y*unit,delay,bend)
    if (elapsed>0 && elapsed<travelMs+115) drawRewardTrail(ctx,point,age,target.w,index,colors)
    if (elapsed>=travelMs) return
    const p = point(age)
    const w = (unit*115*(1-p.travel)+target.w*.86*Math.sqrt(strength)*p.travel)*split
    const h = w*target.h/target.w
    ctx.save()
    ctx.translate(p.x,p.y)
    ctx.rotate((x*.0019 + .13*Math.sin(elapsed/90))*(1-p.travel))
    rewardLight(ctx,0,0,w*.84,.76,light)
    if (kind === 'coin') ctx.scale(.33 + .67 * Math.abs(Math.cos(age / 60 + index * .9)), 1)
    drawRewardSprite(ctx,sprite,{x:-w/2,y:-h/2,w,h})
    ctx.restore()
  })
  if (age >= firstArrivalMs) {
    const impact = Math.min(fan.length-1,Math.floor((age-firstArrivalMs)/staggerMs))
    const since = age-firstArrivalMs-impact*staggerMs
    const strength = fan[impact][2] ?? 1
    const progress = clamp(since / landingMs)
    const fade = (1 - progress) ** 1.6
    const radius = target.w * (.5 + progress * 1.12)
    rewardLight(ctx,end.x,end.y,target.w * 1.65,fade * strength,light)
    ctx.save()
    ctx.globalAlpha *= fade * .65
    ctx.strokeStyle = hue
    ctx.lineWidth = Math.max(1, target.w * .045)
    ctx.beginPath()
    ctx.arc(end.x, end.y, radius, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
    for (let i = 0; i < 9; i++) {
      const angle = i * 2 * Math.PI / 9 + impact * .31
      const r = radius * (1.04 + i % 3 * .23)
      const size = target.w * (.14 + i % 3 * .06)
      glint(ctx,end.x+Math.cos(angle)*r,end.y+Math.sin(angle)*r,size,fade,white)
    }
  }
}
