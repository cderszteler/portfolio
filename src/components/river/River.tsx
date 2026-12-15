'use client'

import React, {useEffect, useRef} from 'react'
import {locate} from './geometry'
import {type Layout, at, measure, wet} from './layout'
import {type Boat, MAX_RIPPLES, Painter, type Ripple, type Theme} from './painter'

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))

/**
 * The boat drifts after your reading at the pace of the current: never faster
 * than DRIFT px/s, gathering and losing speed over seconds rather than frames.
 */
const DRIFT = 38
/** Seconds the boat takes to reach most of a new speed. */
const INERTIA = 2.4
/** How far ahead (px of course) the boat starts to slow down. */
const EASE = 90

async function textures(theme: Theme) {
  const names = ['water', 'shallows', 'sprites'] as const
  const images = await Promise.all(names.map(async (name) => {
    const image = new Image()
    image.decoding = 'async'
    image.src = `/scene/brook/${name}-${theme}.webp`
    await image.decode()
    return image
  }))
  return Object.fromEntries(names.map((name, i) => [name, images[i]])) as Record<typeof names[number], HTMLImageElement>
}

/**
 * A brook painted from the same scenes as the hero and the riverside: it
 * rises from a spring in the left margin and settles in a pond before the
 * riverside. The paper boat drifts down it after you as you read, the water
 * rings under the pointer and the flowers lean away from it.
 */
