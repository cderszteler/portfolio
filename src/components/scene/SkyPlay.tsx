'use client'

import React, {useEffect, useRef} from 'react'
import {sound} from './soundscape'
import './sky.css'

function Kite() {
  return (
    <svg className="silk" aria-hidden="true" viewBox="-50 -50 100 100" overflow="visible">
      <defs>
        <linearGradient id="kite-twine" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="-200" y2="370">
          <stop stopColor="#735345" stopOpacity=".68"/><stop offset="1" stopColor="#735345" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id="poppy-silk" x2=".28" y2="1">
          <stop stopColor="#ffb354"/><stop offset=".37" stopColor="#f55b39"/>
          <stop offset=".8" stopColor="#ca3544"/><stop offset="1" stopColor="#983549"/>
        </linearGradient>
        <linearGradient id="sun-silk" x2=".3" y2="1">
          <stop stopColor="#fff9cb"/><stop offset=".5" stopColor="#ffd27c"/><stop offset="1" stopColor="#ed7e38"/>
        </linearGradient>
        <path id="bow" d="M0 0Q-10 -8 -15 -5L-13 6Q-7 6 0 1Q9 7 13 5L15 -6Q8 -6 0 0" stroke="#9b493a" strokeWidth=".55"/>
      </defs>
      <path className="line" fill="none" stroke="url(#kite-twine)" strokeWidth=".86"/>
      <path className="tail" fill="none" stroke="#a94735" strokeWidth="1.6"/>
      {[0,1,2,3].map(i => <use key={i} href="#bow" fill={i % 2 ? 'url(#sun-silk)' : 'url(#poppy-silk)'}/>)}
      <g className="sail">
        <path d="M0-49Q20-30 40-19Q16 17 0 48Q-20 14-40-19Q-16-33 0-49Z" fill="url(#poppy-silk)" stroke="#ac4b33" strokeWidth="1.5"/>
        <path d="M0-48Q20-29 39-19Q23-23 0-20ZM-39-19Q-21-24 0-20V47Q-19 14-39-19" fill="url(#sun-silk)"/>
        <path d="M0 47Q-7-3-39-19Q-17 11 0 47M0-20Q19-28 39-19Q21-31 0-48" fill="#fff5b0" opacity=".38"/>
        <path d="M0 47Q7-5 39-19Q17 12 0 47" fill="#942442" opacity=".26"/>
        <path d="M0-49V48M-40-19Q0-26 40-19" stroke="#794335" fill="none" strokeWidth="1.35"/>
        <path d="M0-44L35-18L0 40L-35-18Z" fill="none" stroke="#fff5c7" strokeDasharray="2 2" strokeWidth="1.2"/>
        <circle cy="-10" r="12" fill="#bc3534" stroke="#ffdd82" strokeWidth="1.3"/>
        <g transform="translate(0 -10)">
          {[0,60,120,180,240,300].map(a => <ellipse key={a} cy="-5" rx="2.5" ry="4.6" fill="#fff4cc" transform={`rotate(${a})`}/>)}
          <circle r="3" fill="#ffc05e"/>
        </g>
      </g>
    </svg>
  )
}

function Lantern() {
  return (
    <svg aria-hidden="true" viewBox="-50 -50 100 100" overflow="visible">
      <defs>
        <radialGradient id="silk-light" cy=".84" r=".87">
          <stop stopColor="#fffce2"/><stop offset=".31" stopColor="#ffdf78"/>
          <stop offset=".7" stopColor="#ff8836"/><stop offset="1" stopColor="#da3d2e"/>
        </radialGradient>
        <radialGradient id="flame-halo">
          <stop stopColor="#ffab46" stopOpacity=".72"/><stop offset=".42" stopColor="#ff8836" stopOpacity=".16"/>
          <stop offset="1" stopColor="#fe7770" stopOpacity="0"/>
        </radialGradient>
        <g id="lantern">
          <circle cy="10" r="98" fill="url(#flame-halo)"/>
          <path d="M-28-35Q-3-46 28-35C36-25 33 6 17 35Q0 40-17 35C-31 9-36-23-28-35" fill="url(#silk-light)" stroke="#ffa044"/>
          <path d="M-28-35Q-9-29 28-35M-14-32Q-21-5-8 36M13-32Q18 0 8 36M0-31V35M-30-1Q0 4 30-1" fill="none" stroke="#b7482e" opacity=".46" strokeWidth="1.6"/>
          <path d="M-22-15Q-10-16-5-25Q-11-10-22-15M-18-8L-13-10-8-8-13-12" fill="#ab4e32" opacity=".6"/>
          <ellipse cy="35" rx="17" ry="3.8" fill="#e17c31" stroke="#a54529"/>
          <path d="M-4 36Q-5 32 1 19Q0 25 4 31Q7 39-4 36" fill="#fffde4"/>
        </g>
      </defs>
      <use href="#lantern"/>
    </svg>
  )
}

