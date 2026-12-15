'use client'

import {useEffect, useRef} from 'react'

type Petal = { x: number, y: number, vx: number, vy: number, rot: number, spin: number, flip: number, flipRate: number, size: number, z: number, tint: number }
type Fly = { x: number, y: number, vx: number, vy: number, heading: number, phase: number, rate: number, size: number, orbit: number }

const TINTS = ['#f2a7bd', '#ec8fac', '#f8c6d4', '#f09ab4']
const EDGES = ['#d9768f', '#cf6487', '#e59ab0', '#d67293']
const PETAL_PATH = 'M0 -.78L.2 -1C.72 -.82 .76 .38 0 1C-.76 .38 -.72 -.82 -.2 -1Z'
// A blush at the base of the petal, where it met the flower.
const VEIN_PATH = 'M0 1C-.34 .74 -.42 .36 -.2 .12C-.08 .3 .08 .3 .2 .12C.42 .36 .34 .74 0 1Z'

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))

/**
 * The air over the middle of the page: cherry petals by day, fireflies by night.
 * The pointer is the wind. Petals swerve from a quick hand, and fireflies
 * gather round a still one and scatter when it moves fast.
 */
export function Breeze() {
  const ref = useRef<HTMLCanvasElement>(null)

  // The air and light stay over the middle of the page, fading out towards the hero and the riverside.
  useEffect(() => {
    const zone = ref.current?.parentElement
    if (!zone) return
    // Set on the layers themselves: a variable on the section would restyle all of its content.
    const layers = [...zone.querySelectorAll<HTMLElement>(':scope > .breeze, :scope > .dapple, :scope > .evening')]
    let frame = 0
    let top = NaN
    let bottom = NaN
    const update = () => {
      frame = 0
      const box = zone.getBoundingClientRect()
      const t = clamp(Math.round(box.top), -400, innerHeight + 400)
      const b = clamp(Math.round(innerHeight - box.bottom), -400, innerHeight + 400)
      if (t === top && b === bottom) return
      top = t
      bottom = b
      for (const layer of layers) {
        layer.style.setProperty('--zone-top', `${t}px`)
        layer.style.setProperty('--zone-bottom', `${b}px`)
      }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    return () => {
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const canvas = ref.current
    const zone = canvas?.parentElement
    if (!canvas || !zone) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const PETAL = new Path2D(PETAL_PATH)
    const VEIN = new Path2D(VEIN_PATH)

    let w = 0
    let h = 0
    let dpr = 1
    const coarse = matchMedia('(pointer: coarse)').matches
    const petals: Petal[] = []
    const flies: Fly[] = []
    const random = Math.random

    const spawnPetal = (p: Partial<Petal> = {}, anywhere = false): Petal => {
      const z = .65 + random() * .6
      const fromTop = random() < .55
      return {
        x: anywhere ? random() * w : fromTop ? w * (.25 + random() * .8) : w + 20,
        y: anywhere ? random() * h : fromTop ? -20 : random() * h * .75,
        vx: -20 * z, vy: 24 * z,
        rot: random() * Math.PI * 2, spin: (random() - .5) * 1.6,
        flip: random() * Math.PI * 2, flipRate: 1.2 + random() * 2.4,
        size: (7 + random() * 5) * z, z, tint: Math.floor(random() * TINTS.length),
        ...p,
      }
    }
    const spawnFly = (i: number): Fly => ({
      x: random() * w, y: random() * h, vx: 0, vy: 0,
      heading: random() * Math.PI * 2, phase: random() * Math.PI * 2,
      rate: .6 + random() * 1.3, size: .7 + random() * .6, orbit: 46 + (i % 5) * 18 + random() * 14,
    })

    const glow = document.createElement('canvas')
    glow.width = glow.height = 64
    const g = glow.getContext('2d')!
    const radial = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    radial.addColorStop(0, 'rgba(255, 252, 214, 1)')
    radial.addColorStop(.16, 'rgba(240, 255, 170, .95)')
    radial.addColorStop(.42, 'rgba(205, 245, 120, .32)')
    radial.addColorStop(1, 'rgba(180, 230, 100, 0)')
    g.fillStyle = radial
    g.fillRect(0, 0, 64, 64)

    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1)
      w = innerWidth
      h = innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      const scale = coarse ? .55 : 1
      const petalCount = Math.round(clamp((w * h) / 42000, 12, 34) * scale)
      const flyCount = Math.round(clamp((w * h) / 42000, 12, 32) * scale)
      while (petals.length < petalCount) petals.push(spawnPetal({}, true))
      petals.length = petalCount
      while (flies.length < flyCount) flies.push(spawnFly(flies.length))
      flies.length = flyCount
    }

    // The pointer, and how fast it moves (px/s, smoothed).
    const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0, active: false }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const now = performance.now()
      const dt = Math.max(8, now - pointer.t) / 1000
      if (pointer.active) {
        pointer.vx = pointer.vx * .6 + ((event.clientX - pointer.x) / dt) * .4
        pointer.vy = pointer.vy * .6 + ((event.clientY - pointer.y) / dt) * .4
      }
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.t = now
      pointer.active = true
    }
    const onLeave = () => { pointer.active = false }

    // Scrolling carries everything up with the page, at a little less than its speed.
    let lastScroll = scrollY
    const onScroll = () => {
      const dy = scrollY - lastScroll
      lastScroll = scrollY
      for (const p of petals) p.y -= dy * .35 * p.z
      for (const f of flies) f.y -= dy * .55
    }

    let night = document.documentElement.dataset.theme === 'dark'
    let mix = night ? 1 : 0
    const theme = new MutationObserver(() => { night = document.documentElement.dataset.theme === 'dark' })
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    let frame = 0
    let last = 0
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const dt = Math.min(.05, (now - (last || now)) / 1000)
      last = now
      const t = now / 1000
      mix = clamp(mix + (night ? dt : -dt) / 1.2, 0, 1)
      // The pointer's speed fades once it rests.
      if (now - pointer.t > 60) {
        pointer.vx *= Math.pow(.02, dt)
        pointer.vy *= Math.pow(.02, dt)
      }
      const speed = Math.hypot(pointer.vx, pointer.vy)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      if (mix < 1) {
        const wind = 22 + 14 * Math.sin(t * .21) + 7 * Math.sin(t * .57 + 1)
        ctx.globalCompositeOperation = 'source-over'
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i]
          const sway = Math.sin(t * .9 + i * 1.7)
          const tx = -wind * p.z + sway * 9
          const ty = (24 + 9 * Math.sin(t * .7 + i)) * p.z
          const drag = Math.min(1, dt * 1.1)
          p.vx += (tx - p.vx) * drag
          p.vy += (ty - p.vy) * drag
          if (pointer.active && speed > 40) {
            const dx = p.x - pointer.x
            const dy = p.y - pointer.y
            const d = Math.hypot(dx, dy)
            if (d < 170) {
              const f = (1 - d / 170) ** 2
              p.vx += (pointer.vx * .05 + (dx / (d || 1)) * 30) * f
              p.vy += (pointer.vy * .05 + (dy / (d || 1)) * 30) * f
              p.spin += (random() - .5) * f * 2
            }
          }
          p.spin *= Math.pow(.6, dt)
          p.x += p.vx * dt
          p.y += p.vy * dt
          p.rot += (p.spin + p.vx * .004) * dt
          p.flip += p.flipRate * dt * (1 + Math.min(2, Math.hypot(p.vx, p.vy) / 120))
          if (p.x < -30 || p.y > h + 30 || p.y < -60 || p.x > w + 60) petals[i] = spawnPetal()

          const squash = Math.cos(p.flip)
          ctx.globalAlpha = (1 - mix) * (.7 + .3 * Math.abs(squash))
          ctx.fillStyle = TINTS[p.tint]
          ctx.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr)
          ctx.rotate(p.rot)
          ctx.scale(p.size, p.size * (.25 + .75 * Math.abs(squash)))
          ctx.fill(PETAL)
          ctx.globalAlpha *= .5
          ctx.fillStyle = EDGES[p.tint]
          ctx.fill(VEIN)
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }

      if (mix > 0) {
        ctx.globalCompositeOperation = 'lighter'
        const calm = speed < 90
        for (let i = 0; i < flies.length; i++) {
          const f = flies[i]
          f.heading += (random() - .5) * dt * 3
          let ax = Math.cos(f.heading) * 16
          let ay = Math.sin(f.heading) * 12 - 2
          if (pointer.active) {
            const dx = pointer.x - f.x
            const dy = pointer.y - f.y
            const d = Math.hypot(dx, dy)
            if (calm && d < 340) {
              // Drift in to circle a resting pointer.
              const a = t * .35 * (i % 2 ? 1 : -1) + i
              const ox = pointer.x + Math.cos(a) * f.orbit - f.x
              const oy = pointer.y + Math.sin(a) * f.orbit * .7 - f.y
              ax += ox * .9
              ay += oy * .9
            } else if (!calm && d < 200) {
              const push = (1 - d / 200) * speed * .9
              ax -= (dx / (d || 1)) * push
              ay -= (dy / (d || 1)) * push
            }
          }
          f.vx = (f.vx + ax * dt) * Math.pow(.25, dt)
          f.vy = (f.vy + ay * dt) * Math.pow(.25, dt)
          f.x += f.vx * dt
          f.y += f.vy * dt
          if (f.x < -20) f.x = w + 20
          if (f.x > w + 20) f.x = -20
          if (f.y < -20) f.y = h + 20
          if (f.y > h + 20) f.y = -20
          f.phase += f.rate * dt
          const pulse = Math.max(0, Math.sin(f.phase)) ** 3
          ctx.globalAlpha = mix * (.12 + .88 * pulse)
          const s = (12 + 18 * pulse) * f.size
          ctx.drawImage(glow, f.x - s, f.y - s, s * 2, s * 2)
        }
      }
      ctx.globalAlpha = 1
    }

    const start = () => { if (!frame && !document.hidden) { last = 0; frame = requestAnimationFrame(tick) } }
    const stop = () => { cancelAnimationFrame(frame); frame = 0 }
    let visible = false
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else { stop(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height) }
    })
    seen.observe(zone)
    const onVisibility = () => { if (document.hidden) stop(); else if (visible) start() }

    resize()
    addEventListener('resize', resize)
    addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      seen.disconnect()
      theme.disconnect()
      removeEventListener('resize', resize)
      removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={ref} className="breeze" aria-hidden="true"/>
}