export function River() {
  const host = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = host.current
    const canvas = canvasRef.current
    const root = element?.parentElement
    if (!element || !canvas || !root) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

    let layout: Layout | null = null
    let painter: Painter | null = null
    let loading = false
    let frame = 0
    let visible = false
    let disposed = false
    let top = NaN
    let height = 0
    const theme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'night' : 'day')
    let night = theme() === 'night' ? 1 : 0

    const ripples: Ripple[] = []
    const pointer = { x: -1e4, y: -1e4, presence: 0, seen: 0, lastX: -1e4, lastY: -1e4, lastT: 0 }
    const boat = { v: NaN, vel: 0, angle: 0, spin: 0, wake: 0 }
    let spring = 0
    let clock = 0
    let last = 0

    const size = () => {
      if (!layout) return
      height = Math.round(Math.min(innerHeight * 1.5, layout.h + innerHeight))
      let dpr = Math.min(2, devicePixelRatio || 1)
      if (layout.w * height * dpr * dpr > 6e6) dpr = Math.sqrt(6e6 / (layout.w * height))
      canvas.width = Math.round(layout.w * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${layout.w}px`
      canvas.style.height = `${height}px`
      top = NaN
    }

    /** Distance along the course where it passes the height `y` (root coordinates). */
    const along = (y: number) => {
      if (!layout) return 0
      const { c, v } = layout
      const end = c.pts.length - 1
      let k = 0
      while (k < end && c.pts[k][1] < y) k++
      if (k === 0) return v[0]
      const y0 = c.pts[k - 1][1]
      const y1 = c.pts[k][1]
      return v[k - 1] + (v[k] - v[k - 1]) * clamp((y - y0) / Math.max(1e-3, y1 - y0), 0, 1)
    }

    const steer = (dt: number, rootTop: number, now: number): Boat | null => {
      if (!layout) return null
      const { c, v, rw, pond } = layout
      const end = c.pts.length - 1
      // It heads for the line you are reading, a little below the middle of the window.
      const target = reduced ? v[end] : along(innerHeight * .6 - rootTop)
      if (Number.isNaN(boat.v)) boat.v = target
      // Left far behind, out of sight? Slip in at the edge of the window and drift from there.
      const here = locate(c, v, boat.v)
      const boatY = at(c, here.i, here.u)[1] + rootTop
      if (!reduced && Math.abs(target - boat.v) > innerHeight * .3) {
        if (boatY < -60) {
          boat.v = along(-rootTop - 30)
          boat.vel = DRIFT * .5
        } else if (boatY > innerHeight + 60) {
          boat.v = along(innerHeight - rootTop + 30)
          boat.vel = -DRIFT * .5
        }
      }
      if (!reduced) {
        const gap = target - boat.v
        const want = Math.sign(gap) * DRIFT * Math.min(1, Math.abs(gap) / EASE)
        boat.vel += (want - boat.vel) * (1 - Math.exp(-dt / INERTIA))
        boat.v = clamp(boat.v + boat.vel * dt, 0, v[end])
      }
      const { i, u } = locate(c, v, boat.v)
      let [x, y] = at(c, i, u)
      const ahead = c.pts[Math.min(end, i + 6)]
      const behind = c.pts[Math.max(0, i - 6)]
      const heading = ahead[0] - behind[0]
      // In the pond it drifts in a slow loop.
      const calm = clamp(1 - Math.hypot((x - pond.x) / pond.rx, (y - pond.y) / pond.ry), 0, 1)
      x += Math.sin(clock * .23) * pond.rx * .32 * calm
      y += Math.sin(clock * .31 + 1) * pond.ry * .22 * calm
      y += Math.sin(clock * 1.1) * 1
      // Lean into the turns and against the speed, on a spring of its own.
      const lean = clamp(Math.sign(heading) * Math.min(1, Math.abs(heading) / 30) * boat.vel / DRIFT * .06, -.08, .08)
      const wantAngle = lean + Math.sin(clock * .8) * .03
      boat.spin += ((wantAngle - boat.angle) * 6 - boat.spin * 4.5) * dt
      boat.angle += boat.spin * dt
      if (!reduced && Math.abs(boat.vel) > DRIFT * .4 && now - boat.wake > 1300) {
        boat.wake = now
        ripples.push({ x, y: y + 2, t: clock, k: .14 })
      }
      return { x, y, angle: boat.angle, w: rw * 1.05 }
    }

    const draw = (now: number) => {
      if (!painter || !layout) return
      const dt = Math.min(.05, (now - (last || now)) / 1000)
      last = now
      if (!reduced) clock += dt
      const rootTop = root.getBoundingClientRect().top
      const nextTop = Math.round(clamp(-rootTop - innerHeight * .25, -innerHeight, layout.h - height * .5))
      if (nextTop !== top) {
        top = nextTop
        canvas.style.transform = `translate3d(0, ${top}px, 0)`
      }
      night = reduced ? (theme() === 'night' ? 1 : 0) : clamp(night + (theme() === 'night' ? dt : -dt) * 1.4, 0, 1)
      pointer.presence = clamp(pointer.presence + (now - pointer.seen < 1400 ? dt * 3 : -dt * 1.5), 0, 1)
      if (!reduced && clock - spring > 1.9) {
        spring = clock
        ripples.push({ x: layout.source.x, y: layout.source.y, t: clock, k: .4 })
      }
      while (ripples.length && clock - ripples[0].t > 2.6) ripples.shift()
      if (ripples.length > MAX_RIPPLES) ripples.splice(0, ripples.length - MAX_RIPPLES)
      painter.render({
        time: reduced ? 3.3 : clock,
        top,
        height,
        night,
        ripples,
        pointer: [pointer.x, pointer.y, pointer.presence],
        boat: steer(dt, rootTop, now),
      })
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      draw(now)
    }
    const start = () => {
      if (reduced || frame || !visible || document.hidden || !painter || !layout) return
      last = 0
      frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    const ensurePainter = async () => {
      if (painter || loading || !layout) return
      loading = true
      try {
        const next = new Painter(canvas)
        const first = theme()
        next.setTheme(first, await textures(first))
        if (disposed) return next.dispose()
        painter = next
        if (layout) painter.setLayout(layout)
        draw(performance.now())
        canvas.dataset.ready = ''
        start()
        // The other theme can wait until the page has settled.
        setTimeout(async () => {
          const other: Theme = first === 'day' ? 'night' : 'day'
          const images = await textures(other).catch(() => null)
          if (images && painter && !disposed) painter.setTheme(other, images)
        }, 1200)
      } catch {
        // No WebGL2, or the textures failed: the brook simply stays away.
      } finally {
        loading = false
      }
    }

    const relayout = () => {
      const next = measure(root)
      if (!next) {
        layout = null
        element.style.display = 'none'
        stop()
        return
      }
      element.style.display = ''
      const changed = !layout || layout.w !== next.w || layout.h !== next.h || layout.source.y !== next.source.y
      if (!changed) return
      layout = next
      size()
      if (painter) {
        painter.setLayout(layout)
        start()
      } else void ensurePainter()
      boat.v = NaN
      draw(performance.now())
    }

    const local = (event: PointerEvent) => {
      const box = root.getBoundingClientRect()
      return [event.clientX - box.left, event.clientY - box.top] as const
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !layout) return
      const [x, y] = local(event)
      const now = performance.now()
      pointer.x = x
      pointer.y = y
      pointer.seen = now
      if (reduced || now - pointer.lastT < 70 || Math.hypot(x - pointer.lastX, y - pointer.lastY) < 22 || !wet(layout, x, y)) return
      pointer.lastX = x
      pointer.lastY = y
      pointer.lastT = now
      ripples.push({ x, y, t: clock, k: .55 })
    }
    const onDown = (event: PointerEvent) => {
      if (!layout || reduced) return
      const [x, y] = local(event)
      if (!wet(layout, x, y)) return
      ripples.push({ x, y, t: clock, k: 1 }, { x, y, t: clock + .15, k: .7 }, { x, y, t: clock + .3, k: .45 })
      // A splash rocks the boat.
      boat.spin += (Math.random() - .5) * .8
    }
    const onScroll = () => { if (reduced) requestAnimationFrame(draw) }
    // If the GPU drops the context, start over once it is back.
    const onLost = (event: Event) => {
      event.preventDefault()
      stop()
      painter = null
      delete canvas.dataset.ready
    }
    const onRestored = () => { void ensurePainter() }
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', onRestored)
    const onVisibility = () => { if (document.hidden) stop(); else start() }

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    }, { rootMargin: '25% 0px' })
    seen.observe(root)
    let pending = 0
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(() => { pending = 0; relayout() })
    }
    const resized = new ResizeObserver(schedule)
    resized.observe(root)
    document.fonts?.ready.then(schedule)
    const themeWatch = new MutationObserver(() => { if (reduced) requestAnimationFrame(draw) })
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    relayout()

    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('pointerdown', onDown, { passive: true })
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', schedule)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      disposed = true
      stop()
      cancelAnimationFrame(pending)
      seen.disconnect()
      resized.disconnect()
      themeWatch.disconnect()
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', schedule)
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      painter?.dispose()
    }
  }, [])

  return (
    <div ref={host} className="brook" aria-hidden="true">
      <canvas ref={canvasRef}/>
    </div>
  )
}
