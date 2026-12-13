'use client'

import React, {useEffect, useRef, useState} from 'react'
import {SpeakerXMarkIcon} from '@heroicons/react/20/solid'
import {openSoundscape} from './soundscape'

export function Ambience({silent, playing, label}: {silent: string, playing: string, label: string}) {
  const close = useRef<(() => void) | null>(null)
  const home = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const [away, setAway] = useState(false)

  useEffect(() => {
    if (!window.AudioContext) {
      home.current!.hidden = true
      return
    }
    const observer = new IntersectionObserver(([entry]) => setAway(entry.boundingClientRect.bottom <= 0))
    observer.observe(home.current!)
    return () => {
      observer.disconnect()
      close.current?.()
    }
  }, [])

  function toggle() {
    if (close.current) {
      close.current()
      close.current = null
    } else {
      close.current = openSoundscape()
    }
    setOn(!!close.current)
  }

  return (
    <div ref={home} className="sound-bank">
      <button type="button" className="glass glass-frosted sound-toggle"
        data-away={away && on || undefined} onClick={toggle} aria-label={label} aria-pressed={on}>
        <span className="glass-layer"/>
        {on ? <span className="sound-meter" aria-hidden="true"><i/><i/><i/><i/><i/></span> :
          <SpeakerXMarkIcon className="size-5"/>}
        <span>{on ? playing : silent}</span>
      </button>
    </div>
  )
}
