'use client'

import React, {useState} from 'react'
import {MapIcon} from '@heroicons/react/20/solid'
import type {Category} from '@/data/cv'
import {Button} from '@/components/Button'
import {ButterflyShape} from '@/components/cv/Blooms'
import {CvTour} from '@/components/cv/CvTour'

export type TourLabels = {
  sign: string
  sign2: string
  title: string
  lead: string
  open: string
  heading: string
  close: string
  go: string
  startTitle: string
  startLead: string
  packed: string
  graduated: string
  badges: string
  finishTitle: string
  finishLead: string
  contact: string
  jump: string
  present: string
  ongoing: string
  download: string
  downloadHref: string
  groups: Record<Category, string>
}

/** A signpost and a waving hiker next to the CV, offering the scenic route. */
export function TourTrigger({ locale, labels }: { locale: string, labels: TourLabels }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <div className="tour-sign grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-4 rounded-[2rem] bg-sky-soft/70 p-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-6 lg:block lg:bg-transparent lg:p-0">
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => setOpen(true)}
          className="group row-span-1 cursor-pointer sm:row-span-2 lg:w-full"
        >
          <Trailhead labels={labels}/>
        </button>
        <div className="lg:mt-1 lg:text-center">
          <p className="display text-xl font-semibold leading-tight sm:text-2xl">{labels.title}</p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink/65">{labels.lead}</p>
        </div>
        <Button onClick={() => setOpen(true)} className="col-span-2 justify-center whitespace-nowrap sm:col-span-1 sm:justify-self-start lg:mt-4 lg:w-full">
          <MapIcon className="h-4 w-4"/>
          {labels.open}
        </Button>
      </div>
      <CvTour open={open} onClose={() => setOpen(false)} locale={locale} labels={labels}/>
    </>
  )
}

function Trailhead({ labels }: { labels: TourLabels }) {
  const board = (text: string) => Math.max(92, text.length * 8.2 + 34)
  const w1 = board(labels.sign)
  const w2 = board(labels.sign2)

  return (
    <svg viewBox="0 0 260 230" className="meadow block w-full overflow-visible !bg-transparent" aria-hidden="true">
      {/* Grass mound with a path disappearing behind it */}
      <path d="M2 230v-32c34-18 80-26 128-24s96 10 128 24v32Z" className="fill-[var(--m-grass)]"/>
      <path d="M2 230v-18c40-10 84-14 128-12s92 6 128 14v16Z" className="fill-[var(--m-grass-2)]"/>
      <path d="M236 230c-8-14-34-22-66-28-24-4-38-6-46-10" className="fill-none stroke-[var(--m-path)]" strokeWidth="13" strokeLinecap="round"/>
      <path d="M30 196l-3-8M33 196v-10M36 196l3-8M214 192l-3-8M217 192v-10M220 192l3-8M110 206l-3-7M113 206v-9M116 206l3-7" className="stroke-[var(--m-tuft)]" strokeWidth="2" strokeLinecap="round"/>
      <g className="fill-[var(--g-vol)]"><circle cx="48" cy="204" r="3.5"/><circle cx="198" cy="210" r="3.5"/></g>
      <g className="fill-[var(--g-work)]"><circle cx="62" cy="212" r="3"/><circle cx="244" cy="204" r="3"/></g>

      {/* The signpost */}
      <g className="origin-[120px_196px] transition-transform duration-700 ease-spring group-hover:rotate-[-4deg]">
        <rect x="114" y="70" width="11" height="128" rx="2" className="fill-[var(--m-wood-2)]"/>
        <g className="origin-[120px_92px] animate-[sign-nod_4s_ease-in-out_infinite]">
          <path d={`M108 78h${w1}l16 15-16 15h${-w1}Z`} className="fill-[var(--m-wood)]"/>
          <text x={108 + w1 / 2} y="98" textAnchor="middle" style={{ fontFamily: 'var(--font-display)' }} className="fill-[var(--m-wood-ink)] text-[15px] font-semibold">
            {labels.sign}
          </text>
        </g>
        <g className="origin-[120px_130px] animate-[sign-nod_5s_ease-in-out_-1.5s_infinite_reverse]">
          <path d={`M108 118h${w2}l14 13-14 13h${-w2}Z`} className="fill-[var(--m-wood)] brightness-95"/>
          <text x={108 + w2 / 2} y="137" textAnchor="middle" style={{ fontFamily: 'var(--font-hand)' }} className="fill-[var(--m-wood-ink)] text-[19px]">
            {labels.sign2}
          </text>
        </g>
      </g>

      {/* A small hiker, waving you over */}
      <g transform="translate(52 120)">
        <ellipse cx="0" cy="80" rx="22" ry="5" className="fill-[var(--m-shadow)]"/>
        <rect x="-9" y="50" width="7" height="28" rx="3.5" className="fill-[#3d4a63]"/>
        <rect x="2" y="50" width="7" height="28" rx="3.5" className="fill-[#3d4a63]"/>
        <rect x="-13" y="75" width="12" height="6" rx="3" className="fill-[#3a2c24]"/>
        <rect x="1" y="75" width="12" height="6" rx="3" className="fill-[#3a2c24]"/>
        <rect x="-21" y="14" width="14" height="30" rx="5" className="fill-[var(--m-pack)]"/>
        <rect x="-12" y="10" width="24" height="44" rx="10" className="fill-[var(--m-shirt)]"/>
        <path d="M-6 54h12" className="stroke-[var(--m-pack-2)]" strokeWidth="3"/>
        <rect x="-7" y="18" width="5" height="22" rx="2.5" className="fill-[var(--m-pack-2)]"/>
        <g className="origin-[9px_16px] animate-[hiker-wave_1.4s_ease-in-out_infinite]">
          <rect x="6" y="-14" width="7" height="32" rx="3.5" className="fill-[var(--m-shirt)]"/>
          <circle cx="9.5" cy="-16" r="5" className="fill-[var(--m-skin)]"/>
        </g>
        <circle cx="0" cy="-2" r="13" className="fill-[var(--m-skin)]"/>
        <path d="M-13-3c0-10 6-16 14-16s13 6 13 13c-6-3-14-4-20 0-3 1-5 2-7 3Z" className="fill-[var(--m-hair)]"/>
        <circle cx="5" cy="0" r="1.6" className="fill-[#2a211c]"/>
        <path d="M2 6c2 1.6 4 1.6 6 0" className="fill-none stroke-[#2a211c]" strokeWidth="1.4" strokeLinecap="round"/>
      </g>

      <g transform="translate(70 44) scale(0.7)">
        <g className="cv-flutter"><ButterflyShape/></g>
      </g>
    </svg>
  )
}
