'use client'

import React, {useEffect, useRef} from 'react'

const clamp = (t: number) => Math.max(0, Math.min(1, t))
const smooth = (t: number) => t * t * (3 - 2 * t)

/** Draw each half on its own plane. The two hinges meet along the thorax. */
function Wings({left}: {left: boolean}) {
  return (
    <svg viewBox="0 0 50 84" className={left ? 'wing-left' : 'wing-right'} aria-hidden="true">
      <g transform={left ? 'translate(50 0) scale(-1 1)' : undefined} stroke="#342433">
        <path d="M1 44Q25 33 37 52Q41 61 34 65Q35 72 28 71Q21 79 17 73Q4 78 1 51Z" fill="url(#hindwing)" strokeWidth="3"/>
        <path d="M2 47C5 34 14 16 42 5C51 3 49 32 40 41Q39 49 30 50L2 47Z" fill="url(#forewing)" strokeWidth="2"/>
        <path d="M2 45Q13 22 43 8L35 18 40 21 29 24 33 27 21 30Z" fill="#332338"/>
        <path d="M4 46Q18 34 40 42M4 46Q11 35 30 24M4 46Q21 51 24 72M4 46Q18 58 34 63M5 47 15 69" strokeOpacity=".52" fill="none"/>
        <g stroke="none" fill="#fff3ce">
          <ellipse cx="32" cy="15" rx="4" ry="2.3" transform="rotate(-32 32 15)"/>
          <circle cx="42" cy="11" r="2.4"/><circle cx="43" cy="18" r="1.7"/>
          <circle cx="23" cy="24" r="1.7"/><circle cx="36" cy="37" r="2"/>
          <path d="M3 41 18 22 9 38 4 45Z"/>
        </g>
        {[12, 22, 31].map((x,i) => (
          <circle key={x} cx={x} cy={[68, 66, 60][i]} r={i === 1 ? 4.4 : 2.8} fill="#9fe0ee" strokeWidth="2.4"/>
        ))}
      </g>
    </svg>
  )
}

export function Butterfly() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const bug = ref.current!
    const hero = bug.parentElement!
    const sign = hero.querySelector('.scene-signpost')!
    const meadow = document.querySelector('.wildflowers')
    const poppy = meadow?.querySelector('.poppy')
    const sunflower = document.querySelector('.cv-card h3 svg')
    if (!sunflower || !poppy || !meadow) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let launch = -Infinity
    let frame = 0
    let previous = 0
    let position = 0
    let visible = false
    let phase = 0

    const takeOff = () => {
      const now = performance.now()
      if (now - launch >= 2900) launch = now
    }

    function fly(now: number) {
      const {top, height, width} = hero.getBoundingClientRect()
      const perch = sign.getBoundingClientRect()
      const bloom = poppy!.getBoundingClientRect()
      const end = bloom.width ? bloom : sunflower!.getBoundingClientRect()
      const dt = Math.min(.06, (now - previous) / 1000)
      previous = now
      const travel = clamp((-top / height - .06) / .91)
      // Ease into a landing even after an instantaneous anchor jump.
      position += (travel - position) * (1 - Math.exp(-dt * 11))
      if (Math.abs(travel - position) < .001) position = travel
      const t = position
      const time = now / 1000
      const hop = clamp((now - launch) / 2900)
      const lift = Math.sin(hop * Math.PI)
      const airborne = (t > 0 && t < 1) || hop < 1
      const air = Math.min(1, lift + Math.sin(t * Math.PI) * 3)
      const startX = perch.left + perch.width / 2
      const startY = perch.top - top - 4
      const finishX = end.left + end.width / 2
      const finishY = end.top - top + end.height * .25 - 6
      // Cross over the open footpath first, then descend beside the cards.
      const across = smooth(clamp(t / .79))
      const descent = smooth(clamp((t - .61) / .39))
      const x = startX + (finishX - startX) * across + air * 12 * Math.sin(time * 4.2)
        + lift * Math.min(92, width * .15) * Math.cos(hop * 4.6) * (t > .5 ? -1 : 1)
      const y = startY + (height - startY) * smooth(clamp(t / .64))
        + (finishY - height) * descent - lift * 79 + air * (9 * Math.cos(time * 5) - 28)
      const heading = 25 - 93 * air + air * Math.sin(time * 3.7) * 29
      phase += dt * (airborne ? 32 + Math.sin(time * 5) * 4 : 2.4)
      const stroke = airborne ? 24 + Math.sin(phase) * 48 : 44 + Math.sin(phase) * 19
      bug.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) perspective(140px) rotateZ(${heading}deg) rotateX(34deg) rotateY(${air * 28 * Math.sin(time * 4)}deg) scale(${.91 + air * .37})`
      bug.style.setProperty('--stroke', stroke + 'deg')
      frame = requestAnimationFrame(fly)
    }

    function update() {
      cancelAnimationFrame(frame)
      if (visible && !reduced.matches) frame = requestAnimationFrame(fly)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    }, {rootMargin: '600px 0px 0px'})
    observer.observe(hero)
    const triggers = [sign, meadow, sunflower]
    for (const el of triggers) {
      el.addEventListener('pointerenter', takeOff)
      el.addEventListener('focusin', takeOff)
    }
    reduced.addEventListener('change', update)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      reduced.removeEventListener('change', update)
      for (const el of triggers) {
        el.removeEventListener('pointerenter', takeOff)
        el.removeEventListener('focusin', takeOff)
      }
    }
  }, [])

  return (
    <div ref={ref} className="scene-butterfly" aria-hidden="true">
      <Wings left/>
      <svg viewBox="0 0 100 84">
        <defs>
          <radialGradient id="forewing" cx=".13" cy=".79" r=".83">
            <stop stopColor="#513339"/><stop offset=".35" stopColor="var(--wing-inner)"/>
            <stop offset=".73" stopColor="var(--wing-tip)"/><stop offset=".9" stopColor="#282335"/>
          </radialGradient>
          <radialGradient id="hindwing" cx=".24" cy=".18" r=".8">
            <stop stopColor="#292035"/><stop offset=".6" stopColor="var(--wing-tip)"/>
            <stop offset="1" stopColor="#442736"/>
          </radialGradient>
        </defs>
        <path d="M50 37Q47 26 41 21M50 37Q53 26 59 21" fill="none" stroke="#302333" strokeWidth="2"/>
        <ellipse cx="50" cy="49" rx="4.2" ry="17" fill="#362431"/>
        <ellipse cx="50" cy="42" rx="1.4" ry="7" fill="#e3b58d"/>
      </svg>
      <Wings left={false}/>
    </div>
  )
}
