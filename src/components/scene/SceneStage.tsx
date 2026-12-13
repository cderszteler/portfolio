'use client'

import React, {useEffect, useRef} from 'react'
import {useTheme} from '@teispace/next-themes'

/**
 * Hosts the landscape: eases the pointer position into `--mx`/`--my` for
 * parallax, pauses the scene's animations while it is off screen, and lets
 * a click on the sun or moon switch between day and night.
 */
export function SceneStage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    const stage = ref.current
    if (!stage) return

    const visibility = new IntersectionObserver(([entry]) => {
      stage.classList.toggle('scene-paused', !entry.isIntersecting)
    })
    visibility.observe(stage)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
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
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  const onClick = (event: React.MouseEvent) => {
    if ((event.target as Element).closest('[data-scene-toggle]')) {
      setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
    }
  }

  return (
    // The sun and moon are a playful extra; the real theme switch lives in the header.
    <div ref={ref} className="scene" onClick={onClick}>
      {children}
    </div>
  )
}
