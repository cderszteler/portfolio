'use client'

import React, {useState} from 'react'
import {ArrowRightIcon, MapIcon} from '@heroicons/react/20/solid'
import type {Category} from '@/data/cv'
import {CvTour} from '@/components/cv/CvTour'

export type TourLabels = {
  previous: string
  next: string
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

export function TourTrigger({ locale, labels }: { locale: string, labels: TourLabels }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={labels.open}
        onClick={() => setOpen(true)}
        className="trailhead group relative isolate block w-full cursor-pointer overflow-hidden rounded-[2rem] text-left shadow-[var(--shadow-soft)]"
      >
        <span className="trailhead-art" aria-hidden="true"/>
        <span className="relative block px-6 pb-8 pt-6 sm:px-12 sm:py-14 lg:p-16">
          <span className="display block max-w-[9em] text-balance text-[clamp(2.1rem,4vw,3.5rem)] font-semibold leading-[1.02]">
            {labels.title}
          </span>
          <span className="mt-4 block max-w-sm text-pretty leading-relaxed sm:w-[45%] lg:text-lg">{labels.lead}</span>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-btn px-5 py-3.5 text-sm font-semibold text-btn-ink sm:text-base">
            <MapIcon className="size-5"/>
            {labels.open}
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1"/>
          </span>
        </span>
      </button>
      <CvTour open={open} onClose={() => setOpen(false)} locale={locale} labels={labels}/>
    </>
  )
}
