'use client'

import React, {useEffect, useRef} from 'react'
import {rng} from './geometry'

// All distances are in the coordinates of the 1983px wide painting.
// The origin is where the keel meets the water. The night print has a
// slightly different bow and waterline.
const dayHull = 'M-79-50L-26-39L1-73L23-42L74-54L48-2L-43 2L-54-3Z'
const nightHull = 'M-80-51L-24-41L0-74L23-43L74-55L48-2L-44 2L-55-3Z'
// Interpolate between texels so a crest can travel by fractions of a pixel.
function sampleAt(data: Uint8ClampedArray, stride: number, j: number, fx: number, fy: number) {
  const top = data[j] + fx * (data[j+4] - data[j])
  const bottom = data[j+stride] + fx * (data[j+stride+4] - data[j+stride])
  return top + fy * (bottom - top)
}

const clamp = (x: number) => Math.max(0, Math.min(1, x))

// Petals blow off the cherry tree on the right by day; fireflies rise from both banks at night.
const random = rng(311)
const drifters = Array.from({length: 26}, (_, i) => {
  const petal = i < 12
  const left = i % 2 === 0
  return {
    petal,
    left: (petal ? 72 + random() * 26 : left ? random() * 24 : 76 + random() * 24) + '%',
    top: (petal ? 4 + random() * 40 : 52 + random() * 42) + '%',
    duration: (petal ? 10 : 4) + random() * 5 + 's',
    delay: -random() * 14 + 's',
  }
})

/**
 * Moves the riverside like the hero: as it scrolls into view the near banks
 * draw back to the sides and the far shore rises into place (`--approach`
 * runs from 1 to 0), and the planes shift against each other with the pointer.
 */
function useDepth(view: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const pane = view.current
    const stage = pane?.closest<HTMLElement>('.riverside')
    if (!pane || !stage) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const approach = () => {
      const {top, height} = pane.getBoundingClientRect()
      const seen = reduced.matches ? 1 : clamp((innerHeight - top) / (height * .92))
      stage.style.setProperty('--approach', (1 - seen).toFixed(4))
    }
    let target = [0, 0]
    let current = [0, 0]
    let frame = 0
    const tick = () => {
      current = current.map((value, i) => value + (target[i] - value) * .06)
      stage.style.setProperty('--mx', current[0].toFixed(4))
      stage.style.setProperty('--my', current[1].toFixed(4))
      const settled = current.every((value, i) => Math.abs(target[i] - value) < .0015)
      frame = settled ? 0 : requestAnimationFrame(tick)
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || reduced.matches) return
      const rect = pane.getBoundingClientRect()
      target = [
        Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - .5) * 2)),
        Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - .5) * 2)),
      ]
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const visibility = new IntersectionObserver(([entry]) => {
      stage.classList.toggle('river-paused', !entry.isIntersecting)
      if (entry.isIntersecting) {
        approach()
        addEventListener('scroll', approach, {passive: true})
        addEventListener('pointermove', onMove, {passive: true})
      } else {
        removeEventListener('scroll', approach)
        removeEventListener('pointermove', onMove)
      }
    })
    visibility.observe(pane)
    approach()
    reduced.addEventListener('change', approach)
    addEventListener('resize', approach)
    return () => {
      visibility.disconnect()
      reduced.removeEventListener('change', approach)
      removeEventListener('resize', approach)
      removeEventListener('scroll', approach)
      removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [view])
}

