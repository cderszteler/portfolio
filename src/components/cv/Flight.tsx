import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useTheme } from '@teispace/next-themes'
import { Balloon } from './Balloon'
import type { TourLabels } from './CvTour'

type Props = {
  stops: { name: string, year: string }[]
  index: number
  select: (index: number) => void
  labels: TourLabels
}

// One parameter positions the balloon, the travelled path and every stop along the same route.
const altitude = (p: number) => 54 - 12 * Math.sin(Math.PI * p) - 6 * Math.sin(3 * Math.PI * p)
const route = Array.from({ length: 121 }, (_, i) => (i / 1.2) + ',' + altitude(i / 120)).join(' ')
const clamp = (p: number) => Math.max(0, Math.min(1, p))

export function Flight({ stops, index, select, labels }: Props) {
  const { resolvedTheme } = useTheme()
  const sky = useRef<HTMLDivElement>(null)
  const course = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const progress = useRef(0)
  const drag = useRef<{ id: number, x: number, from: number } | null>(null)
  const last = stops.length - 1
  const [preview, setPreview] = useState<number | null>(null)
  const caption = stops[preview ?? index]

  const paint = useCallback((p: number) => {
    progress.current = p
    const style = sky.current!.style
    style.setProperty('--flight-x', p * 100 + '%')
    style.setProperty('--flight-y', altitude(p) + '%')
    style.setProperty('--pan', (p - .5) * -14 + '%')
    const sun = resolvedTheme === 'dark' ? 1 - p : p
    style.setProperty('--night', String(clamp((sun - .44) * 2.4)))
    style.setProperty('--dusk', String(clamp(1 - Math.abs(sun - .53) * 3.1)))
    style.setProperty('--sun-x', (74 - sun * 26) + '%')
    style.setProperty('--sun-y', (16 + 138 * sun * sun) + '%')
    style.setProperty('--moon-y', (17 + 190 * (1 - sun) ** 2) + '%')
  }, [resolvedTheme])

  const flyTo = useCallback((destination: number) => {
    cancelAnimationFrame(frame.current)
    const from = progress.current
    const distance = destination / last - from
    if (!distance || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      paint(destination / last)
      return
    }
    const start = performance.now()
    const duration = 680 + 1150 * Math.abs(distance)
    function tick(now: number) {
      const t = clamp((now - start) / duration)
      paint(from + distance * t * t * (3 - 2 * t))
      if (t < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [last, paint])

  useEffect(() => {
    flyTo(index)
    return () => cancelAnimationFrame(frame.current)
  }, [index, flyTo])

  function land(next: number) {
    if (index === next) flyTo(index)
    else select(next)
  }
  function release(e: React.PointerEvent) {
    if (drag.current?.id !== e.pointerId) return
    const tap = Math.abs(drag.current.x - e.clientX) < 5
    drag.current = null
    setPreview(null)
    if (e.type === 'pointercancel') flyTo(index)
    else land(tap ? Math.min(index + 1, last) : Math.round(progress.current * last))
  }

  return (
    <div className="flight-sky" ref={sky}>
      <div className="flight-world" aria-hidden="true">
        <div className="flight-day" />
        <div className="flight-night" />
        <div className="flight-horizon" />
        <div className="flight-light">
          <div className="flight-sun" />
          <div className="flight-moon" />
        </div>
        <svg viewBox="0 0 120 65" className="flight-birds" fill="#374661">
          {[0, 1, 2].map(i => (
            <path key={i} transform={`translate(${i * 34 + 7} ${[6, 30, 15][i]}) rotate(-9) scale(${1 - i * .18})`}
              d="M0 7Q10 2 18 10Q23 1 37 3 26 5 18 15 11 8 0 7Z" />
          ))}
        </svg>
        <div className="flight-sparkles">
          {Array.from({ length: 32 }, (_, i) => <i key={i} style={{
            top: (66 + i * 23 % 34) + '%', left: (i * 47 % 100) + '%', animationDelay: -i * .73 + 's',
          }} />)}
        </div>
      </div>
      <div className="flight-course" ref={course}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="course-line">
          <polyline points={route} fill="none" vectorEffect="non-scaling-stroke" stroke="white" strokeLinecap="round" strokeWidth="3" strokeDasharray="1 9" />
          <polyline points={route} fill="none" vectorEffect="non-scaling-stroke" stroke="#ffda76" strokeLinecap="round" strokeWidth="3" style={{ clipPath: 'inset(-5% calc(100% - var(--flight-x)) -5% -5%)' }} />
        </svg>
        <nav aria-label={labels.title}>
          {stops.map(({ name, year }, i) => (
            <button type="button" className="flight-stop" key={i}
              aria-label={labels.jump + ' · ' + year + ' · ' + name} aria-current={i === index ? 'step' : undefined}
              style={{ left: 100 * i / last + '%', top: altitude(i / last) + '%' }} onClick={() => land(i)}>
              <span className="flight-dot" />
              <span className="stop-label">{name} · {year}</span>
            </button>
          ))}
        </nav>
        <button type="button" className="aerostat" aria-label={labels.drag}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return
            cancelAnimationFrame(frame.current)
            drag.current = { id: e.pointerId, x: e.clientX, from: progress.current }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={e => {
            if (drag.current?.id !== e.pointerId) return
            const position = clamp(drag.current.from + (e.clientX - drag.current.x) / course.current!.clientWidth)
            paint(position)
            setPreview(Math.round(position * last))
          }}
          onPointerUp={release} onPointerCancel={release}
          onClick={e => { if (e.detail === 0) land(Math.min(index + 1, last)) }}>
          <Balloon />
        </button>
      </div>
      <div className="flight-caption">
        <span>{caption.name} · {caption.year}</span>
        {index === 0 && preview === null && <small>{labels.hint}</small>}
      </div>
    </div>
  )
}
