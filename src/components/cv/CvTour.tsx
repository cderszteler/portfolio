'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { ArrowDownTrayIcon, ArrowLeftIcon, ArrowRightIcon, XMarkIcon } from '@heroicons/react/20/solid'
import { type Category, entries, formatPeriod, honours, isOngoing, loc } from '@/data/cv'
import { Seal } from '@/components/home/Seal'
import { Balloon } from './Balloon'
import { CvOverview } from './CvOverview'
import { Flight } from './Flight'

export type TourLabels = {
  title: string
  invite: string
  open: string
  previous: string
  next: string
  drag: string
  hint: string
  badges: string
  jump: string
  close: string
  honoursTitle: string
  present: string
  ongoing: string
  download: string
  downloadHref: string
  groups: Record<Category, string>
}

// Place school at graduation. The journal still shows the full attendance period.
const visits = entries.map(entry => ({
  entry, date: entry.id === 'abitur' ? entry.end ?? entry.start : entry.start,
})).sort((a, b) => a.date.localeCompare(b.date))

const last = visits.length - 1

type Visit = typeof visits[number]
type Props = { locale: string, labels: TourLabels }

function FlightInvite({ labels, start }: { labels: TourLabels, start: () => void }) {
  const dock = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<'waiting' | 'greeting' | 'landed'>('waiting')
  useEffect(() => {
    const target = dock.current!
    let timer: number
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setPhase('greeting')
      timer = window.setTimeout(() => setPhase('landed'), 5400)
    }, { threshold: .5, rootMargin: `0px 0px -${Math.min(140, window.innerHeight * .18)}px` })
    observer.observe(target)
    return () => {
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [])

  return (
    <div className="flight-dock" ref={dock}>
      <button type="button" aria-haspopup="dialog" className="flight-invite group"
        data-phase={phase} onClick={() => { setPhase('landed'); start() }}>
        <span className="flight-emblem">
          <Balloon/>
          <svg className="flight-rays" aria-hidden="true" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
            <path d="M8 17 10 5M20 22 35 8M27 33 40 30"/>
          </svg>
        </span>
        <span className="flight-invite-copy">
          <span className="font-hand" aria-hidden="true">{labels.invite}</span>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-leaf">
            {labels.open}<ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </span>
      </button>
    </div>
  )
}

export function CvTour({ locale, labels }: Props) {
  const [destination, setDestination] = useState<number | null>(null)
  const close = () => setDestination(null)
  return (
    <>
      <FlightInvite labels={labels} start={() => setDestination(0)}/>
      <CvOverview locale={locale} present={labels.present} groups={labels.groups}
        honoursTitle={labels.honoursTitle} jump={labels.jump}
        onVisit={id => setDestination(visits.findIndex(({ entry }) => entry.id === id))}/>
      <Dialog open={destination !== null} onClose={close} className="relative z-[70]">
        <DialogBackdrop transition className="fixed inset-0 bg-[#0b1722]/55 backdrop-blur-sm transition-opacity duration-300 data-closed:opacity-0" />
        <div className="fixed inset-0 grid place-items-center">
          <DialogPanel transition className="flight-window transition duration-300 ease-out-expo data-closed:scale-95 data-closed:opacity-0">
            <Journey locale={locale} labels={labels} close={close} initialIndex={destination ?? 0} />
          </DialogPanel>
        </div>
      </Dialog>
    </>
  )
}