// Each ribbon segment follows the one ahead. The wind arrives a little
// later at each knot, so the bows keep moving after a change of course.
function ribbon(svg: SVGSVGElement) {
  const tail = svg.querySelector('.tail')!
  const line = svg.querySelector('.line')!
  const bows = svg.querySelectorAll('use')
  const angles = Array<number>(20).fill(-.38)
  return (time: number, roll: number, speed: number, dt: number) => {
    let x = -48 * Math.sin(roll), y = 48 * Math.cos(roll)
    let d = `M${x} ${y}`
    let target = -.45 - speed + .31 * Math.cos(time * 3)
    angles.forEach((angle, i) => {
      const gust = Math.sin(4.4 * time - i * .46)
      target += .13 * gust
      angle += (target - angle) * (1 - Math.exp(-dt * 21))
      target = angles[i] = Math.max(-1.55, Math.min(1.55, angle))
      x += 8 * Math.sin(angle)
      y += 8 * Math.cos(angle)
      d += `L${x} ${y}`
      if (i % 5 === 4) {
        bows[Math.floor(i / 5)].setAttribute('transform',
          `translate(${x} ${y}) rotate(${-angle * 57 + 14 * gust}) scale(${.8 + gust * .16} 1)`)
      }
    })
    tail.setAttribute('d', d)
    line.setAttribute('d', `M0-10 Q${-25 - 10 * Math.sin(time)} 180 -420 490`)
  }
}

