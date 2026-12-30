import { pointing } from './watermelon-art/pointing/frames.js'
import { orderGuestSequences, guestPlacements } from './order-guest-art/frames.js'

const frameRate = 24
const guestSequences = { pointing, ...orderGuestSequences }
const guestAssets = new Map()
const appearances = new WeakMap()

export function loadOrderGuest(guest) {
  const sequences = guestSequences[guest]
  if (!sequences) return Promise.resolve()
  const existing = guestAssets.get(guest)
  if (existing) return existing.promise

  const asset = { sheets: null, failed: false }
  guestAssets.set(guest, asset)
  const directory = guest === 'pointing' ? './watermelon-art/pointing'
    : `./order-guest-art/${guest}`
  const waitImage = image => new Promise(resolve => {
    if (image.complete && image.naturalWidth) {
      resolve()
      return
    }
    let done = false
    const finish = () => {
      if (done) return
      done = true
      image.removeEventListener('load', finish)
      image.removeEventListener('error', finish)
      clearTimeout(timer)
      resolve()
    }
    const timer = setTimeout(finish, 20000)
    image.addEventListener('load', finish)
    image.addEventListener('error', finish)
  })
  const fetchBlob = async url => {
    const controller = typeof AbortController === 'function' ? new AbortController() : null
    let timer = setTimeout(() => controller?.abort(), 20000)
    const bump = () => { clearTimeout(timer); timer = setTimeout(() => controller?.abort(), 20000) }
    try {
      const response = await fetch(url, { cache: 'default', credentials: 'same-origin', signal: controller?.signal })
      bump()
      if (!response.ok) throw Error(String(response.status))
      if (!response.body || typeof response.body.getReader !== 'function') return await response.blob()
      const reader = response.body.getReader()
      const chunks = []
      while (true) {
        const result = await reader.read()
        if (result.done) break
        bump()
        chunks.push(result.value)
      }
      return new Blob(chunks)
    } finally {
      clearTimeout(timer)
    }
  }
  const loadImage = async image => {
    const src = image.__bootSrc || image.src
    const canFetch = typeof fetch === 'function' && /^https?:/i.test(src || '')
    for (let attempt = 0; attempt < 3; attempt++) {
      if (image.complete && image.naturalWidth) return image
      try {
        if (canFetch) {
          const url = attempt ? (() => { try { const next = new URL(src, location.href); next.searchParams.set('retry', String(attempt)); return next.href } catch { return src } })() : src
          const blob = await fetchBlob(url)
          const blobUrl = URL.createObjectURL(blob)
          try {
            image.src = blobUrl
            await waitImage(image)
            if (image.naturalWidth && typeof image.decode === 'function') {
              try { await image.decode() } catch {}
            }
          } finally {
            URL.revokeObjectURL(blobUrl)
          }
          if (image.naturalWidth) return image
          continue
        } else if (attempt > 0) {
          image.src = src
        } else if (!image.src) {
          image.src = src
        }
        await waitImage(image)
        if (image.naturalWidth) return image
      } catch {
        if (!image.src) image.src = src
        await waitImage(image)
        if (image.naturalWidth) return image
      }
    }
    return image
  }
  asset.promise = Promise.all(Object.entries(sequences).map(async ([name, sequence]) => {
    const images = sequence.files.map(file => {
      const image = new Image()
      image.__bootSrc = new URL(`${directory}/${file}`, import.meta.url).href
      return image
    })
    const pending = images.slice()
    const workers = Array.from({ length: Math.min(4, pending.length) }, async () => {
      while (pending.length) await loadImage(pending.shift())
    })
    await Promise.all(workers)
    return [name, images]
  })).then(sheets => {
    asset.sheets = Object.fromEntries(sheets)
  }).catch(() => {
    asset.failed = true
  })
  return asset.promise
}

export function retainOrderGuests(visible, keepPointingGuide) {
  for (const guest of guestAssets.keys()) {
    if (guest === 'pointing' && keepPointingGuide) continue
    if (!visible.has(guest)) guestAssets.delete(guest)
  }
}

export function orderGuestEntranceMs(guest) {
  return (guestSequences[guest]?.entrance.frames.length ?? 0) * 1000 / frameRate
}

export function drawOrderGuest(ctx, guest, order, box, now, replayAge) {
  const sequences = guestSequences[guest]
  if (!sequences) return false

  loadOrderGuest(guest)
  const { sheets, failed } = guestAssets.get(guest)
  if (failed) return false
  if (!sheets) return guest !== 'pointing'

  // A readiness replay also counts as the entrance for a newly displayed order.
  // Keep its start time so the next frame continues into idle.
  if (replayAge != null) appearances.set(order, now - replayAge)
  else if (!appearances.has(order)) appearances.set(order, now)
  const age = replayAge ?? (now - appearances.get(order))
  const entranceLength = sequences.entrance.frames.length
  const rawFrame = Math.max(0, Math.floor(age * frameRate / 1000))
  const elapsed = replayAge == null ? rawFrame : Math.min(rawFrame, entranceLength - 1)
  const isEntrance = elapsed < entranceLength
  const phase = isEntrance ? 'entrance' : 'idle'
  const frames = sequences[phase].frames
  const index = isEntrance ? elapsed : (elapsed - entranceLength) % frames.length
  const frame = frames[index]
  if (!frame) return true

  const [anchorX, anchorY, anchorWidth, anchorHeight] = guest === 'pointing'
    ? sequences.idle.frames[0].slice(5)
    : [0, 0, guestPlacements[guest][2], guestPlacements[guest][3]]
  const [sheet, sx, sy, sw, sh, x, y, w, h] = frame
  const scaleX = box.w / anchorWidth
  const scaleY = box.h / anchorHeight
  const image = sheets[phase][sheet]
  if (!image?.naturalWidth) return false
  ctx.drawImage(image, sx, sy, sw, sh,
    box.x + (x - anchorX) * scaleX, box.y + (y - anchorY) * scaleY,
    w * scaleX, h * scaleY)
  return true
}

export function drawPointingGuest(ctx, guide, box, now) {
  return drawOrderGuest(ctx, 'pointing', guide, box, now)
}
