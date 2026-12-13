'use client'

import {sound} from './soundscape'
import React, {useRef} from 'react'
import {rng} from './geometry'

function Daisy({x, y, size}: {x: number, y: number, size: number}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(18) scale(${size} ${size * .74})`}>
      {Array.from({length: 15}, (_, i) => (
        <path key={i} transform={`rotate(${i * 24}) scale(1 ${1 - i % 3 * .05})`}
          d="M0 0C-7-11-7-32 0-29C6-32 6-9 0 0" fill="url(#porcelain)" stroke="#948165" strokeWidth=".45"/>
      ))}
      <ellipse rx="9" ry="8" fill="url(#pollen)"/>
    </g>
  )
}

// Deterministic distances keep the same seed attached to its stem across hydration.
const random = rng(563)
const seeds = Array.from({length: 54}, (_, i) => ({
  angle: (i * 137.508) % 360,
  radius: .53 + random() * .51,
  drift: 75 + random() * 190,
  lift: -50 - random() * 175,
  delay: random() * 480,
}))

export function Wildflowers({wish}: {wish: string}) {
  const plant = useRef<HTMLButtonElement>(null)

  function scatter() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tufts = plant.current!.querySelectorAll<SVGGElement>('.seed')
    if (tufts[0].getAnimations().length) return
    sound('seeds')
    tufts.forEach((tuft, i) => {
      const {drift, lift, angle, delay} = seeds[i]
      tuft.animate([
        {transform: 'none', opacity: 1},
        {transform: `translate(${drift * .32}px,${lift * .6}px) rotate(${-angle + 22}deg)`, opacity: 1, offset: .28},
        {transform: `translate(${drift}px,${lift}px) rotate(${-angle + 72}deg)`, opacity: 0, offset: .8},
        {transform: 'none', opacity: 0, offset: .81},
        {transform: 'none', opacity: 1},
      ], {duration: 3100, delay, easing: 'ease-out'})
    })
  }

  return (
    <button className="wildflowers" ref={plant} type="button" onClick={scatter} aria-label={wish}>
      <span className="font-hand">{wish}</span>
      <svg viewBox="0 0 200 416" overflow="visible" aria-hidden="true">
        <defs>
          <linearGradient id="leaf-green" x2="1" y2=".15">
            <stop stopColor="#365a43"/><stop offset=".55" stopColor="#829342"/><stop offset="1" stopColor="#c7bb56"/>
          </linearGradient>
          <linearGradient id="porcelain" x2="0" y2="1">
            <stop stopColor="#fffefa"/><stop offset=".5" stopColor="#fff9dc"/><stop offset="1" stopColor="#c8ad8e"/>
          </linearGradient>
          <radialGradient id="pollen" cx=".64" cy=".18" r=".85">
            <stop stopColor="#ffec8e"/><stop offset=".6" stopColor="#eaa431"/><stop offset="1" stopColor="#a05323"/>
          </radialGradient>
          <radialGradient id="poppy" cx=".48" cy=".83" r=".86">
            <stop stopColor="#6c2623"/><stop offset=".38" stopColor="#cb3725"/><stop offset=".85" stopColor="#fa6540"/><stop offset="1" stopColor="#ffa766"/>
          </radialGradient>
          <path id="lance" d="M0 0Q-9-42 15-81Q20-45 0 0" fill="url(#leaf-green)"/>
          <g id="parachute">
            <path d="M0-7V-37m0 4-6-6m6 6-3-8m3 8 2-9m-2 9 6-7" stroke="currentColor" strokeWidth=".84" fill="none"/>
            <ellipse cy="-9" rx="1.1" ry="3" fill="#af823e"/>
          </g>
        </defs>
        <g className="stems">
          <g stroke="url(#leaf-green)" fill="none" strokeWidth="2.7">
            <path d="M-20 376Q75 284 66 73M-8 382Q87 308 141 177M-21 407Q97 301 32 218M-26 376Q80 251 8 114"/>
            <path d="M-24 409Q12 338 106 277M-20 389Q41 309 167 295"/>
          </g>
          <g transform="translate(8 114) rotate(-29)">
            <path d="M0 3Q-16-6-6-19Q1-27 9-17Q15-4 0 3" fill="url(#poppy)"/>
            <path d="M0 5Q-13-2-10-16L1-3 10-14Q10-3 0 5" fill="url(#leaf-green)"/>
          </g>
          <use href="#lance" transform="translate(37 296) rotate(-26) scale(1.2)"/>
          <use href="#lance" transform="translate(1 356) rotate(42) scale(1.3)"/>
          <use href="#lance" transform="translate(78 285) rotate(48) scale(.76)"/>
          <use href="#lance" transform="translate(93 267) rotate(-16) scale(.75)"/>
          <use href="#lance" transform="translate(16 347) rotate(-22)"/>
          <path d="M-15 389Q36 293 188 314Q81 311-15 389M-10 375Q82 211 23 158Q66 232-10 375" fill="url(#leaf-green)"/>
          <g transform="translate(66 73)" className="dandelion">
            <circle r="8" fill="url(#pollen)"/>
            {seeds.map(({angle, radius}) => (
              <g key={angle} className="seed">
                <use href="#parachute" transform={`rotate(${angle}) scale(${radius})`}/>
              </g>
            ))}
          </g>
          <Daisy x={32} y={218} size={1.14}/>
          <Daisy x={106} y={277} size={.9}/>
          <Daisy x={167} y={295} size={.49}/>
          <g transform="translate(140 175) rotate(17)">
            <path d="M0 0C-16 1-37-15-33-27Q-28-34-16-29Q-10-43 2-36Q15-40 20-29Q39-32 36-22Q32-2 0 0" fill="url(#poppy)"/>
            <path d="M-17-29Q-17-9-2-3M19-28Q14-8 7-6" stroke="#ffe39b" opacity=".5" fill="none"/>
            <ellipse cy="-10" rx="10" ry="6" fill="#502532"/>
            <circle className="poppy" cy="-12" r="5.5" fill="url(#pollen)"/>
            <path d="M-28-15Q-18-20-7-10Q7-4 21-16L30-14Q25 3-1 4Q-17 4-28-15" fill="url(#poppy)"/>
          </g>
        </g>
      </svg>
    </button>
  )
}
