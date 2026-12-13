'use client'

import React, {useEffect, useRef} from 'react'
import {useTheme} from '@teispace/next-themes'

/**
 * Hosts the landscape: eases the pointer position into `--mx`/`--my` for
 * parallax, tracks the visible scroll distance in `--depth`, and lets
 * a click on the sun or moon switch between day and night.
 */
export function SceneStage({ children, foreground, toDay, toNight }: {
  children: React.ReactNode
  foreground: React.ReactNode
  toDay: string
  toNight: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    const stage = ref.current
    if (!stage) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateDepth = () => {
      const { top, height } = stage.getBoundingClientRect()
      const depth = reduced.matches ? 0 : Math.max(0, Math.min(1, -top / height))
      stage.style.setProperty('--depth', depth.toFixed(4))
      stage.classList.toggle('scene-past-intro', depth >= .4)
    }
    const visibility = new IntersectionObserver(([entry]) => {
      stage.classList.toggle('scene-paused', !entry.isIntersecting)
      if (entry.isIntersecting) {
        updateDepth()
        window.addEventListener('scroll', updateDepth, { passive: true })
      } else {
        window.removeEventListener('scroll', updateDepth)
      }
    })
    visibility.observe(stage)

    reduced.addEventListener('change', updateDepth)
    window.addEventListener('resize', updateDepth)
    let target = [0, 0]
    let current = [0, 0]
    let frame = 0

    const tick = () => {
      current = current.map((value, i) => value + (target[i] - value) * 0.07)
      stage.style.setProperty('--mx', current[0].toFixed(4))
      stage.style.setProperty('--my', current[1].toFixed(4))
      const settled = current.every((value, i) => Math.abs(target[i] - value) < 0.0015)
      frame = settled ? 0 : requestAnimationFrame(tick)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || reduced.matches) return
      const rect = stage.getBoundingClientRect()
      if (rect.bottom < 0) return
      target = [
        Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2)),
        Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2)),
      ]
      if (!frame) frame = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      visibility.disconnect()
      reduced.removeEventListener('change', updateDepth)
      window.removeEventListener('resize', updateDepth)
      window.removeEventListener('scroll', updateDepth)
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={ref} className="scene">
      <div className="scene-landscape">
        <div className="scene-valley" aria-hidden="true">
          <div className="scene-day"/>
          <div className="scene-night"/>
        </div>
        <div className="scene-sky">
          <button
            type="button"
            className="scene-toggle"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          >
            <span className="sr-only dark:hidden">{toNight}</span>
            <span className="sr-only hidden dark:inline">{toDay}</span>
            <span aria-hidden="true" className="scene-orb scene-sun"/>
            <span aria-hidden="true" className="scene-orb scene-moon"/>
          </button>
        </div>
        <div className="scene-foreground">
          <div className="scene-meadow" aria-hidden="true"/>
          {foreground}
        </div>
      </div>
      {children}
    </div>
  )
}
