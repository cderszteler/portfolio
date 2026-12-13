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
      <svg aria-hidden="true" className="scene-butterfly" viewBox="-24 -21 48 42">
        <defs>
          <linearGradient id="wing" x1="0" y1="1" x2=".8" y2="0">
            <stop stopColor="#252c58"/><stop offset=".35" stopColor="#577ee3"/>
            <stop offset=".76" stopColor="#88ebff"/><stop offset="1" stopColor="#304887"/>
          </linearGradient>
        </defs>
        {[-1, 1].map(side => (
          <g key={side} transform={`scale(${side} 1)`}>
            <g className="wing">
              <path d="M0 1C6-11 21-24 22-16Q23-3 14 1C23 6 14 18 9 15Q2 14 0 1" fill="url(#wing)" stroke="#28253b" strokeWidth="2.4"/>
              <path d="M0 1 14 1M1 1 18-12M2 2 11 12" stroke="#21386a" strokeWidth="1" opacity=".6"/>
              <path d="M17-15l2 4-4-1ZM10 10l4-2-2 4Z" fill="#fff5d9"/>
            </g>
            <path d="M0-3Q0-10 6-13" fill="none" stroke="#342b38"/>
          </g>
        ))}
        <ellipse rx="1.7" ry="7" fill="#342b38"/>
      </svg>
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
