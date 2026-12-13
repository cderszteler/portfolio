'use client'

import React, {useEffect, useRef} from 'react'

const birds = [
  {lag: .055, height: -.023, size: 1, rate: 3.9, phase: 0},
  {lag: .012, height: .018, size: .81, rate: 4.35, phase: 2},
  {lag: -.024, height: -.015, size: .65, rate: 4.1, phase: 4.5},
]

// Dip below the introduction, then climb back over the hill. On narrow
// screens the strip of open sky is above the headline instead.
function altitude(x: number, mobile: boolean, tour: boolean) {
  if (tour) return .21 + .055 * Math.sin(7 * x - 1)
  if (mobile) return .129 + .011 * Math.sin(8 * x - 1)
  return .305 + .272 / (1 + ((x - .5) / .314) ** 8)
}

// Body coordinates: nose along X, down along Y, wing span along Z.
// The wrist lags the shoulder. During the recovery stroke the tips fold back.
function wing(side: number, beat: number, bank: number, power: number) {
  const arm = bank * side + power * Math.sin(beat) * .86 - .17
  const hand = bank * side + power * Math.sin(beat - .87) * 1.05 + .04
  const fold = power * Math.max(0, -Math.cos(beat))
  const wristY = 12 * Math.sin(arm)
  const wristZ = side * 12 * Math.cos(arm)
  const tipY = wristY + (14 - fold * 5) * Math.sin(hand)
  const tipZ = wristZ + side * (14 - fold * 5) * Math.cos(hand)
  const project = (x: number, y: number, z: number) => {
    const perspective = 110 / (110 - z)
    return [(x + .23 * z) * perspective, (y + .11 * z) * perspective]
  }
  const [x, y] = project(4 - 5 * fold, wristY, wristZ)
  const [u, v] = project(-11 - 8 * fold, tipY, tipZ)
  return `M4 0 Q${x + 2} ${y * .65} ${x} ${y}
    Q${x - 2} ${.46 * y + .54 * v} ${u} ${v}
    Q${x - 9} ${.68 * y + .32 * v} ${x - 8} ${y}
    Q${x - 7} ${y * .42} -6 1Z`
}

export function Swallows({className}: {className: string}) {
  const flock = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = flock.current!
    const parts = Array.from(svg.querySelectorAll('g'), group => ({
      group, far: group.firstElementChild!, near: group.lastElementChild!,
    }))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let frame = 0
    const tour = svg.classList.contains('flight-birds')
    let width = svg.clientWidth
    let height = svg.clientHeight
    let elapsed = 0
    let last = 0
    function paint() {
      if (!width || !height) return
      const mobile = width < 950 || width / height < 1.06
      const t = reduced.matches ? 0 : elapsed
      const progress = (t / (mobile ? 12 : 20) + (tour ? .53 : .22)) % 1
      const scale = Math.min(1.28, Math.max(.68, width / 1470))
      birds.forEach(({lag, height: offset, size, rate, phase}, i) => {
        const bird = parts[i]
        const beat = t * rate * 2 * Math.PI + phase + .55 * Math.sin(t * 3 + phase)
        const cycle = t * 1.83 + phase
        const x = progress * 1.42 - .21 - lag + .012 * Math.sin(cycle * .44)
        const path = (u: number) => altitude(u, mobile, tour) + (mobile ? .005 : .01) * Math.sin(u * 23 + phase)
        const slope = (path(x + .006) - path(x - .006)) * height / (.012 * width)
        const turn = (path(x + .05) + path(x - .05) - 2 * path(x)) * 8
        // Tuck the wings on the recovery stroke, coast on descents and
        // take shorter rests while climbing. Roll into the bend.
        const effort = .63 - slope * .65 + .91 * Math.sin(cycle)
        const power = Math.min(1, Math.max(0, effort))
        const bank = .43 + .2 * Math.sin(cycle * .63) + turn
        const bob = power * Math.sin(beat - .55) * 1.1
        const depth = .79 + .23 * Math.cos(8 * x + phase * .18 - 1)
        const y = path(x) * height + offset * depth * Math.min(height, width) - bob
        const pitch = Math.atan(slope) * 150 / Math.PI - 4 + bob
        bird.group.setAttribute('transform', `translate(${x * width} ${y}) rotate(${pitch}) scale(${size * scale * depth})`)
        bird.far.setAttribute('d', wing(-1, beat, bank, power))
        bird.near.setAttribute('d', wing(1, beat, bank, power))
      })
    }
    function soar(now: number) {
      elapsed += Math.min(.08, (now - last) / 1000)
      last = now
      paint()
      frame = requestAnimationFrame(soar)
    }
    function update() {
      cancelAnimationFrame(frame)
      last = performance.now()
      paint()
      if (visible && !reduced.matches) frame = requestAnimationFrame(soar)
    }
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width
      height = entry.contentRect.height
      paint()
    })
    resize.observe(svg)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(svg)
    reduced.addEventListener('change', update)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      reduced.removeEventListener('change', update)
    }
  }, [])

  return (
    <svg ref={flock} aria-hidden="true" className={className} width="100%" height="100%" fill="#253653">
      {birds.map(({phase}) => (
        <g key={phase} transform="translate(-80 0)">
          <path d={wing(-1, 0, .58, 0)} fill="#455875"/>
          <path d="M12 0 8-1Q6-6-3-3L-12-1.5-24-5-14 0-23 6-12 2Q1 5 8 1Z"/>
          <path d="M6 1Q2 6-9 2L0 1Z" fill="#fff1d6"/>
          <path d="M8 0 5 2 3 0Z" fill="#cc704e"/>
          <path d={wing(1, 0, .58, 0)}/>
        </g>
      ))}
    </svg>
  )
}
