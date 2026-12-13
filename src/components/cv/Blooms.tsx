import React from 'react'
import clsx from 'clsx'
import type {Category} from '@/data/cv'

const turn = (count: number) => Array.from({ length: count }, (_, i) => (i * 360) / count)

/** A sunflower for work. Drawn around 0,0 with a radius of about 25. */
function Sunflower() {
  return (
    <>
      {turn(14).map((a) => (
        <ellipse key={a} cx="0" cy="-15.5" rx="5.4" ry="10.5" transform={`rotate(${a + 12.8})`} className="fill-[var(--g-work-2)]"/>
      ))}
      {turn(14).map((a) => (
        <ellipse key={a} cx="0" cy="-14.5" rx="5" ry="10" transform={`rotate(${a})`} className="fill-[var(--g-work)]"/>
      ))}
      <circle r="9.5" className="fill-[var(--g-work-c)]"/>
      <circle r="6" className="fill-[var(--g-work-c2)]"/>
      {turn(8).map((a) => (
        <circle key={a} cx="0" cy="-7.4" r="1.1" transform={`rotate(${a})`} className="fill-[var(--g-work-c)]"/>
      ))}
    </>
  )
}

/** A cornflower for education. */
function Cornflower() {
  return (
    <>
      {turn(9).map((a) => (
        <path key={a} d="M-2.5-6 -8-19.5l3.2-3.6L-2-20l2-3.5 2 3.5 2.8-3.1L8-19.5 2.5-6Z" transform={`rotate(${a})`} className="fill-[var(--g-edu)]"/>
      ))}
      {turn(9).map((a) => (
        <path key={a} d="M0-6V-17" transform={`rotate(${a})`} className="fill-none stroke-[var(--g-edu-2)]" strokeWidth="1.4" strokeLinecap="round"/>
      ))}
      <circle r="6.5" className="fill-[var(--g-edu-c)]"/>
      {turn(6).map((a) => (
        <circle key={a} cx="0" cy="-4" r="1" transform={`rotate(${a})`} className="fill-[var(--g-edu)]"/>
      ))}
    </>
  )
}

/** A cherry blossom for volunteering. */
function Blossom() {
  return (
    <>
      {turn(5).map((a) => (
        <path key={a} d="M0 0C-11-5-14-17-6-24.5L0-20.5l6-4C14-17 11-5 0 0Z" transform={`rotate(${a})`} className="fill-[var(--g-vol)]"/>
      ))}
      {turn(5).map((a) => (
        <path key={a} d="M0-3C-4-8-4-14-2-18" transform={`rotate(${a + 8})`} className="fill-none stroke-[var(--g-vol-2)]" strokeWidth="1.3" strokeLinecap="round"/>
      ))}
      {turn(7).map((a) => (
        <circle key={a} cx="0" cy="-7.5" r="1.4" transform={`rotate(${a})`} className="fill-[var(--g-vol-c)]"/>
      ))}
      <circle r="3.6" className="fill-[var(--g-vol-c)]"/>
    </>
  )
}

export function Bloom({ category }: { category: Category }) {
  return category === 'work' ? <Sunflower/> : category === 'education' ? <Cornflower/> : <Blossom/>
}

/** The same flowers at icon size, for chips and cards. */
export function MiniBloom({ category, className }: { category: Category, className?: string }) {
  return (
    <svg viewBox="-27 -27 54 54" aria-hidden="true" className={clsx('h-6 w-6 shrink-0', className)}>
      <Bloom category={category}/>
    </svg>
  )
}

export function ButterflyShape() {
  return (
    <>
      <g className="cv-wing">
        <path d="M0-2C-6-14-20-16-19-6-18 2-8 2 0 0Z" className="fill-[var(--g-fly)]"/>
        <path d="M0 0C-8 2-15 8-11 13-7 17-2 9 0 2Z" className="fill-[var(--g-fly-2)]"/>
        <circle cx="-12" cy="-7" r="2.2" className="fill-[var(--g-fly-dot)]"/>
      </g>
      <g className="cv-wing cv-wing-right">
        <path d="M0-2C6-14 20-16 19-6 18 2 8 2 0 0Z" className="fill-[var(--g-fly)]"/>
        <path d="M0 0C8 2 15 8 11 13 7 17 2 9 0 2Z" className="fill-[var(--g-fly-2)]"/>
        <circle cx="12" cy="-7" r="2.2" className="fill-[var(--g-fly-dot)]"/>
      </g>
      <path d="M0-7V9" className="stroke-[var(--g-ink)]" strokeWidth="2.6" strokeLinecap="round"/>
      <path d="M0-7C-2-11-4-13-6-13M0-7C2-11 4-13 6-13" className="fill-none stroke-[var(--g-ink)]" strokeWidth="1" strokeLinecap="round"/>
    </>
  )
}

export function BeeShape() {
  return (
    <>
      <g className="cv-bee-wings">
        <ellipse cx="-4" cy="-9" rx="5.5" ry="8" transform="rotate(-24 -4 -9)" className="fill-white/80 stroke-[var(--g-ink)]/30" strokeWidth="0.8"/>
        <ellipse cx="4" cy="-9" rx="5.5" ry="8" transform="rotate(24 4 -9)" className="fill-white/80 stroke-[var(--g-ink)]/30" strokeWidth="0.8"/>
      </g>
      <ellipse rx="10" ry="7.5" className="fill-[var(--g-bee)]"/>
      <path d="M-3.5-7.2v14.4M2.5-7v14" className="stroke-[var(--g-ink)]" strokeWidth="2.6"/>
      <path d="M9.5 0h4" className="stroke-[var(--g-ink)]" strokeWidth="1.6" strokeLinecap="round"/>
      <circle cx="-7" cy="-1.5" r="1.3" className="fill-[var(--g-ink)]"/>
    </>
  )
}