export function SkyPlay({kite, lamp}: {kite: string, lamp: string}) {
  const play = useRef<HTMLButtonElement>(null)
  const launch = useRef<(keyboard: boolean) => void>(() => {})

  useEffect(() => {
    const button = play.current!
    const stage = button.parentElement!
    const silk = button.querySelector<SVGSVGElement>('.silk')!
    const sail = silk.querySelector<SVGGElement>('.sail')!
    const lantern = button.querySelector<HTMLElement>('.paper-light')!
    const float = ribbon(silk)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const night = () => document.documentElement.dataset.theme === 'dark'
    let frame = 0, last = 0, time = 0, visible = false
    let x = 0, y = 0, vx = 0, vy = 0, elapsed = 4
    let width = 0, height = 0, portrait = false
    let drag: {id: number, startX: number, startY: number, dx: number, dy: number, x: number, y: number} | null = null
    let moved = false

    function draw(now: number) {
      const dt = Math.max(0, Math.min(.032, (now - last) / 1000))
      last = now
      time += dt
      elapsed += dt
      const dark = night()
      const range = portrait ? .36 : Math.min(1, width / 1080)
      const wind = Math.sin(time * .83) + .3 * Math.sin(time * 1.72)
      const u = Math.min(1, elapsed / 2.4)
      const tug = Math.sin(u * Math.PI)
      const tx = range * ((dark ? 8 : 18) * wind + Math.sin(2 * Math.PI * u) * tug * width * .063)
      const ty = range * (8 * Math.cos(time * 1.36) - tug * height * .084)
      const stiffness = drag ? 440 : 32
      if (!drag && reduced.matches) {
        x = y = vx = vy = 0
      } else {
        vx += ((drag?.x ?? tx) - x) * stiffness * dt - vx * (drag ? 37 : 7) * dt
        vy += ((drag?.y ?? ty) - y) * stiffness * dt - vy * (drag ? 37 : 7) * dt
        x += vx * dt
        y += vy * dt
      }
      button.style.transform = `translate3d(${x}px,${y}px,0)`
      if (dark) {
        lantern.style.rotate = `${-6 + wind * 4}deg`
      } else {
        const speed = Math.tanh(vx / 230)
        const roll = .37 + .13 * wind + speed * .48
        sail.setAttribute('transform', `rotate(${roll * 57.3}) scale(${.93 + .07 * Math.sin(time * 2)} 1)`)
        float(time, roll, speed, dt)
      }
      if (visible && !reduced.matches) frame = requestAnimationFrame(draw)
    }
    function update() {
      cancelAnimationFrame(frame)
      last = performance.now()
      draw(last)
    }

    function start(e: PointerEvent) {
      if (e.button || !e.isPrimary) return
      moved = false
      if (night() || reduced.matches) return
      button.setPointerCapture(e.pointerId)
      drag = {id: e.pointerId, startX: e.clientX, startY: e.clientY, dx: e.clientX - x, dy: e.clientY - y, x, y}
    }
    function move(e: PointerEvent) {
      if (drag?.id !== e.pointerId) return
      const dx = e.clientX - drag.dx, dy = e.clientY - drag.dy
      moved ||= Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 4
      drag.x = Math.max(-width * .067, Math.min(width * (portrait ? .75 : .81), dx))
      drag.y = Math.max(-height * (portrait ? .045 : .11), Math.min(height * .4, dy))
    }
    function end() { drag = null }

    launch.current = keyboard => {
      if (!keyboard && moved) { moved = false; return }
      const dark = night()
      if (dark && lantern.getAnimations().length) return
      sound(dark ? 'lantern' : 'kite')
      if (reduced.matches) {
        button.animate([{filter:'brightness(1.5)'}, {filter:'none'}], 600)
      } else if (!dark) {
        elapsed = 0
        vy = -150 * (portrait ? .42 : 1)
      } else {
        lantern.animate([
          {transform:'none'},
          {transform:'translate(5vw, -30vh) scale(.45)', opacity:0, offset:.67},
          {transform:'translate(-2vw, 10vh) scale(.5)', opacity:0, offset:.68},
          {transform:'none', opacity:1},
        ], {duration:3800, easing:'ease-in-out'})
        stage.querySelectorAll('.festival use').forEach((light, i) => {
          light.animate([
            {opacity:0, transform:'translateY(0) scale(.08)'},
            {opacity:1, offset:.14},
            {opacity:.95, transform:`translate(2vw, -19vh) scale(${(portrait ? .56 : 1) * (.23 + .09 * (i % 3))})`, offset:.52},
            {opacity:0, transform:'translate(-3vw, -55vh) scale(.085)'},
          ], {delay:140 * (i * 7 % 13), duration:5600 + i % 4 * 850, easing:'ease-in'})
        })
      }
    }
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width
      height = entry.contentRect.height
      portrait = width < height * .92
    })
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() })
    function reset() {
      end()
      elapsed = 4
      for (const element of stage.querySelectorAll('.festival use, .paper-light')) {
        element.getAnimations().forEach(animation => animation.cancel())
      }
      update()
    }
    const theme = new MutationObserver(reset)
    theme.observe(document.documentElement, {attributeFilter:['data-theme']})
    resize.observe(stage)
    observer.observe(stage)
    reduced.addEventListener('change', reset)
    button.addEventListener('pointerdown', start)
    button.addEventListener('pointermove', move)
    button.addEventListener('lostpointercapture', end)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      theme.disconnect()
      reduced.removeEventListener('change', reset)
      button.removeEventListener('pointerdown', start)
      button.removeEventListener('pointermove', move)
      button.removeEventListener('lostpointercapture', end)
    }
  }, [])

  return (
    <div className="sky-play">
      <button type="button" ref={play} onClick={e => launch.current(e.detail === 0)}>
        <Kite/>
        <span className="paper-light"><Lantern/></span>
        <span className="sky-hint font-hand"><span className="dark:hidden">{kite}</span><span className="hidden dark:inline">{lamp}</span></span>
      </button>
      <svg className="festival" aria-hidden="true" width="100%" height="100%">
        {[5, 11, 16, 23, 28, 34, 43, 58, 65, 72, 80, 87, 94].map((x, i) => (
          <svg key={x} x={x + '%'} y={56 + i % 4 + '%'} overflow="visible"><use href="#lantern"/></svg>
        ))}
      </svg>
    </div>
  )
}
