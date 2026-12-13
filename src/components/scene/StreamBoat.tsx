'use client'

import React, {useEffect, useRef} from 'react'

export function StreamBoat() {
  const boat = useRef<SVGGElement>(null)
  useEffect(() => {
    const hull = boat.current!
    const river = hull.ownerSVGElement!
    const course = river.querySelector<SVGPathElement>('#course')!
    const length = course.getTotalLength()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0

    function place() {
      frame = 0
      const {top, height} = river.getBoundingClientRect()
      if (!height) return
      const progress = (window.innerHeight - top) / (window.innerHeight + height)
      const t = reduced.matches ? .46 : .055 + .89 * Math.min(1, Math.max(0, progress))
      // Both the river and the hull are in SVG user units. This also keeps
      // the pivot on the keel when the viewport or browser zoom changes.
      const {x,y} = course.getPointAtLength(length * t)
      const ahead = course.getPointAtLength(length * t + 10)
      hull.setAttribute('transform', `translate(${x} ${y}) rotate(${(ahead.x - x) * .45})`)
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(place)
    }
    const resize = new ResizeObserver(update)
    resize.observe(river)
    resize.observe(document.body)
    window.addEventListener('scroll', update, {passive: true})
    window.addEventListener('resize', update)
    reduced.addEventListener('change', update)
    place()
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      reduced.removeEventListener('change', update)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <g ref={boat} className="paper-boat" transform="translate(81 381)">
      <g fill="none" stroke="#faffec" strokeLinecap="round">
        <path d="M-16-4C-39-1-18 6 0 5S35-1 16-4" opacity=".89"/>
        <path d="M-25-1Q-32 4-8 7M14 6Q29 4 26 0" opacity=".64"/>
      </g>
      <path fill="#fcf6cc" opacity=".42" d="M-14 3H12L9 7L17 10L4 9L10 14L-12 10L-7 7Z"/>
      <ellipse rx="18" ry="3.5" fill="#194866" opacity=".5"/>
      <g className="boat-hull" stroke="#86684e" strokeWidth=".65" strokeLinejoin="round">
        <path fill="#ecd9ba" d="M-22-15L0-12L22-15L12 0H-12Z"/>
        <path fill="#fffaf0" d="M-11-6L0-23L10-6Z"/>
        <path fill="#d5bba0" d="M0-23L0-5L10-6Z"/>
        <path fill="#fff7df" d="M-12 0L22-15L12 0Z"/>
        <path fill="#fffcef" d="M-22-15L12 0H-12Z"/>
        <path fill="#e7635f" stroke="none" d="M10-8C7-11 3-7 10-3Q17-10 10-8"/>
      </g>
    </g>
  )
}
