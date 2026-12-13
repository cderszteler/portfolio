import {rng} from '@/components/scene/geometry'
import {type Course, type Pt, type Rect, course, spline, wobble} from './geometry'
import {SPRITES, type SpriteName} from './atlas'

/** A sprite standing on the ground: `x`, `y` is its foot, `w` its width. */
export type Decor = { sprite: SpriteName, x: number, y: number, w: number, sway: number, phase: number }

/** A round body of water: where the brook rises, and where it comes to rest. */
export type Basin = { x: number, y: number, rx: number, ry: number }

export type Layout = {
  w: number
  h: number
  /** Width of the running water, and of the meadow along each bank. */
  rw: number
  bw: number
  c: Course
  /** Half the width of the water at each point of the course, ragged. */
  half: number[]
  /** Distance along the course as scrolling sees it: a sideways stretch counts for less. */
  v: number[]
  source: Basin
  pond: Basin
  decor: Decor[]
}

/** How much a sideways stretch counts against scrolling, compared with a downhill one. */
const SIDEWAYS = .45

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))

/** Layout position relative to `root`, ignoring transforms such as the reveal animation. */
function offset(el: Element | null, root: HTMLElement): Rect | null {
  if (!(el instanceof HTMLElement)) return null
  let x = 0
  let y = 0
  let node: HTMLElement | null = el
  while (node && node !== root) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

const overlaps = (a: Rect, b: Rect, pad = 0) =>
  a.x < b.x + b.w + pad && a.x + a.w > b.x - pad && a.y < b.y + b.h + pad && a.y + a.h > b.y - pad

/** The outline a sprite will cover, for keeping it off the content. */
export function footprint(d: Decor): Rect {
  const s = SPRITES[d.sprite]
  const h = d.w * s.h / s.w
  return { x: d.x - d.w / 2, y: d.y - h * s.anchor, w: d.w, h }
}

/**
 * Lays the brook out in the margins of `root` (the wrapper around Journey,
 * Projects and About): it rises from a spring below the hero, runs down the
 * right margin, crosses the page between Projects and About, and comes to
 * rest in a pond in the left margin, before the riverside. Null when the
 * margins are too narrow for it.
 */
export function measure(root: HTMLElement): Layout | null {
  const sheet = offset(root.querySelector('.journey-map'), root)
  const about = root.querySelector<HTMLElement>('#about')
  const aboutBox = offset(about, root)
  const more = offset(root.querySelector('.projects-more'), root)
  if (!sheet || !aboutBox || !more || !about) return null
  const w = root.clientWidth
  const h = root.offsetHeight
  const left = sheet.x
  const right = sheet.x + sheet.w
  const margin = Math.min(left, w - right)
  if (margin < 96) return null

  const rw = clamp(margin * .34, 30, 60)
  const bw = clamp(margin * .17, 18, 36)
  const xR = right + (w - right) / 2
  const xL = left / 2
  const ampR = Math.max(0, (w - right - rw) / 2 - bw - 6)
  const ampL = Math.max(0, (left - rw) / 2 - bw - 6)
  const random = rng(Math.round(w) * 7 + 3)

  // Rise below the balloon invitation, which reaches into the right margin.
  const dock = offset(root.querySelector('.flight-dock'), root)
  const sourceY = Math.max(sheet.y - 30, dock ? dock.y + dock.h + rw * 1.2 : 0)
  const source: Basin = { x: xR + ampR * .25, y: sourceY, rx: rw * .95, ry: rw * .72 }

  // Cross in the open strip between the GitHub link and About.
  const aboutTop = aboutBox.y + parseFloat(getComputedStyle(about).paddingTop)
  const laneY = Math.round((more.y + more.h + aboutTop) / 2)

  const pondRx = clamp(margin * .4, 46, 86)
  const pond: Basin = { x: xL, y: h - 70 - pondRx * .72, rx: pondRx, ry: pondRx * .72 }

  const pts: Pt[] = [[source.x, source.y]]
  let y = source.y
  let side = random() < .5 ? 1 : -1
  const bendY = laneY - 150
  while (y + 300 < bendY) {
    y += 220 + random() * 90
    side = -side
    pts.push([xR + side * ampR * (.55 + random() * .45), y])
  }
  pts.push([xR, bendY])
  pts.push([xR - 10, laneY - 64])
  const east = right + 4
  const west = left - 4
  pts.push([east, laneY])
  const stretches = Math.max(2, Math.round((east - west) / 260))
  for (let k = 1; k < stretches; k++) pts.push([east - (east - west) * k / stretches, laneY + (k % 2 ? 4 : -4)])
  pts.push([west, laneY])
  pts.push([xL + 10, laneY + 64])
  y = laneY + 170
  pts.push([xL, y])
  side = 1
  const lastY = pond.y - pond.ry - 120
  while (y + 280 < lastY) {
    y += 220 + random() * 90
    side = -side
    pts.push([xL + side * ampL * (.55 + random() * .45), y])
  }
  pts.push([xL - ampL * .2, lastY])
  pts.push([pond.x, pond.y])

  const c = course(spline(pts, 6))
  const edge = wobble(Math.round(w) + 11)
  const half = c.pts.map((_, i) => rw / 2 + edge(c.len[i]) * .45)
  const v = [0]
  for (let i = 1; i < c.pts.length; i++) {
    const dx = c.pts[i][0] - c.pts[i - 1][0]
    const dy = c.pts[i][1] - c.pts[i - 1][1]
    v.push(v[i - 1] + Math.abs(dy) + SIDEWAYS * Math.abs(dx))
  }

  // Keep the flowers and stones off the cards, the text and the links.
  const blocked: Rect[] = [
    { x: left + 2, y: -1e4, w: right - left - 4, h: laneY - rw / 2 - bw * 1.6 + 1e4 },
    { x: left + 2, y: laneY + rw / 2 + bw * 1.6, w: right - left - 4, h: 1e5 },
    more,
  ]
  if (dock) blocked.push(dock)
  const decor: Decor[] = []
  const fits = (d: Decor, pad = 2) => {
    const box = footprint(d)
    if (blocked.some((r) => overlaps(box, r, pad))) return false
    // Flowers may run off the edge of the window, as they do in the hero.
    return box.x > -box.w * .35 && box.x + box.w < w + box.w * .35
  }
  const clumps: SpriteName[] = ['clump-a', 'clump-b', 'clump-c', 'clump-d', 'clump-e', 'clump-f', 'clump-g', 'clump-h', 'clump-i']
  const rocks: SpriteName[] = ['rock-a', 'rock-b', 'rock-c', 'rock-e', 'rock-f', 'rock-g', 'rock-h']
  const pick = <T, >(list: T[]) => list[Math.floor(random() * list.length)]
  const clumpWidth = () => bw * (1.75 + random() * .7)
  const rockWidth = (sprite: SpriteName) => rw * (SPRITES[sprite].w / 116) * (.75 + random() * .35)

  // Stones round the spring, and flowers behind them.
  const rim = (basin: Basin, angle: number, grow: number): Pt =>
    [basin.x + Math.cos(angle) * (basin.rx + grow), basin.y + Math.sin(angle) * (basin.ry + grow)]
  const ring = (basin: Basin, stones: number[], flowers: number[]) => {
    for (const a of flowers) {
      const [x, y] = rim(basin, a * Math.PI / 180, bw * .7)
      const d = { sprite: pick(clumps), x, y: y + bw * .5, w: clumpWidth(), sway: 1, phase: random() * 6 }
      if (fits(d)) decor.push(d)
    }
    for (const a of stones) {
      const sprite = pick(rocks.slice(0, 4))
      const [x, y] = rim(basin, a * Math.PI / 180, -3)
      const d = { sprite, x, y: y + 4, w: rockWidth(sprite) * 1.1, sway: 0, phase: 0 }
      if (fits(d, -2)) decor.push(d)
    }
  }
  ring(source, [-160, -115, -62, -18, 200], [-140, -40, 180, 0])
  ring(pond, [195, 150, 35, -10, 95], [170, 10, 120, 60, 220, -40])

  // Along the banks: flowers mostly, a stone at the water's edge now and then.
  const near = (x: number, y: number, b: Basin, pad: number) =>
    Math.hypot((x - b.x) / (b.rx + pad), (y - b.y) / (b.ry + pad)) < 1
  let s = 70
  const total = c.len[c.len.length - 1]
  let i = 0
  while (s < total - 60) {
    while (i < c.len.length - 1 && c.len[i] < s) i++
    const [x, y] = c.pts[i]
    const [nx, ny] = c.nrm[i]
    const sideways = random() < .5 ? 1 : -1
    const ox = nx * sideways
    const oy = ny * sideways
    const stone = random() < .3
    const sprite = stone ? pick(rocks) : pick(clumps)
    const width = stone ? rockWidth(sprite) : clumpWidth()
    const tall = width * SPRITES[sprite].h / SPRITES[sprite].w * SPRITES[sprite].anchor
    // Stand on the bank, far enough out that the sprite leans over the water only a little.
    const reach = stone
      ? half[i] - 2 + Math.max(0, oy) * tall * .55 + Math.abs(ox) * width * .25
      : half[i] + bw * .35 + Math.max(0, oy) * tall * .8 + Math.abs(ox) * width * .36
    const d = { sprite, x: x + ox * reach, y: y + oy * reach, w: width, sway: stone ? 0 : 1, phase: random() * 6 }
    if (!near(d.x, d.y, source, bw * 2) && !near(d.x, d.y, pond, bw * 2) && fits(d)) decor.push(d)
    s += 90 + random() * 110
  }
  // Paint from the back: what stands lower on the page overlaps what stands higher.
  decor.sort((a, b) => a.y - b.y)

  return { w, h, rw, bw, c, half, v, source, pond, decor }
}

/** The point on the course at index `i` plus `u` of the way to the next. */
export function at(c: Course, i: number, u: number): Pt {
  const a = c.pts[i]
  const b = c.pts[Math.min(c.pts.length - 1, i + 1)]
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]
}

/** Is a point (in root coordinates) on open water? */
export function wet(layout: Layout, x: number, y: number) {
  const inBasin = (b: Basin) => Math.hypot((x - b.x) / b.rx, (y - b.y) / b.ry) < .95
  if (inBasin(layout.source) || inBasin(layout.pond)) return true
  const { c, half } = layout
  // The course is sampled every few pixels, so a coarse scan with a fine finish is quick enough.
  for (let i = 0; i < c.pts.length; i += 6) {
    const [px, py] = c.pts[i]
    if (Math.abs(px - x) > 60 || Math.abs(py - y) > 60) continue
    for (let j = Math.max(0, i - 6); j < Math.min(c.pts.length, i + 6); j++) {
      if (Math.hypot(c.pts[j][0] - x, c.pts[j][1] - y) < half[j] - 2) return true
    }
  }
  return false
}
