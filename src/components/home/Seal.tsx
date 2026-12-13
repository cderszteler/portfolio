import React from "react";
import clsx from "clsx";
import type {Honour} from "@/data/cv";

const colors: Record<Honour['kind'], { fill: string, ribbon: string }> = {
  scholarship: { fill: 'fill-sun', ribbon: 'fill-bloom' },
  program: { fill: 'fill-sky', ribbon: 'fill-sun' },
  grade: { fill: 'fill-leaf', ribbon: 'fill-sky' },
  certificate: { fill: 'fill-bloom', ribbon: 'fill-leaf' },
}

function rosette(r: number, bumps: number, depth: number) {
  let d = ''
  for (let i = 0; i <= bumps * 8; i++) {
    const a = (i / (bumps * 8)) * Math.PI * 2
    const radius = r - depth * (0.5 - 0.5 * Math.cos(a * bumps))
    d += `${i ? 'L' : 'M'}${(50 + Math.cos(a) * radius).toFixed(2)} ${(46 + Math.sin(a) * radius).toFixed(2)}`
  }
  return d + 'Z'
}

const outline = rosette(34, 14, 4)

/** A little prize rosette, drawn per kind of honour. */
export function Seal({ kind, label, className }: { kind: Honour['kind'], label?: string, className?: string }) {
  const color = colors[kind]
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={clsx('overflow-visible', className)}>
      <path d="M34 66 24 96l12-6 8 10 8-30Z" className={color.ribbon}/>
      <path d="M66 66l10 30-12-6-8 10-8-30Z" className={clsx(color.ribbon, 'opacity-80')}/>
      <path d={outline} className={color.fill}/>
      <circle cx="50" cy="46" r="24" className="fill-card"/>
      <circle cx="50" cy="46" r="20" fill="none" className={clsx('stroke-current opacity-25')} strokeWidth="1.2" strokeDasharray="2 3"/>
      {label ? (
        <text x="50" y="53.5" textAnchor="middle" className="display fill-ink text-[19px] font-semibold">{label}</text>
      ) : kind === 'scholarship' ? (
        <path d="M50 31l4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3L50 54.6l-9.3 4.9 1.8-10.3-7.5-7.3 10.4-1.5Z" className="fill-sun"/>
      ) : (
        <path d="M50 30c1.5 7 4 9.5 11 11-7 1.5-9.5 4-11 11-1.5-7-4-9.5-11-11 7-1.5 9.5-4 11-11Zm10.5 14c.7 3 1.8 4.1 4.8 4.8-3 .7-4.1 1.8-4.8 4.8-.7-3-1.8-4.1-4.8-4.8 3-.7 4.1-1.8 4.8-4.8Z" className="fill-sky"/>
      )}
    </svg>
  )
}
