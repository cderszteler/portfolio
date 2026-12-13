'use client'

import React, {useEffect, useRef} from 'react'

// All distances are in the coordinates of the 1983px wide painting.
// The origin is where the keel meets the water. The night print has a
// slightly different bow and waterline.
const dayHull = 'M-79-50L-26-39L1-73L23-42L74-54L48-2L-43 2L-54-3Z'
const nightHull = 'M-78-51L-24-41L3-74L29-44L76-55L48-2L-44 2L-55-3Z'
// Interpolate between texels so a crest can travel by fractions of a pixel.
function sampleAt(data: Uint8ClampedArray, stride: number, j: number, fx: number, fy: number) {
  const top = data[j] + fx * (data[j+4] - data[j])
  const bottom = data[j+stride] + fx * (data[j+stride+4] - data[j+stride])
  return top + fy * (bottom - top)
}

const clamp = (x: number) => Math.max(0, Math.min(1, x))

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
  const cx = (night ? 489 / 1254 : 775 / 1983) * image.naturalWidth
  const cy = (night ? 1143 / 1254 : 644 / 793) * image.naturalHeight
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
  const play = useRef<() => void>(() => {})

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
    <div className="river-window">
      <div className="river-paint">
        <canvas ref={surface} hidden aria-hidden="true"/>
        <button type="button" className="river-boat" aria-label={label} onClick={() => play.current()}/>
      </div>
    </div>
  )
}
