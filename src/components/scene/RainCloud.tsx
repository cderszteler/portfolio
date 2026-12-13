'use client'

import React, {useState} from 'react'
import {sound} from './soundscape'
import './garden.css'

export function RainCloud({label, children}: {label: string, children: React.ReactNode}) {
  const [showers, setShowers] = useState(0)
  const [wet, setWet] = useState(false)

  function water() {
    if (wet) return
    sound('water')
    setShowers(n => n + 1)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setWet(true)
  }

  return (
    <button type="button" className="margin-bonsai" aria-label={label} onClick={water}
      data-wet={wet || undefined} data-grown={showers > 0 || undefined} data-bloom={showers > 1 || undefined}>
      {children}
      <svg viewBox="0 0 248 254" aria-hidden="true" className="shower" overflow="visible">
        <defs>
          <radialGradient id="raincloud" cx=".36" cy=".16" r=".85">
            <stop stopColor="#fffff1"/><stop offset=".56" stopColor="#dcebf9"/><stop offset="1" stopColor="#8daacc"/>
          </radialGradient>
          <path id="drop" d="M0-10Q7 0 1 3Q-6 4 0-10" fill="#88d3e6" stroke="#538eb1"/>
        </defs>
        {wet && (
          <g key={showers}>
            {Array.from({length: 32}, (_, i) => (
              <use key={i} href="#drop" x={65 + i * 71 % 141} y="-18"
                style={{animationDelay: .18 + (i * 117 % 1100) / 1000 + 's'}}/>
            ))}
          </g>
        )}
        <g className="rain-cloud" onAnimationEnd={() => setWet(false)}>
          <path d="M54-18C28-20 31-52 59-48C57-63 76-76 90-69C104-106 158-94 160-66Q191-75 194-50C222-47 217-16 195-17Q125-13 54-18" fill="url(#raincloud)" stroke="#90acbb" strokeWidth="1.5"/>
          <path d="M90-55Q103-100 145-79Q122-108 90-70Q74-76 64-59Q81-69 90-55M126-39Q160-58 175-28Q146-42 126-39" fill="#fffdf1" opacity=".83"/>
        </g>
      </svg>
    </button>
  )
}
