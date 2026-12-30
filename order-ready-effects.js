import { orderEffects } from './order-effect-art/frames.js'

import { readyBackLoop } from './order-effect-art/ready-loops.js'

export function syncReadyOrders(active, orders, isReady, now) {
  const ready = new Set()
  for (const order of orders) {
    if (!isReady(order)) continue
    ready.add(order.id)
    if (!active.has(order.id)) active.set(order.id, now)
  }
  for (const id of active.keys()) {
    if (!ready.has(id)) active.delete(id)
  }
}

// 完成.aep 的按钮图层以 500ms 为间隔交替缩放到 69% 和 100%。
function readyButtonScale(age) {
  const progress = (Math.max(0, age) % 1000) / 500
  return 1 - .31 * (1 - Math.abs(1 - progress))
}

let readyBack
let readyButton
let frontSheets
let loadPromise

async function loadEffectImage(file) {
  const image = new Image()
  const src = new URL(`./order-effect-art/${file}`, import.meta.url).href
  image.__bootSrc = src
  for (let attempt = 0; attempt < 3; attempt++) {
    image.src = attempt ? src + (src.includes('?') ? '&' : '?') + 'retry=' + attempt : src
    await new Promise(resolve => {
      if (image.complete && image.naturalWidth) return resolve()
      const finish = () => { image.removeEventListener('load', finish); image.removeEventListener('error', finish); clearTimeout(timer); resolve() }
      const timer = setTimeout(finish, 20000)
      image.addEventListener('load', finish)
      image.addEventListener('error', finish)
    })
    if (image.naturalWidth) return image
  }
  return image
}

export function loadOrderEffects() {
  loadPromise ??= Promise.allSettled([
    loadEffectImage('ready-back-04.webp').then(image => { readyBack = image }),
    loadEffectImage('ready-button.webp').then(image => { readyButton = image }),
    Promise.all(orderEffects.front.files.map(loadEffectImage)).then(images => { frontSheets = images }),
  ]).then(results => {
    for (const result of results) {
      if (result.status === 'rejected') console.warn('Could not load order effect', result.reason)
    }
  })
  return loadPromise
}

export const completionEffectMs = orderEffects.front.duration

export function paintReadyOrderEffects(ctx, guest, scale, age) {
  if (!readyBack || age == null || age < 0) return
  const { tileWidth, tileHeight, columns, duration, ends } = readyBackLoop
  const phase = age % duration
  const frame = ends.findIndex(end => phase < end)

  // 特效 04 在完成.aep 中以 226.67% 尺寸叠在客人背后。
  const width = tileWidth * scale * 2.2667
  const height = tileHeight * scale * 2.2667
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.drawImage(readyBack, (frame % columns) * tileWidth, Math.floor(frame / columns) * tileHeight,
    tileWidth, tileHeight, guest.x + (guest.w - width) / 2, guest.y + (guest.h - height) / 2, width, height)
  ctx.restore()
}

export function paintReadyOrderButton(ctx, box, age, sprite = readyButton) {
  if (!sprite?.naturalWidth) return false
  const scale = Math.min(box.w / sprite.naturalWidth, box.h / sprite.naturalHeight) * readyButtonScale(age)
  const width = sprite.naturalWidth * scale
  const height = sprite.naturalHeight * scale
  ctx.drawImage(sprite, box.x + (box.w - width) / 2, box.y + (box.h - height) / 2, width, height)
  return true
}

export function paintCompletionEffect(ctx, center, scale, age) {
  if (!frontSheets || age == null || age < 0 || age >= completionEffectMs) return
  const effect = orderEffects.front
  const [sheet, x, y] = effect.frames.find(frame => age < frame[3])
  const width = effect.width * scale * 2.1
  const height = effect.height * scale * 2.1
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.drawImage(frontSheets[sheet], x, y, effect.tileWidth, effect.tileHeight,
    center.x - width / 2, center.y - height / 2, width, height)
  ctx.restore()
}
