import {rng} from '@/components/scene/geometry'

export type Pt = [number, number]
export type Rect = { x: number, y: number, w: number, h: number }

/** Catmull-Rom through the control points, sampled about every `step` px. */
export function spline(points: Pt[], step = 10): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step))
    for (let s = 0; s < n; s++) {
      const t = s / n
      const t2 = t * t
      const t3 = t2 * t
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  out.push(points[points.length - 1])
  return out
}

/** A few octaves of sines: a smooth, repeatable wobble along a distance. */
export function wobble(seed: number) {
  const random = rng(seed)
  const octaves = [[9, .7], [23, 1.6], [57, 2.8], [140, 4.4]].map(([wave, amp]) => ({
    k: 1 / (wave * (.8 + random() * .4)),
    amp,
    phase: random() * Math.PI * 2,
  }))
  return (s: number) => octaves.reduce((sum, o) => sum + o.amp * Math.sin(s * o.k + o.phase), 0)
}

export type Course = { pts: Pt[], len: number[], nrm: Pt[] }

export function course(pts: Pt[]): Course {
  const len = [0]
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const nrm = pts.map((_, i): Pt => {
    const a = pts[Math.max(0, i - 2)]
    const b = pts[Math.min(pts.length - 1, i + 2)]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const d = Math.hypot(dx, dy) || 1
    return [-dy / d, dx / d]
  })
  return { pts, len, nrm }
}

/** Where along the course is `v`, the scroll-mapped distance? */
export function locate(c: Course, v: number[], target: number) {
  let lo = 0
  let hi = v.length - 1
  if (target <= v[0]) return { i: 0, u: 0 }
  if (target >= v[hi]) return { i: hi - 1, u: 1 }
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (v[mid] <= target) lo = mid
    else hi = mid
  }
  return { i: lo, u: (target - v[lo]) / (v[hi] - v[lo] || 1) }
}
