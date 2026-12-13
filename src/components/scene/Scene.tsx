import React from 'react'
import {rng} from './geometry'
import {SceneStage} from './SceneStage'

/** Swallows banking over the valley. */
function Swallows() {
  return (
    <svg aria-hidden="true" className="scene-swallows" viewBox="0 0 128 60">
      <defs>
        <g id="swallow">
          <path d="M0 0Q-3-11-25-14Q-12-10-9 0Q-13 6-20 12Q-5 9 0 0Z" fill="#405269"/>
          <path d="M5 0Q1-5-8-2L-24-3L-13 0L-24 5Q-4 1 1 2Z" fill="#24374f"/>
          <path d="M1 1L-6 1L-10 3Z" fill="#fff1cb"/>
        </g>
      </defs>
      <use href="#swallow" transform="translate(35 20) rotate(-8)"/>
      <use href="#swallow" transform="translate(90 40) rotate(-16) scale(.78)"/>
      <use href="#swallow" transform="translate(124 11) rotate(8) scale(.48)"/>
    </svg>
  )
}

function Drifters() {
  const random = rng(123)
  return (
    <div aria-hidden="true" className="scene-drifters">
      {Array.from({ length: 40 }, (_, i) => {
        const petal = i < 14
        return (
          <i key={i} className={petal ? 'scene-petal' : 'scene-fly'} style={{
            left: (petal ? 86 + random() * 14 : random() * 100) + '%',
            top: (petal ? 52 + random() * 23 : 76 + random() * 24) + '%',
            animationDuration: (petal ? 9 : 4) + random() * 5 + 's',
            animationDelay: -random() * 14 + 's',
          }}/>
        )
      })}
    </div>
  )
}

type Sign = { label: string, href: string }

function Signpost({ signs }: { signs: Sign[] }) {
  return (
    <div className="scene-signpost">
      {signs.map(({ href, label }) => (
        <a key={href} href={href}>{label}</a>
      ))}
    </div>
  )
}

export function Scene({ signs, toDay, toNight, children }: {
  signs: Sign[]
  toDay: string
  toNight: string
  children: React.ReactNode
}) {
  return (
    <SceneStage toDay={toDay} toNight={toNight} signpost={<Signpost signs={signs}/>}>
      <Swallows/>
      <div className="scene-copy">{children}</div>
      <Drifters/>
    </SceneStage>
  )
}
