import React from 'react'
import {rng} from '@/components/scene/geometry'

type Leaf = { x: number, y: number, rx: number, ry: number, a: number }

/** Clusters of leaves, thicker towards the edges where the trees stand. */
function canopy(seed: number, count: number): Leaf[] {
  const random = rng(seed)
  const leaves: Leaf[] = []
  for (let c = 0; c < count; c++) {
    const edge = random() < .78
    const cx = edge ? (random() < .5 ? random() * 380 : 1600 - random() * 380) : 380 + random() * 840
    const cy = random() * 1000
    const spread = 60 + random() * 120
    for (let k = 0; k < 7 + random() * 9; k++) {
      leaves.push({
        x: Math.round(cx + (random() - .5) * spread * 2),
        y: Math.round(cy + (random() - .5) * spread * 1.6),
        rx: Math.round(14 + random() * 26),
        ry: Math.round(7 + random() * 12),
        a: Math.round(random() * 180),
      })
    }
  }
  return leaves
}

const near = canopy(91, 14)
const far = canopy(17, 10)

/**
 * The light under the trees. By day, leaf shadows sway over the ground;
 * by night the same canopy lets through soft patches of moonlight.
 * It sits behind the content, so the cards seem to float above it.
 */
export function Dapple() {
  return (
    <div className="dapple" aria-hidden="true">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="dapple-soft" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="9"/>
          </filter>
        </defs>
        <g filter="url(#dapple-soft)">
          {far.map((l, i) => <ellipse key={i} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} transform={`rotate(${l.a} ${l.x} ${l.y})`}/>)}
        </g>
      </svg>
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <g filter="url(#dapple-soft)">
          {near.map((l, i) => <ellipse key={i} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} transform={`rotate(${l.a} ${l.x} ${l.y})`}/>)}
        </g>
      </svg>
    </div>
  )
}

/** The light warms towards evening, or deepens towards midnight, as you scroll down. */
export function Evening() {
  return <div className="evening" aria-hidden="true"/>
}