function Journey({ locale, labels, close, initialIndex }: Props & { close: () => void, initialIndex: number }) {
  const [index, setIndex] = useState(initialIndex)
  const journal = useRef<HTMLDivElement>(null)
  const flight = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number, y: number, canReadUp: boolean, canReadDown: boolean } | null>(null)
  const stops = visits.map(({ entry, date }) => ({
    name: loc(entry.short, locale), year: date.slice(0, 4),
  }))
  useEffect(() => {
    if (journal.current) journal.current.scrollTop = 0
  }, [index])

  function step(direction: number) {
    setIndex(current => Math.max(0, Math.min(last, current + Math.sign(direction))))
  }

  function canRead(target: EventTarget | null, direction: number) {
    const text = journal.current
    if (!text || !(target instanceof Node) || !text.contains(target)) return false
    return direction < 0 ? text.scrollTop > 0 : text.scrollTop + text.clientHeight < text.scrollHeight - 1
  }

  useEffect(() => {
    const panel = flight.current!
    let time = 0
    let distance = 0
    let landed = false
    let reading = false

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1)
      // Keep the inertial tail of each gesture with the chapter where it began.
      if (event.timeStamp - time > 300 || distance * pixels <= 0) {
        distance = 0
        landed = false
        reading = canRead(event.target, pixels)
      }
      time = event.timeStamp
      distance += pixels
      if (reading) return
      event.preventDefault()
      if (!landed && Math.abs(distance) >= 40) {
        landed = true
        step(pixels)
      }
    }

    // Check the journal boundary before the browser performs its native scroll.
    panel.addEventListener('wheel', onWheel, { passive: false })
    return () => panel.removeEventListener('wheel', onWheel)
  }, [])

  function onTouchStart(event: React.TouchEvent) {
    swipe.current = null
    if (event.touches.length !== 1 || (event.target as Element).closest('.aerostat')) return
    const { clientX: x, clientY: y } = event.touches[0]
    swipe.current = { x, y, canReadUp: canRead(event.target, -1), canReadDown: canRead(event.target, 1) }
  }

  function onTouchEnd(event: React.TouchEvent) {
    const start = swipe.current
    swipe.current = null
    if (!start) return
    const { clientX, clientY } = event.changedTouches[0]
    const dy = start.y - clientY
    if (Math.abs(dy) < 45 || Math.abs(dy) <= Math.abs(start.x - clientX)) return
    if (dy > 0 ? start.canReadDown : start.canReadUp) return
    step(dy)
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const forward = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(event.key)
    if (!forward && !['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) return
    const direction = forward ? 1 : -1
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) && canRead(event.target, direction)) return
    event.preventDefault()
    step(direction)
  }

  return (
    <div className="flight" ref={flight} onKeyDown={onKeyDown}
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => { swipe.current = null }}>
      <DialogTitle className="sr-only">{labels.title}</DialogTitle>
      <button data-autofocus className="flight-close" type="button" onClick={close} aria-label={labels.close}>
        <XMarkIcon className="size-6" />
      </button>
      <Flight stops={stops} index={index} select={setIndex} labels={labels} />
      <div className="journal">
        <div className="flex items-center justify-between gap-2 border-b border-dashed pb-3">
          <span className="font-hand text-[1.65rem] leading-none text-leaf">{labels.title}</span>
          <span className="text-sm font-semibold tabular-nums text-ink/65">{String(index + 1).padStart(2, '0')} / {String(visits.length).padStart(2, '0')}</span>
        </div>
        <div className="journal-text" ref={journal} role="region" aria-label={stops[index].name} tabIndex={0} aria-live="polite" aria-atomic="true">
          <Chapter key={index} visit={visits[index]} labels={labels} locale={locale} />
        </div>
        <div className="journal-controls">
          <button type="button" disabled={!index} aria-label={labels.previous} onClick={() => setIndex(index - 1)}>
            <ArrowLeftIcon className="size-5" />
          </button>
          {index < last ? (
            <button type="button" className="next-leg" onClick={() => setIndex(index + 1)}>
              {labels.next}<ArrowRightIcon className="size-4" />
            </button>
          ) : (
            <a className="next-leg" href={labels.downloadHref} download>
              <ArrowDownTrayIcon className="size-4" />{labels.download}
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function Chapter({ visit, locale, labels }: { visit: Visit, locale: string, labels: TourLabels }) {
  const { entry } = visit
  const badges = honours.filter(honour => honour.entry === entry.id)
  return (
    <article>
      <p className="kicker">{labels.groups[entry.category]} · {formatPeriod(entry, locale, labels.present)}</p>
      <h3 className="display mt-2 text-balance font-semibold leading-[1.04]">{loc(entry.title, locale)}</h3>
      <p className="mt-2 text-sm font-medium text-ink/75">
        {loc(entry.org, locale)} · {loc(entry.place, locale)}
        {isOngoing(entry) && <span className="text-leaf"> · {labels.ongoing}</span>}
      </p>
      {entry.summary && <p className="mt-4">{loc(entry.summary, locale)}</p>}
      {entry.highlights.length > 0 && (
        <ul className="mt-4 space-y-2">
          {entry.highlights.map((highlight, k) => (
            <li key={k} className="flex gap-2.5">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-1 size-4 shrink-0 fill-leaf">
                <path d="M2 14C2 7 7 2 14 2c0 7-5 12-12 12Zm0 0 6-6" />
              </svg>
              {loc(highlight, locale)}
            </li>
          ))}
        </ul>
      )}
      {badges.length > 0 && (
        <div className="mt-3">
          <p className="px-1 text-xs font-semibold uppercase tracking-[0.12em] text-ink/55">{labels.badges}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {badges.map((honour) => (
              <li key={honour.id} className="flex items-center gap-2 rounded-full bg-sun-soft py-1 pl-1 pr-3 text-sm font-medium">
                <Seal kind={honour.kind} label={honour.kind === 'grade' ? (locale === 'de' ? '1,0' : '1.0') : undefined} className="h-7 w-7 text-ink" />
                {loc(honour.title, locale)}
              </li>
            ))}
          </ul>
        </div>
      )}
      {entry.tags && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {entry.tags.map((tag) => (
            <span key={tag} className="rounded-full border px-3 py-1 text-xs font-medium text-ink/70">{tag}</span>
          ))}
        </div>
      )}
    </article>
  )
}