function wake(canvas: HTMLCanvasElement, image: HTMLImageElement, rings: HTMLImageElement, night: boolean) {
  const scale = Math.min(1.5, Math.max(1, canvas.clientWidth * window.devicePixelRatio / 800))
  const w = canvas.width = Math.round(800 * scale)
  const h = canvas.height = Math.round(216 * scale)
  const ctx = canvas.getContext('2d')!
  const source = document.createElement('canvas')
  source.width = w
  source.height = h
  const paint = source.getContext('2d')!
  // The resting scene has no rings. Sample highlights from the original
  // painting separately, so the wavefronts only exist during the impulse.
  paint.drawImage(rings, 0, 0, w, h)
  const highlights = paint.getImageData(0, 0, w, h).data
  const ratio = image.naturalWidth / 1983
  const cx = 775 * ratio
  const cy = (night ? 1807 : 644) * ratio
  paint.drawImage(image, cx - ratio * 400, cy - ratio * 108, ratio * 800, ratio * 216, 0, 0, w, h)

  // Pull the water surrounding the hull inwards, about a point inside
  // the hull. Only a few pixels of this undercoat show as the boat rolls.
  const hull = new Path2D(night ? nightHull : dayHull)
  ctx.drawImage(source, 0, 0)
  ctx.setTransform(w / 800, 0, 0, h / 216, w / 2, h / 2)
  const undercoat = ctx.createPattern(source, 'no-repeat')!
  undercoat.setTransform(new DOMMatrix().translate(0, -21).scale(.67).translate(-400, -87).scale(800 / w, 216 / h))
  ctx.fillStyle = ctx.strokeStyle = undercoat
  ctx.lineWidth = 4
  ctx.lineJoin = 'round'
  ctx.fill(hull)
  ctx.stroke(hull)

  const frame = ctx.getImageData(0, 0, w, h)
  const water = frame.data.slice()
  const points: number[] = []
  // Viewed almost edge-on, a circular ripple projects to a narrow ellipse.
  // Cache the radial directions and exclude the foreground rocks.
  for (let row = 0; row < h; row++) {
    const y = (row - h / 2) / scale
    for (let col = 0; col < w; col++) {
      const x = (col - w / 2) / scale
      const r = Math.hypot(x, y / .152)
      if (r < 36 || r > 365 || (x < -202 && y > 23)) continue
      const fade = clamp((365 - r) / 60) * clamp((r - 36) / 40)
        * clamp((x + 202) / 50 + (23 - y) / 24)
      points.push(row * w + col, r, x / r * scale, y / r * scale, fade)
    }
  }

  // Carry the actual painted highlights and troughs outwards. High-pass
  // samples preserve their broken brush edges without copying the skyline
  // or the boat's reflection into the new rings.
  const band = Math.round(3 * scale) * w * 4
  const sky = night ? [26, 38, 57] : [54, 46, 30]
  function render(t: number) {
    const travel = 118 * t - 7 * t * t
    const energy = clamp(t * 4) * clamp((3.2 - t) / 1.3)
    const roll = Math.sin(t * 8.5) * Math.exp(-1.55 * t)
    const heave = Math.sin(t * 10.3) * Math.exp(-1.8 * t)
    const output = frame.data
    output.set(water)
    for (let k = 0; k < points.length; k += 5) {
      const r = points[k+1]
      const radius = r - travel
      if (radius < -30 || radius > 265) continue
      const x = points[k+2], y = points[k+3]
      const amount = energy * points[k+4] * clamp((radius + 30) / 100) * clamp((236 - radius) / 73)
      const i = points[k] * 4
      // The changing surface normal refracts the reflection under the stern.
      const phase = radius * .174
      const slope = Math.sin(phase) * amount * 1.65
      // Where the old boat reflection hides the ring texture, continue
      // the crest with the sky colour reflected by the same wave normal.
      const crest = clamp(Math.cos(phase)) ** 6 * amount * clamp((radius - 32) / 60)
        * clamp(1.4 - Math.abs(x) / scale) * (1 - travel / 320)
      const dx = x * slope, dy = y * slope * 6
      const sx = -x * travel, sy = -y * travel
      const reflected = i + 4 * (Math.floor(dx) + w * Math.floor(dy))
      const sample = i + 4 * (Math.floor(sx) + w * Math.floor(sy))
      const light = .93 * amount * clamp((Math.abs(x) * radius / scale - 80) / 40)
        * Math.sqrt(Math.max(0, radius) / r)
      for (let c = 0; c < 3; c++) {
        const j = sample + c
        const glint = sampleAt(highlights, 4*w, j, sx - Math.floor(sx), sy - Math.floor(sy))
          - (highlights[j-band] + highlights[j+band]) / 2
        output[i+c] = sampleAt(water, 4*w, reflected+c, dx - Math.floor(dx), dy - Math.floor(dy))
          + glint * light + crest * sky[c]
      }
    }
    ctx.putImageData(frame, 0, 0)
    ctx.save()
    ctx.translate(2.2 * roll, 3.8 * heave)
    ctx.rotate(.077 * roll)
    ctx.clip(hull)
    ctx.drawImage(source, -400, -108, 800, 216)
    ctx.restore()
  }
  return render
}

export function RiverBoat({label}: {label: string}) {
  const surface = useRef<HTMLCanvasElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const play = useRef<() => void>(() => {})
  useDepth(view)

  useEffect(() => {
    const canvas = surface.current!
    const paint = canvas.parentElement!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let animation = 0
    let pending: HTMLImageElement | null = null

    function stop() {
      cancelAnimationFrame(animation)
      pending = null
      canvas.hidden = true
      canvas.width = 0
    }

    play.current = async () => {
      stop()
      if (reduced.matches) {
        canvas.nextElementSibling?.animate([{outline: '2px solid #ffefbf'}, {outline: '2px solid transparent'}], 500)
        return
      }
      const url = getComputedStyle(paint).backgroundImage.match(/url\(["']?([^"')]+)/)?.[1]
      if (!url) return
      const image = new Image()
      pending = image
      image.src = url
      const night = url.includes('night')
      const rings = new Image()
      rings.src = night ? '/scene/wake-night.webp' : '/scene/wake-day.webp'
      try { await Promise.all([image.decode(), rings.decode()]) } catch { return }
      if (pending !== image) return
      canvas.hidden = false
      const render = wake(canvas, image, rings, night)
      const start = performance.now()
      function tick(now: number) {
        const t = Math.max(0, (now - start) / 1000)
        if (t >= 3.2) return stop()
        render(t)
        canvas.style.opacity = String(clamp(t * 18) * clamp((3.2 - t) * 4))
        animation = requestAnimationFrame(tick)
      }
      tick(start)
    }

    const theme = new MutationObserver(stop)
    theme.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']})
    reduced.addEventListener('change', stop)
    return () => {
      theme.disconnect()
      reduced.removeEventListener('change', stop)
      stop()
    }
  }, [])

  return (
    <div className="river-window" ref={view}>
      <div className="river-paint river-far">
        <canvas ref={surface} hidden aria-hidden="true"/>
        <button type="button" className="river-boat" aria-label={label} onClick={() => play.current()}/>
      </div>
      <div className="river-paint river-near river-near-left" aria-hidden="true"/>
      <div className="river-paint river-near river-near-right" aria-hidden="true"/>
      <div className="river-drifters" aria-hidden="true">
        {drifters.map(({petal, left, top, duration, delay}, i) => (
          <i key={i} className={petal ? 'scene-petal' : 'scene-fly'} style={{left, top, animationDuration: duration, animationDelay: delay}}/>
        ))}
      </div>
    </div>
  )
}
