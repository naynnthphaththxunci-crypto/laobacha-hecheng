const frameMs = 1000 / 24

function sample(time, keys) {
  for (let index = 1; index < keys.length; index++) {
    const [end, to] = keys[index]
    if (time >= end) continue
    const [start, from] = keys[index - 1]
    const progress = Math.max(0, (time - start) / (end - start))
    return from + (to - from) * progress
  }
  return keys.at(-1)[1]
}

const detailOpenScale = [[3, .62], [7, 1.07], [11, 1]]
const detailCloseScale = [[0, 1], [3, 1.07], [8, 0]]
const detailCloseOpacity = [[3, 1], [8, 0]]
const cellScale = [[0, .40], [4, 1.20], [6, 1]]

export const detailCloseMs = 11 * frameMs

// The shell, staggered cells and shade use separate tracks from 弹出.aep.
export function detailPanelPose(elapsed, closingStart, openingDim = 0) {
  const frame = Math.max(0, elapsed / frameMs)
  if (closingStart) {
    return {
      scale: closingStart.scale * sample(frame, detailCloseScale),
      opacity: closingStart.opacity * sample(frame, detailCloseOpacity),
      dim: closingStart.dim * sample(frame, [[7, 1], [11, 0]]),
      cellFrame: closingStart.cellFrame,
    }
  }
  return {
    scale: frame < 3 ? 0 : sample(frame, detailOpenScale),
    opacity: frame < 3 ? 0 : 1,
    dim: openingDim + (.70 - openingDim) * Math.min(1, frame / 6),
    cellFrame: frame,
  }
}

export function detailCellScale(frame, index, count) {
  // Longer chains share the same reveal window as the eleven cells in the source.
  const age = frame - 3 - index * (10 / Math.max(10, count - 1))
  return age < 0 ? 0 : sample(age, cellScale)
}

export const compactOpenMs = 300
export const compactCloseMs = 225
const compactOpenScale = [[0, .86], [125, 1.045], [compactOpenMs, 1]]
const compactCloseScale = [[0, 1], [64, 1.024], [compactCloseMs, .82]]
const compactCloseOpacity = [[64, 1], [compactCloseMs, 0]]

export function compactPanelPose(elapsed, closingStart) {
  if (closingStart) {
    return {
      scale: closingStart.scale * sample(elapsed, compactCloseScale),
      opacity: closingStart.opacity * sample(elapsed, compactCloseOpacity),
    }
  }
  return {
    scale: sample(elapsed, compactOpenScale),
    opacity: Math.max(0, Math.min(1, elapsed / 95)),
  }
}

export function scaleAt(ctx, x, y, scale) {
  if (scale === 1) return
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.translate(-x, -y)
}
