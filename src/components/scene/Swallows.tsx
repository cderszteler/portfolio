'use client'

import React, {useEffect, useRef} from 'react'

const birds = [
  {x: 36, y: 27, size: 1, rate: 3.9, phase: 0},
  {x: 98, y: 54, size: .81, rate: 4.35, phase: 2},
  {x: 132, y: 16, size: .62, rate: 4.1, phase: 4.5},
]

// Body coordinates: nose along X, down along Y, wing span along Z.
// The wrist lags the shoulder. During the recovery stroke the tips fold back.
function wing(side: number, beat: number, bank: number, power: number) {
  const arm = bank * side + power * Math.sin(beat) * .93 - .12
  const hand = bank * side + power * Math.sin(beat - .82) * 1.17 + .12
  const fold = power * Math.max(0, -Math.cos(beat))
  const wristY = 12 * Math.sin(arm)
  const wristZ = side * 12 * Math.cos(arm)
  const tipY = wristY + (14 - fold * 5) * Math.sin(hand)
  const tipZ = wristZ + side * (14 - fold * 5) * Math.cos(hand)
  const project = (x: number, y: number, z: number) => {
    const perspective = 110 / (110 - z)
    return [(x + .29 * z) * perspective, y * perspective]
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
    function soar(now: number) {
      const t = now / 1000
      birds.forEach(({x, y, size, rate, phase}, i) => {
        const bird = parts[i]
        const beat = t * rate * 2 * Math.PI + phase
        const arc = t * 1.6 + phase
        const power = Math.min(1, Math.max(0, .84 + Math.sin(arc * 1.15) * 1.26))
        const bank = .45 + .32 * Math.sin(arc * .7)
        const bob = Math.sin(arc) * 7 - power * Math.sin(beat - .55) * 1.3
        bird.group.setAttribute('transform', `translate(${x + 5 * Math.sin(arc * .57)} ${y + bob}) rotate(${9 * Math.cos(arc)}) scale(${size})`)
        bird.far.setAttribute('d', wing(-1, beat, bank, power))
        bird.near.setAttribute('d', wing(1, beat, bank, power))
      })
      frame = requestAnimationFrame(soar)
    }
    function update() {
      cancelAnimationFrame(frame)
      if (visible && !reduced.matches) frame = requestAnimationFrame(soar)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(svg)
    reduced.addEventListener('change', update)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      reduced.removeEventListener('change', update)
    }
  }, [])

  return (
    <svg ref={flock} aria-hidden="true" className={className} viewBox="0 0 152 80" overflow="visible" fill="#253653">
      {birds.map(({x, y, size}) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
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
