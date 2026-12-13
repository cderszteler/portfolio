'use client'

import React, {useRef} from 'react'
import {sound} from './soundscape'

// A short brush through the branches shakes off a few petals. A tap
// stirs the whole bough. At night the same gesture wakes fireflies.
export function Blossoms({label}: {label: string}) {
  const previous = useRef({x: 0, y: 0, time: 0})

  function stir(e: React.MouseEvent<HTMLButtonElement>, tap: boolean) {
    const tree = e.currentTarget
    const last = previous.current
    if (!tap && (e.timeStamp - last.time < 150 || Math.hypot(e.clientX - last.x, e.clientY - last.y) < 34)) return
    previous.current = {x:e.clientX, y:e.clientY, time:e.timeStamp}

    if (tap) sound('seeds')
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (tap) tree.animate([{background:'#ffe59652'}, {background:'transparent'}], 480)
      return
    }
    const night = document.documentElement.dataset.theme === 'dark'
    const {left, top, width, height} = tree.getBoundingClientRect()
    const x = e.detail || !tap ? e.clientX - left : .5 * width
    const y = e.detail || !tap ? e.clientY - top : .5 * height
    let count = tap ? 21 : 3
    for (const petal of tree.children) {
      if (petal.getAnimations().length) continue
      const spread = tap ? (Math.random() - .5) * width * .5 : 0
      const drift = Math.min(370, width * 1.7) * (.24 + Math.random())
      const lift = (night ? -1 : 1) * (77 + Math.random() * 160)
      const flutter = Math.random() * 56 - 28
      const size = .55 + Math.random() * .85
      const keyframes = Array.from({length: 13}, (_, i) => {
        const t = i / 12
        const dx = x + spread - drift * t + flutter * Math.sin(t * 9)
        const dy = y + lift * t * t - (tap ? 50 + spread * .5 : 22) * Math.sin(t * 4) + flutter * Math.cos(t * 7)
        const turn = night ? '' : ` rotate(${flutter * 4 + 420 * t}deg) rotateX(${600 * t}deg)`
        return {
          opacity: Math.min(1, 10*t, 3*(1-t)) * (night ? .67 + .33 * Math.cos(t * 19) : 1),
          transform: `translate3d(${dx}px,${dy}px,0) scale(${size})${turn}`,
        }
      })
      petal.animate(keyframes, {duration: 1950 + Math.random() * 1550, delay: Math.random() * 220})
      if (--count === 0) break
    }
  }

  return (
    <button type="button" aria-label={label} className="blossom-tree"
      onClick={e => stir(e, true)} onPointerMove={e => { if (e.pointerType === 'mouse') stir(e, false) }}>
      {Array.from({length: 42}, (_, i) => <i key={i}/>)}
    </button>
  )
}
