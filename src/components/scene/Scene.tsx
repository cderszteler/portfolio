import React from 'react'
import {rng} from './geometry'
import {SceneStage} from './SceneStage'
import {Swallows} from './Swallows'
import {Blossoms} from './Blossoms'
import {SkyPlay} from './SkyPlay'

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

export function Scene({ signs, toDay, toNight, kite, lamp, branches, children }: {
  signs: Sign[]
  toDay: string
  toNight: string
  kite: string
  lamp: string
  branches: string
  children: React.ReactNode
}) {
  return (
    <SceneStage toDay={toDay} toNight={toNight} foreground={<><Blossoms label={branches}/><Signpost signs={signs}/></>}>
      <Swallows className="scene-swallows"/>
      <SkyPlay kite={kite} lamp={lamp}/>
      <div className="scene-copy">{children}</div>
      <Drifters/>
    </SceneStage>
  )
}
