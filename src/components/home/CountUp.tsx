'use client'

import React, {useEffect, useRef, useState} from "react";

/** Counts from `from` to `to` once the number scrolls into view. */
export function CountUp({ from, to, decimals = 0, suffix = '', locale, duration = 1400 }: {
  from: number
  to: number
  decimals?: number
  suffix?: string
  locale: string
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState(to)

  useEffect(() => {
    const element = ref.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setValue(from)
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = (time: number) => {
        const t = Math.min(1, (time - start) / duration)
        const eased = 1 - Math.pow(1 - t, 4)
        setValue(from + (to - from) * eased)
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [from, to, duration])

  const text = new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)

  return <span ref={ref} className="tabular-nums">{text}{suffix}</span>
}
