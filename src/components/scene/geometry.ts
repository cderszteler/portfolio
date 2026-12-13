/**
 * Small, deterministic helpers that draw the landscape. Everything here runs
 * on the server: the same seed always yields the same hills, trees and
 * flowers, so the markup is stable across renders and hydration.
 */

export type Fn = (x: number) => number

export const round = (n: number) => Math.round(n * 10) / 10

/** mulberry32: a tiny seeded PRNG. */
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Peak = {
  x: number
  /** Height above the base line. */
  h: number
  /** Width; `wl`/`wr` override it per side for lopsided summits. */
  w?: number
  wl?: number
  wr?: number
  /** Exponent of the bell curve: 2 is a soft summit, 4 a flat plateau. */
  p?: number
}

export type Wave = { a: number, l: number, ph?: number }

/** A ridge line made of bell-shaped summits plus gentle waves. */
export function ridge(base: number, peaks: Peak[] = [], waves: Wave[] = []): Fn {
  return (x) => {
    let y = base
    for (const peak of peaks) {
      const width = x < peak.x ? (peak.wl ?? peak.w ?? 100) : (peak.wr ?? peak.w ?? 100)
      const d = Math.abs(x - peak.x) / width
      y -= peak.h * Math.exp(-Math.pow(d, peak.p ?? 2))
    }
    for (const wave of waves) {
      y += wave.a * Math.sin((x / wave.l) * Math.PI * 2 + (wave.ph ?? 0))
    }
    return y
  }
}

/** A closed shape: the ridge on top, filled down to `bottom`. */
export function area(f: Fn, { from = -180, to = 1780, bottom = 1500, step = 8 } = {}) {
  let d = `M${from} ${bottom}`
  for (let x = from; x <= to; x += step) {
    d += `L${x} ${round(f(x))}`
  }
  return `${d}L${to} ${bottom}Z`
}

/** Just the ridge line, for rim light. */
export function line(f: Fn, { from = -180, to = 1780, step = 8 } = {}) {
  let d = ''
  for (let x = from; x <= to; x += step) {
    d += `${d ? 'L' : 'M'}${x} ${round(f(x))}`
  }
  return d
}

export type Point = [number, number]

/** Catmull-Rom spline through the points, sampled densely. */
export function spline(points: Point[], samples = 18): Point[] {
  const out: Point[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[Math.min(points.length - 1, i + 2)]
    for (let s = 0; s < samples; s++) {
      const t = s / samples
      const t2 = t * t
      const t3 = t2 * t
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ])
    }
  }
  out.push(points[points.length - 1])
  return out
}

/**
 * A ribbon (river, footpath) along a centre line whose width grows from
 * `w0` at the first point to `w1` at the last, which fakes perspective.
 */
export function ribbon(points: Point[], w0: number, w1: number, ease = 1.6) {
  const pts = spline(points)
  const left: Point[] = []
  const right: Point[] = []
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(pts.length - 1, i + 1)]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    const t = Math.pow(i / (pts.length - 1), ease)
    const w = (w0 + (w1 - w0) * t) / 2
    left.push([p[0] - (dy / len) * w, p[1] + (dx / len) * w])
    right.push([p[0] + (dy / len) * w, p[1] - (dx / len) * w])
  })
  const outline = [...left, ...right.reverse()]
  return `M${outline.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`
}

/** Point and angle at a fraction of a polyline, for placing things along it. */
export function along(points: Point[], t: number): Point {
  const pts = spline(points)
  const i = Math.min(pts.length - 1, Math.max(0, Math.round(t * (pts.length - 1))))
  return pts[i]
}

/** Right and left halves of a fir tree standing at (x, y). */
export function fir(x: number, y: number, h: number) {
  const w = h * 0.34
  const right: Point[] = [
    [0, -h], [0.42, -0.66], [0.2, -0.68], [0.7, -0.36], [0.42, -0.38], [1, -0.07], [0, -0.07],
  ].map(([px, py], i) => (i === 0 ? [x, y - h] : [x + px * w, y + py * h]))
  const left = right.map(([px, py]) => [2 * x - px, py] as Point)
  const toPath = (pts: Point[]) => `M${pts.map(([px, py]) => `${round(px)} ${round(py)}`).join('L')}Z`
  return {
    light: toPath(left),
    dark: toPath(right),
    trunk: `M${round(x - w * 0.09)} ${round(y - h * 0.08)}h${round(w * 0.18)}v${round(h * 0.09)}h${round(-w * 0.18)}Z`,
  }
}

export type Circle = { cx: number, cy: number, r: number }

/** A round, leafy tree: a trunk, a lumpy canopy and highlights on the sunny side. */
export function leafy(x: number, y: number, r: number, random: () => number) {
  const canopy: Circle[] = [
    { cx: x, cy: y - r * 1.55, r },
    { cx: x - r * 0.62, cy: y - r * 1.22, r: r * 0.7 },
    { cx: x + r * 0.62, cy: y - r * 1.25, r: r * 0.72 },
    { cx: x + (random() - 0.5) * r * 0.4, cy: y - r * 2.1, r: r * 0.68 },
  ]
  const light: Circle[] = [
    { cx: x - r * 0.32, cy: y - r * 1.95, r: r * 0.46 },
    { cx: x - r * 0.78, cy: y - r * 1.35, r: r * 0.32 },
    { cx: x + r * 0.15, cy: y - r * 1.55, r: r * 0.3 },
  ]
  return {
    canopy,
    light,
    trunk: `M${round(x - r * 0.11)} ${round(y)}L${round(x - r * 0.07)} ${round(y - r * 1.1)}L${round(x + r * 0.07)} ${round(y - r * 1.1)}L${round(x + r * 0.11)} ${round(y)}Z`,
  }
}

/** Many short blades of grass as one path, so a whole field is a single element. */
export function grass(
  random: () => number,
  count: number,
  place: () => Point,
  { height = 14, lean = 6, scaleWithY = true }: { height?: number, lean?: number, scaleWithY?: boolean } = {},
) {
  let d = ''
  for (let i = 0; i < count; i++) {
    const [x, y] = place()
    const s = scaleWithY ? 0.45 + Math.max(0, (y - 820) / 180) * 1.1 : 1
    const h = height * s * (0.6 + random() * 0.8)
    const bend = (random() - 0.35) * lean * s
    d += `M${round(x)} ${round(y)}q${round(bend * 0.3)} ${round(-h * 0.6)} ${round(bend)} ${round(-h)}`
  }
  return d
}
