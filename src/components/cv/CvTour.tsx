'use client'

import React, {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react'
import Link from 'next/link'
import clsx from 'clsx'
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle} from '@headlessui/react'
import {ArrowDownTrayIcon, ChatBubbleLeftRightIcon, XMarkIcon} from '@heroicons/react/20/solid'
import {
  currentMonth,
  entries,
  type Entry,
  formatDuration,
  formatPeriod,
  honours,
  isOngoing,
  languages,
  loc,
  months,
  skills,
} from '@/data/cv'
import {rng} from '@/components/scene/geometry'
import {Seal} from '@/components/home/Seal'
import {Blossom} from '@/components/Blossom'
import {Bloom, ButterflyShape, MiniBloom} from '@/components/cv/Blooms'
import type {TourLabels} from '@/components/cv/TourTrigger'

/* ------------------------------------------------------------------ */
/* The stops along the way                                             */
/* ------------------------------------------------------------------ */

type Stop =
  | { kind: 'start', key: string }
  | { kind: 'year', key: string, year: number }
  | { kind: 'entry', key: string, entry: Entry, date: number, completed: boolean, side: 1 | -1 }
  | { kind: 'finish', key: string }

const FROM = months('2022-01')

function buildStops(): Stop[] {
  const visits = entries
    .flatMap((entry) => {
      const start = months(entry.start)
      if (start >= FROM) return [{ entry, date: start, completed: false }]
      // Things that began before the tour show up when they were completed.
      if (entry.end && months(entry.end) >= FROM) return [{ entry, date: months(entry.end), completed: true }]
      return []
    })
    .sort((a, b) => a.date - b.date)

  const stops: Stop[] = [{ kind: 'start', key: 'start' }]
  let year = Math.floor(FROM / 12) - 1
  let side: 1 | -1 = 1
  for (const visit of visits) {
    const visitYear = Math.floor(visit.date / 12)
    while (year < visitYear) {
      year++
      stops.push({ kind: 'year', key: `year-${year}`, year })
    }
    stops.push({ kind: 'entry', key: visit.entry.id, ...visit, side })
    side = side === 1 ? -1 : 1
  }
  const thisYear = Math.floor(months(currentMonth()) / 12)
  while (year < thisYear) {
    year++
    stops.push({ kind: 'year', key: `year-${year}`, year })
  }
  stops.push({ kind: 'finish', key: 'finish' })
  return stops
}

/* ------------------------------------------------------------------ */
/* Geometry                                                            */
/* ------------------------------------------------------------------ */

type Point = [number, number]

/**
 * Wide windows: the path runs down the middle with cards on both sides.
 * Medium ones: one lane, path on the left beside the river.
 * Phones: no river, path along the left edge.
 */
type Frame = { w: number, mobile: boolean, twoSided: boolean, c: number, cardW: number, cardX: number }

function frameFor(w: number): Frame {
  if (w < 640) return { w, mobile: true, twoSided: false, c: 34, cardW: w - 80, cardX: 70 }
  if (w < 1080) {
    const c = 172
    return { w, mobile: false, twoSided: false, c, cardW: Math.min(560, w - 104 - (c + 64)), cardX: c + 64 }
  }
  const left = 124
  const right = w - 112
  return { w, mobile: false, twoSided: true, c: (left + right) / 2, cardW: Math.min(470, (right - left) / 2 - 110), cardX: 0 }
}

type Geo = {
  points: Point[]
  samples: Point[]
  lengths: number[]
  total: number
  d: string
  h: number
  decor: ReturnType<typeof decorate>
}

const r1 = (n: number) => Math.round(n * 10) / 10

/** Catmull-Rom through the anchors, sampled into a polyline. */
function trail(points: Point[]): Point[] {
  const out: Point[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const steps = Math.max(8, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 14))
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      const t2 = t * t
      const t3 = t2 * t
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  out.push(points[points.length - 1])
  return out
}

const riverX = (y: number) => 62 + 18 * Math.sin(y / 300) + 9 * Math.sin(y / 113 + 1)
const riverW = (y: number) => 25 + 5 * Math.sin(y / 190)

function decorate(frame: Frame, h: number, samples: Point[], points: Point[], stops: Stop[]) {
  const { w, mobile } = frame
  const random = rng(Math.round(w) * 31 + Math.round(h))
  const pathX = (y: number) => {
    const i = samples.findIndex((p) => p[1] >= y)
    if (i <= 0) return samples[i === 0 ? 0 : samples.length - 1][0]
    const a = samples[i - 1]
    const b = samples[i]
    return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1] || 1)
  }
  const free = (x: number, y: number, margin: number) =>
    Math.abs(x - pathX(y)) > margin && (mobile || Math.abs(x - riverX(y)) > riverW(y) + margin * 0.6)

  const tufts: [string, string] = ['', '']
  for (let i = 0; i < (w * h) / 7000; i++) {
    const x = random() * w
    const y = random() * h
    if (!free(x, y, 30)) continue
    tufts[i % 2] += `M${r1(x)} ${r1(y)}l-3-7m3 7v-9m0 9l3-7`
  }

  const flowers: { x: number, y: number, kind: number }[] = []
  for (let i = 0; i < (w * h) / 26000; i++) {
    const x = random() * w
    const y = random() * h
    if (free(x, y, 34)) flowers.push({ x: r1(x), y: r1(y), kind: Math.floor(random() * 4) })
  }

  const trees: { x: number, y: number, s: number }[] = []
  for (let i = 0; i < h / (mobile ? 260 : 150); i++) {
    const x = mobile ? w - 10 - random() * 30 : random() < 0.55 ? w - 60 - random() * 60 : random() * w
    const y = random() * h
    if (free(x, y, 70)) trees.push({ x: r1(x), y: r1(y), s: +(0.7 + random() * 0.6).toFixed(2) })
  }

  const rocks: { x: number, y: number, s: number }[] = []
  const pads: { x: number, y: number, a: number }[] = []
  if (!mobile) {
    for (let y = 120; y < h; y += 170 + random() * 160) {
      const side = random() < 0.5 ? -1 : 1
      rocks.push({ x: r1(riverX(y) + side * (riverW(y) + 8 + random() * 10)), y: r1(y), s: +(0.7 + random() * 0.7).toFixed(2) })
    }
    for (let y = 260; y < h; y += 300 + random() * 260) {
      pads.push({ x: r1(riverX(y) + (random() - 0.5) * riverW(y)), y: r1(y), a: Math.round(random() * 360) })
    }
  }

  // Sheep graze in the open meadow beside some of the stops.
  const sheep: { x: number, y: number, a: number, d: number }[] = []
  if (!mobile) {
    stops.forEach((stop, i) => {
      if (stop.kind !== 'entry' || i % 3 !== 1) return
      const [ax, ay] = points[i]
      const x = ax + stop.side * (110 + random() * 90)
      if (x > 140 && x < w - 130) sheep.push({ x: r1(x), y: r1(ay + (random() - 0.5) * 120), a: Math.round(random() * 360), d: +(random() * 3).toFixed(1) })
    })
  }

  const butterflies = Array.from({ length: Math.round(h / 900) + 2 }, () => ({ x: r1(random() * w), y: r1(random() * h), d: +(random() * 3).toFixed(1) }))
  const flies = Array.from({ length: Math.round(h / 140) }, () => ({ x: r1(random() * w), y: r1(random() * h), d: +(random() * 5).toFixed(1) }))
  const pebbles = Array.from({ length: Math.round(samples.length / 2) }, () => {
    const p = samples[Math.floor(random() * samples.length)]
    return { x: r1(p[0] + (random() - 0.5) * (mobile ? 16 : 24)), y: r1(p[1] + (random() - 0.5) * 10), r: +(1 + random() * 1.6).toFixed(1) }
  })

  let river = ''
  const flow: string[] = []
  if (!mobile) {
    const left: Point[] = []
    const right: Point[] = []
    for (let y = -20; y <= h + 20; y += 24) {
      left.push([riverX(y) - riverW(y), y])
      right.push([riverX(y) + riverW(y), y])
    }
    river = 'M' + left.map(([x, y]) => `${r1(x)} ${y}`).join('L') + 'L' + right.reverse().map(([x, y]) => `${r1(x)} ${y}`).join('L') + 'Z'
    for (const offset of [-11, 0, 10]) {
      const line: string[] = []
      for (let y = -20; y <= h + 20; y += 24) line.push(`${r1(riverX(y) + offset * (riverW(y) / 27))} ${y}`)
      flow.push('M' + line.join('L'))
    }
  }

  return { tufts, flowers, trees, rocks, pads, sheep, butterflies, flies, pebbles, river, flow }
}

/* ------------------------------------------------------------------ */
/* The dialog                                                          */
/* ------------------------------------------------------------------ */

export function CvTour({ open, onClose, locale, labels }: {
  open: boolean
  onClose: () => void
  locale: string
  labels: TourLabels
}) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-[70]">
      <DialogBackdrop transition className="fixed inset-0 bg-[#0c1912]/50 backdrop-blur-[3px] transition duration-300 data-closed:opacity-0"/>
      <div className="fixed inset-0 flex items-center justify-center p-2 sm:px-[3vw] sm:py-[3vh]">
        <DialogPanel
          transition
          className="meadow relative h-full w-full overflow-hidden rounded-[1.75rem] shadow-[0_40px_120px_-30px_rgb(0_0_0/0.6)] transition duration-500 ease-spring data-closed:scale-95 data-closed:opacity-0 sm:rounded-[2.25rem]"
        >
          <DialogTitle className="sr-only">{labels.heading}</DialogTitle>
          <World locale={locale} labels={labels} onClose={onClose}/>
        </DialogPanel>
      </div>
    </Dialog>
  )
}

function World({ locale, labels, onClose }: { locale: string, labels: TourLabels, onClose: () => void }) {
  const [stops] = useState(buildStops)
  const [frame, setFrame] = useState<Frame | null>(null)
  const [geo, setGeo] = useState<Geo | null>(null)
  const [active, setActive] = useState(0)
  const [started, setStarted] = useState(false)

  const scroller = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const avatar = useRef<HTMLDivElement>(null)
  const avatarTurn = useRef<SVGSVGElement>(null)
  const walked = useRef<SVGPathElement>(null)
  const ladybug = useRef<HTMLDivElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const anchors = useRef(new Map<string, HTMLElement>())
  const geoRef = useRef<Geo | null>(null)

  // Lay the world out for the window's width.
  useLayoutEffect(() => {
    const element = scroller.current
    if (!element) return
    const resize = () => setFrame((previous) => {
      const w = element.clientWidth
      return previous && previous.w === w ? previous : frameFor(w)
    })
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Measure where the stops ended up and draw the path through them.
  const measure = useCallback(() => {
    const base = world.current
    if (!base || !frame) return
    const origin = base.getBoundingClientRect()
    // The window zooms in when it opens, so undo that scale.
    const scale = origin.width / base.offsetWidth || 1
    const points = stops.map((stop): Point => {
      const anchor = anchors.current.get(stop.key)?.getBoundingClientRect()
      return anchor ? [r1((anchor.left - origin.left) / scale), r1((anchor.top - origin.top) / scale)] : [frame.c, 0]
    })
    const h = base.offsetHeight
    const previous = geoRef.current
    if (previous && previous.h === h && previous.points.every((p, i) => p[0] === points[i][0] && p[1] === points[i][1])) return
    const samples = trail(points)
    const lengths = [0]
    for (let i = 1; i < samples.length; i++) {
      lengths.push(lengths[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]))
    }
    const next: Geo = {
      points,
      samples,
      lengths,
      total: lengths[lengths.length - 1],
      d: 'M' + samples.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L'),
      h,
      decor: decorate(frame, h, samples, points, stops),
    }
    geoRef.current = next
    setGeo(next)
  }, [frame, stops])

  useLayoutEffect(() => {
    measure()
    const element = list.current
    if (!element) return
    const observer = new ResizeObserver(() => measure())
    observer.observe(element)
    return () => observer.disconnect()
  }, [measure])

  // Walk the hiker along the path as you scroll.
  useEffect(() => {
    const element = scroller.current
    if (!element || !geo) return
    let frameId = 0
    let resting = 0
    const update = () => {
      frameId = 0
      const g = geoRef.current
      if (!g) return
      const first = g.points[0][1]
      const last = g.points[g.points.length - 1][1]
      const focus = Math.min(Math.max(element.scrollTop + element.clientHeight * 0.45, first), last)

      let i = g.samples.findIndex((p) => p[1] >= focus)
      if (i <= 0) i = i === 0 ? 1 : g.samples.length - 1
      const a = g.samples[i - 1]
      const b = g.samples[i]
      const u = Math.min(1, Math.max(0, (focus - a[1]) / (b[1] - a[1] || 1)))
      const x = a[0] + (b[0] - a[0]) * u
      const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90
      if (avatar.current) avatar.current.style.transform = `translate(${x}px, ${focus}px)`
      if (avatarTurn.current) avatarTurn.current.style.rotate = `${angle}deg`
      if (walked.current) {
        const length = g.lengths[i - 1] + (g.lengths[i] - g.lengths[i - 1]) * u
        walked.current.style.strokeDasharray = `${length} ${g.total + 100}`
      }

      let k = 0
      g.points.forEach((p, index) => { if (p[1] <= focus + 2) k = index })
      const next = g.points[k + 1]
      const p = next ? k + (focus - g.points[k][1]) / (next[1] - g.points[k][1]) : k
      const fraction = p / (g.points.length - 1)
      if (ladybug.current) ladybug.current.style.translate = `0 ${fraction * (ladybug.current.parentElement?.clientHeight ?? 0)}px`
      if (progress.current) progress.current.style.transform = `scaleX(${fraction})`
      setActive(k)
      setStarted(element.scrollTop > 30)

      avatar.current?.classList.add('is-walking')
      window.clearTimeout(resting)
      resting = window.setTimeout(() => avatar.current?.classList.remove('is-walking'), 160)
    }
    const schedule = () => { if (!frameId) frameId = requestAnimationFrame(update) }
    update()
    avatar.current?.classList.remove('is-walking')
    element.addEventListener('scroll', schedule, { passive: true })
    return () => {
      element.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frameId)
      window.clearTimeout(resting)
    }
  }, [geo])

  const goTo = (index: number) => {
    const element = scroller.current
    const g = geoRef.current
    if (!element || !g) return
    element.scrollTo({ top: g.points[index][1] - element.clientHeight * 0.45 + 2, behavior: 'smooth' })
  }

  const register = (key: string) => (node: HTMLElement | null) => {
    if (node) anchors.current.set(key, node)
    else anchors.current.delete(key)
  }

  const current = stops[active]
  const year = current.kind === 'year'
    ? current.year
    : current.kind === 'entry'
      ? Math.floor(current.date / 12)
      : current.kind === 'start'
        ? Math.floor(FROM / 12)
        : Math.floor(months(currentMonth()) / 12)

  return (
    <>
      <div
        ref={scroller}
        data-autofocus
        tabIndex={0}
        className="absolute inset-0 overflow-y-auto overflow-x-hidden overscroll-contain outline-none [scrollbar-width:thin]"
      >
        <div ref={world} className="relative min-h-full">
          {geo && frame && <Ground geo={geo} frame={frame} walked={walked}/>}

          {frame && (
            <ol ref={list} className="relative">
              {stops.map((stop, index) => (
                <Row
                  key={stop.key}
                  stop={stop}
                  index={index}
                  active={active}
                  frame={frame}
                  locale={locale}
                  labels={labels}
                  anchor={register(stop.key)}
                  onClose={onClose}
                />
              ))}
            </ol>
          )}

          {geo && (
            <div ref={avatar} className="tour-avatar pointer-events-none absolute left-0 top-0 z-20">
              <div
                className={clsx(
                  'absolute bottom-7 whitespace-nowrap rounded-full bg-card px-3 py-1.5 font-hand text-xl text-ink shadow-[var(--shadow-soft)] transition duration-500 ease-spring',
                  frame?.mobile ? '-left-4 origin-bottom-left' : 'left-1/2 -translate-x-1/2 origin-bottom',
                  started ? 'translate-y-2 scale-75 opacity-0' : 'opacity-100',
                )}
              >
                {labels.go}
              </div>
              <svg ref={avatarTurn} viewBox="-20 -20 40 40" className="absolute -left-6 -top-6 h-12 w-12 overflow-visible sm:-left-7 sm:-top-7 sm:h-14 sm:w-14" aria-hidden="true">
                <Hiker/>
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* Header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 p-3 sm:p-5">
        <p className="pointer-events-auto flex items-center gap-2 rounded-full bg-card/85 py-1.5 pl-2 pr-4 shadow-[var(--shadow-soft)] backdrop-blur-md">
          <Blossom className="h-7 w-7"/>
          <span className="display text-lg font-semibold sm:text-xl">{labels.heading}</span>
        </p>
        <div className="pointer-events-auto flex items-center gap-2">
          <span key={year} className="display animate-pop rounded-full bg-card/85 px-4 py-2 text-lg font-semibold tabular-nums shadow-[var(--shadow-soft)] backdrop-blur-md">
            {year}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="grid h-11 w-11 place-items-center rounded-full bg-card/85 shadow-[var(--shadow-soft)] backdrop-blur-md transition duration-300 ease-spring hover:scale-105 active:scale-90"
          >
            <XMarkIcon className="h-5 w-5"/>
          </button>
        </div>
      </div>
      {frame?.mobile && (
        <div className="pointer-events-none absolute inset-x-6 top-[4.1rem] z-30 h-1 overflow-hidden rounded-full bg-card/40">
          <div ref={progress} className="h-full origin-left scale-x-0 rounded-full bg-sun transition-transform duration-200"/>
        </div>
      )}

      {/* The vine on the right: follow along, or jump ahead */}
      {frame && !frame.mobile && (
        <nav aria-label={labels.jump} className="absolute bottom-6 right-4 top-24 z-30 w-[4.5rem]">
          <div className="absolute inset-0 rounded-full bg-card/55 shadow-[var(--shadow-soft)] backdrop-blur-md"/>
          <div className="absolute inset-x-0 bottom-9 top-9">
            <svg viewBox="0 0 72 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <path
                d="M36 0C24 70 48 140 36 210S24 350 36 420 48 560 36 630 24 770 36 840 48 950 36 1000"
                className="fill-none stroke-[var(--m-vine)]"
                strokeWidth="4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {stops.map((stop, index) => {
              const top = `${(index / (stops.length - 1)) * 100}%`
              const reached = index <= active
              const label = stop.kind === 'entry' ? loc(stop.entry.title, locale) : stop.kind === 'year' ? String(stop.year) : stop.kind === 'start' ? labels.startTitle : labels.finishTitle
              return (
                <button
                  key={stop.key}
                  type="button"
                  onClick={() => goTo(index)}
                  title={label}
                  aria-label={`${labels.jump}: ${label}`}
                  className="group absolute left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center"
                  style={{ top }}
                >
                  {stop.kind === 'entry' ? (
                    <MiniBloom category={stop.entry.category} className={clsx('h-7 w-7 transition duration-500 ease-spring group-hover:scale-125', !reached && 'opacity-45 saturate-50')}/>
                  ) : stop.kind === 'year' ? (
                    <span className={clsx('rounded-full bg-card px-1.5 py-0.5 text-[11px] font-bold tabular-nums transition', reached ? 'text-ink' : 'text-ink/45')}>
                      {stop.year}
                    </span>
                  ) : (
                    <span className={clsx('h-3 w-3 rounded-full border-2 border-[var(--m-vine)] transition', reached ? 'bg-[var(--m-vine)]' : 'bg-card')}/>
                  )}
                </button>
              )
            })}
            <div ref={ladybug} className="tour-ladybug pointer-events-none absolute -top-3 left-[calc(50%+0.6rem)]">
              <Ladybug/>
            </div>
          </div>
        </nav>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Rows                                                                */
/* ------------------------------------------------------------------ */

function Row({ stop, index, active, frame, locale, labels, anchor, onClose }: {
  stop: Stop
  index: number
  active: number
  frame: Frame
  locale: string
  labels: TourLabels
  anchor: (node: HTMLElement | null) => void
  onClose: () => void
}) {
  const { mobile, c, cardW, w } = frame
  const reached = index <= active

  if (stop.kind === 'start' || stop.kind === 'finish') {
    const start = stop.kind === 'start'
    const width = mobile ? w - 28 : Math.min(600, frame.twoSided ? w - 300 : w - 140)
    return (
      <li className={clsx('relative', start ? 'pb-36 pt-24 sm:pt-28' : 'pb-[34vh] pt-24')}>
        <div
          ref={anchor}
          className="absolute"
          style={{ left: c, top: start ? 'auto' : 40, bottom: start ? 32 : 'auto' }}
        />
        {!start && (
          <div className="absolute -translate-x-1/2" style={{ left: c, top: 4 }}>
            <FinishFlag/>
          </div>
        )}
        <div className="card relative mx-auto p-6 sm:p-8" style={{ width, marginLeft: mobile ? 14 : undefined }}>
          {start ? <StartCard locale={locale} labels={labels}/> : <FinishCard locale={locale} labels={labels} onClose={onClose}/>}
        </div>
      </li>
    )
  }

  if (stop.kind === 'year') {
    return (
      <li className={clsx('relative', mobile ? 'h-28' : 'h-36')}>
        <div ref={anchor} className="absolute top-1/2" style={{ left: c }}/>
        <div className="absolute top-1/2 -translate-y-1/2" style={{ left: c + (mobile ? 28 : 44) }}>
          <div
            className={clsx(
              'relative rounded-xl bg-[var(--m-wood)] px-4 py-1.5 shadow-[0_6px_0_var(--m-wood-2),0_14px_24px_-10px_rgb(0_0_0/0.4)] transition duration-700 ease-spring',
              reached ? 'rotate-[-3deg]' : 'rotate-[2deg] opacity-75',
            )}
          >
            <span className="display text-2xl font-semibold tabular-nums text-[var(--m-wood-ink)] sm:text-3xl">{stop.year}</span>
          </div>
        </div>
      </li>
    )
  }

  const { entry, side, completed } = stop
  // The path swings over to each card; side 1 puts the card on the left.
  const anchorX = frame.twoSided ? c - side * 58 : c + side * (mobile ? 6 : 14)
  const cardLeft = frame.twoSided ? (side === 1 ? c - 104 - cardW : c + 104) : frame.cardX
  const isActive = index === active
  const badges = honours.filter((honour) => honour.entry === entry.id)

  return (
    <li className={clsx('relative', mobile ? 'py-5' : 'py-10')}>
      <div ref={anchor} className="absolute" style={{ left: anchorX, top: mobile ? 46 : '50%' }}/>
      <div
        className={clsx('absolute z-10 -translate-x-1/2 -translate-y-1/2 transition duration-700 ease-spring', reached ? 'scale-100' : 'scale-[0.85]')}
        style={{ left: anchorX, top: mobile ? 46 : '50%' }}
      >
        <Checkpoint category={entry.category} reached={reached} active={isActive}/>
      </div>
      <article
        className={clsx(
          'card relative p-6 transition duration-700 ease-spring sm:p-7',
          reached ? 'translate-y-0' : 'translate-y-5 scale-[0.98]',
          isActive && 'shadow-[0_30px_60px_-30px_rgb(0_0_0/0.5)]',
        )}
        style={{ marginLeft: cardLeft, width: cardW }}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <MiniBloom category={entry.category} className="h-8 w-8"/>
          <span className="font-hand text-[1.6rem] leading-none text-ink/70">
            {completed ? `${labels.graduated} · ${entry.end?.slice(0, 4)}` : formatPeriod(entry, locale, labels.present)}
          </span>
          {isOngoing(entry) && (
            <span className="rounded-full bg-sun-soft px-2.5 py-1 text-xs font-semibold text-ink/80">{labels.ongoing}</span>
          )}
        </div>
        <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink/45">{labels.groups[entry.category]}</p>
        <h3 className="display mt-2 text-[1.75rem] font-semibold leading-[1.1] sm:text-[2rem]">{loc(entry.title, locale)}</h3>
        <p className="mt-1.5 text-[15px] text-ink/70">
          {loc(entry.org, locale)} <span className="text-ink/30">·</span> {loc(entry.place, locale)}
          {!completed && <><span className="text-ink/30"> · </span>{formatDuration(entry, locale)}</>}
        </p>
        {entry.summary && <p className="mt-4 leading-relaxed">{loc(entry.summary, locale)}</p>}
        {entry.highlights.length > 0 && (
          <ul className="mt-4 space-y-2">
            {entry.highlights.map((highlight, k) => (
              <li key={k} className="flex gap-3 text-[15px] leading-relaxed text-ink/85">
                <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 fill-leaf">
                  <path d="M2 14C2 7 7 2 14 2c0 7-5 12-12 12Zm0 0 6-6"/>
                </svg>
                {loc(highlight, locale)}
              </li>
            ))}
          </ul>
        )}
        {badges.length > 0 && (
          <div className="mt-5 rounded-2xl bg-sun-soft/70 p-3">
            <p className="px-1 text-xs font-semibold uppercase tracking-[0.12em] text-ink/55">{labels.badges}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {badges.map((honour) => (
                <li key={honour.id} className="flex items-center gap-2 rounded-full bg-card py-1 pl-1 pr-3 text-sm font-medium">
                  <Seal kind={honour.kind} label={honour.kind === 'grade' ? (locale === 'de' ? '1,0' : '1.0') : undefined} className="h-7 w-7 text-ink"/>
                  {loc(honour.title, locale)}
                </li>
              ))}
            </ul>
          </div>
        )}
        {entry.tags && (
          <div className="mt-5 flex flex-wrap gap-2">
            {entry.tags.map((tag) => (
              <span key={tag} className="rounded-full border px-3 py-1 text-xs font-medium text-ink/70">{tag}</span>
            ))}
          </div>
        )}
      </article>
    </li>
  )
}

function StartCard({ locale, labels }: { locale: string, labels: TourLabels }) {
  const certificates = honours.filter((honour) => !honour.entry)
  return (
    <>
      <p className="display text-[2rem] font-semibold leading-tight sm:text-[2.4rem]">{labels.startTitle}</p>
      <p className="mt-3 text-lg leading-relaxed text-ink/70">{labels.startLead}</p>
      <div className="mt-6 rounded-2xl bg-leaf-soft/70 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-leaf" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M8 6V5a4 4 0 0 1 8 0v1"/><rect x="4" y="6" width="16" height="15" rx="4"/><path d="M8 13h8v4H8z"/>
          </svg>
          {labels.packed}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {certificates.map((honour) => (
            <span key={honour.id} className="flex items-center gap-1.5 rounded-full bg-card py-1 pl-1 pr-3 text-sm font-medium">
              <Seal kind={honour.kind} label="C1" className="h-6 w-6 text-ink"/>
              {loc(honour.title, locale)} · {loc(honour.detail, locale)}
            </span>
          ))}
          {languages.map((language) => (
            <span key={language.name.en} className="rounded-full bg-card px-3 py-1 text-sm">
              <span className="font-medium">{loc(language.name, locale)}</span> <span className="text-ink/55">{loc(language.level, locale)}</span>
            </span>
          ))}
          {skills.flatMap((group) => group.items).map((skill) => (
            <span key={skill} className="rounded-full border border-[var(--line)] px-3 py-1 text-sm text-ink/75">{skill}</span>
          ))}
        </div>
      </div>
    </>
  )
}

function FinishCard({ locale, labels, onClose }: { locale: string, labels: TourLabels, onClose: () => void }) {
  return (
    <div className="text-center">
      <p className="display text-[2.2rem] font-semibold leading-tight sm:text-[2.8rem]">{labels.finishTitle}</p>
      <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed text-ink/70">{labels.finishLead}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a
          href={labels.downloadHref}
          download
          className="flex h-12 items-center gap-2 rounded-full bg-btn px-6 text-[15px] font-semibold text-btn-ink transition duration-300 ease-spring hover:scale-[1.03] active:scale-95"
        >
          <ArrowDownTrayIcon className="h-4 w-4"/>
          {labels.download}
        </a>
        <Link
          href={`/${locale}#contact`}
          onClick={onClose}
          className="flex h-12 items-center gap-2 rounded-full bg-ink/[0.07] px-6 text-[15px] font-semibold transition duration-300 ease-spring hover:bg-ink/[0.12] active:scale-95"
        >
          <ChatBubbleLeftRightIcon className="h-4 w-4"/>
          {labels.contact}
        </Link>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Drawings                                                            */
/* ------------------------------------------------------------------ */

function Ground({ geo, frame, walked }: { geo: Geo, frame: Frame, walked: React.Ref<SVGPathElement> }) {
  const { decor } = geo
  const pathWidth = frame.mobile ? 22 : 34
  return (
    <svg className="pointer-events-none absolute left-0 top-0" width={frame.w} height={geo.h} aria-hidden="true">
      <defs>
        <pattern id="tour-mow" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
          <rect width="60" height="120" className="fill-[var(--m-grass-2)]"/>
        </pattern>
        <symbol id="tour-daisy" overflow="visible">
          {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="0" cy="-3.2" r="2.5" transform={`rotate(${a})`} fill="#fffdf6"/>)}
          <circle r="1.9" fill="#f3b83a"/>
        </symbol>
        <symbol id="tour-poppy" overflow="visible">
          {[0, 90, 180, 270].map((a) => <circle key={a} cx="0" cy="-2.6" r="3" transform={`rotate(${a})`} fill="#ea4d3c"/>)}
          <circle r="1.6" fill="#2c1a18"/>
        </symbol>
        <symbol id="tour-buttercup" overflow="visible">
          {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="0" cy="-2.6" r="2.2" transform={`rotate(${a})`} fill="#f7d03e"/>)}
          <circle r="1.4" fill="#e2a21f"/>
        </symbol>
        <symbol id="tour-clover" overflow="visible">
          {[0, 120, 240].map((a) => <circle key={a} cx="0" cy="-2.6" r="2.6" transform={`rotate(${a})`} fill="#5d9e45"/>)}
          <circle r="1.6" cy="-4" fill="#f4a6be"/>
        </symbol>
        <symbol id="tour-tree" overflow="visible">
          <ellipse cx="8" cy="10" rx="34" ry="30" style={{ fill: 'var(--m-shadow)' }}/>
          <circle r="31" style={{ fill: 'var(--m-tree-2)' }}/>
          <circle cx="-4" cy="-4" r="26" style={{ fill: 'var(--m-tree)' }}/>
          <circle cx="14" cy="-10" r="12" style={{ fill: 'var(--m-tree)' }}/>
          <circle cx="-12" cy="-12" r="11" style={{ fill: 'var(--m-tree-hl)' }}/>
          <circle cx="4" cy="-18" r="6" style={{ fill: 'var(--m-tree-hl)' }}/>
        </symbol>
      </defs>

      <rect width={frame.w} height={geo.h} fill="url(#tour-mow)" opacity="0.55"/>
      <path d={decor.tufts[0]} className="fill-none stroke-[var(--m-tuft)]" strokeWidth="1.6" strokeLinecap="round"/>
      <path d={decor.tufts[1]} className="fill-none stroke-[var(--m-tuft-2)]" strokeWidth="1.6" strokeLinecap="round"/>

      {decor.river && (
        <g>
          <path d={decor.river} className="fill-[var(--m-bank)] stroke-[var(--m-bank)]" strokeWidth="14" strokeLinejoin="round"/>
          <path d={decor.river} className="fill-[var(--m-river)]"/>
          <path d={decor.flow[1]} className="fill-none stroke-[var(--m-river-2)]" strokeWidth="14" strokeLinecap="round" opacity="0.5"/>
          {decor.flow.map((d, i) => (
            <path key={i} d={d} className={clsx('tour-flow fill-none stroke-[var(--m-foam)]', i !== 1 && 'tour-flow-slow')} strokeWidth="1.8" strokeLinecap="round" opacity="0.7"/>
          ))}
          {decor.pads.map((pad, i) => (
            <g key={i} transform={`translate(${pad.x} ${pad.y}) rotate(${pad.a})`}>
              <path d="M0 0L7.5-2.5A8 8 0 1 0 7.5 2.5Z" className="fill-[var(--m-pad)]"/>
            </g>
          ))}
          {decor.rocks.map((rock, i) => (
            <g key={i} transform={`translate(${rock.x} ${rock.y}) scale(${rock.s})`}>
              <ellipse rx="10" ry="7" className="fill-[var(--m-rock-2)]"/>
              <ellipse cx="-2" cy="-2" rx="7" ry="4.5" className="fill-[var(--m-rock)]"/>
            </g>
          ))}
        </g>
      )}

      {decor.flowers.map((flower, i) => (
        <use key={i} href={['#tour-daisy', '#tour-poppy', '#tour-buttercup', '#tour-clover'][flower.kind]} x={flower.x} y={flower.y}/>
      ))}

      {/* The path, and the footprints you leave on it */}
      <path d={geo.d} className="fill-none stroke-[var(--m-path-edge)]" strokeWidth={pathWidth + 7} strokeLinecap="round" strokeLinejoin="round"/>
      <path d={geo.d} className="fill-none stroke-[var(--m-path)]" strokeWidth={pathWidth} strokeLinecap="round" strokeLinejoin="round"/>
      {decor.pebbles.map((pebble, i) => <circle key={i} cx={pebble.x} cy={pebble.y} r={pebble.r} className="fill-[var(--m-pebble)]"/>)}
      {/* The worn track behind the hiker, growing as you walk */}
      <path
        ref={walked}
        d={geo.d}
        className="fill-none stroke-[var(--m-step)]"
        strokeWidth={frame.mobile ? 5 : 7}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="0 99999"
        opacity="0.6"
      />

      {decor.sheep.map((sheep, i) => (
        <g key={i} transform={`translate(${sheep.x} ${sheep.y}) rotate(${sheep.a})`}>
          <ellipse cx="3" cy="4" rx="16" ry="12" style={{ fill: 'var(--m-shadow)' }}/>
          <g className="tour-sheep-head" style={{ '--d': `${sheep.d}s` } as React.CSSProperties}>
            <ellipse cx="0" cy="15" rx="5" ry="6.5" className="fill-[var(--m-sheep-face)]"/>
            <ellipse cx="-5" cy="13" rx="3" ry="1.6" className="fill-[var(--m-sheep-face)]"/>
            <ellipse cx="5" cy="13" rx="3" ry="1.6" className="fill-[var(--m-sheep-face)]"/>
          </g>
          {[[-6, -6], [6, -6], [-8, 3], [8, 3], [0, -9], [0, 6], [0, -1]].map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r="7" className="fill-[var(--m-sheep)]"/>
          ))}
        </g>
      ))}

      {decor.trees.map((tree, i) => (
        <use key={i} href="#tour-tree" transform={`translate(${tree.x} ${tree.y}) scale(${tree.s})`}/>
      ))}

      {decor.butterflies.map((butterfly, i) => (
        <g key={i} transform={`translate(${butterfly.x} ${butterfly.y}) scale(0.75)`}>
          <g className="cv-flutter" style={{ '--d': `${butterfly.d}s` } as React.CSSProperties}><ButterflyShape/></g>
        </g>
      ))}

      {decor.flies.map((fly, i) => (
        <circle key={i} cx={fly.x} cy={fly.y} r="2.4" className="tour-fly fill-[var(--m-firefly)]" style={{ '--d': `${fly.d}s` } as React.CSSProperties}/>
      ))}
    </svg>
  )
}

function Checkpoint({ category, reached, active }: { category: Entry['category'], reached: boolean, active: boolean }) {
  return (
    <svg viewBox="-30 -30 60 60" className="h-14 w-14 overflow-visible" aria-hidden="true">
      <circle r="24" className={clsx('transition duration-500', active ? 'fill-[var(--m-path-edge)]' : 'fill-[var(--m-path)]')}/>
      <circle r="24" className="fill-none stroke-[var(--m-path-edge)]" strokeWidth="3"/>
      {active && <circle r="29" className="tour-spin fill-none stroke-card" strokeWidth="2" strokeDasharray="4 6"/>}
      <g transform="scale(0.72)" className={clsx('transition duration-500', !reached && 'opacity-80 saturate-[0.6]')}>
        <Bloom category={category}/>
      </g>
    </svg>
  )
}

function FinishFlag() {
  return (
    <svg viewBox="0 0 60 70" className="h-16 w-14 overflow-visible" aria-hidden="true">
      <ellipse cx="18" cy="64" rx="14" ry="5" className="fill-[var(--m-shadow)]"/>
      <rect x="16" y="6" width="4" height="58" rx="2" className="fill-[var(--m-wood-2)]"/>
      <g className="tour-flag">
        <path d="M20 8h30l-8 10 8 10H20Z" className="fill-[var(--g-vol)]"/>
        <path d="M20 8h10v10H20Zm10 10h10v10H30Z" className="fill-[var(--g-vol-2)]"/>
      </g>
    </svg>
  )
}

/** The hiker from above, facing down the path. */
function Hiker() {
  return (
    <>
      <ellipse cx="2" cy="3" rx="14" ry="12" className="fill-[var(--m-shadow)]"/>
      <ellipse cx="-5" cy="10" rx="3.3" ry="4.6" className="tour-foot fill-[#3a2c24]"/>
      <ellipse cx="5" cy="10" rx="3.3" ry="4.6" className="tour-foot fill-[#3a2c24]"/>
      <circle cx="-12" cy="2" r="3.4" className="fill-[var(--m-skin)]"/>
      <circle cx="12" cy="2" r="3.4" className="fill-[var(--m-skin)]"/>
      <ellipse cx="0" cy="1" rx="12" ry="8.5" className="fill-[var(--m-shirt)]"/>
      <rect x="-8.5" y="-13" width="17" height="12" rx="4.5" className="fill-[var(--m-pack)]"/>
      <rect x="-5.5" y="-11" width="11" height="4" rx="2" className="fill-[var(--m-pack-2)]"/>
      <circle cx="0" cy="3" r="7.6" className="fill-[var(--m-hair)]"/>
      <ellipse cx="0" cy="7.5" rx="5" ry="3" className="fill-[var(--m-skin)]"/>
    </>
  )
}

function Ladybug() {
  return (
    <svg viewBox="-12 -12 24 24" className="h-6 w-6 rotate-180 drop-shadow" aria-hidden="true">
      <circle cx="0" cy="-7" r="4.5" fill="#1d1d1f"/>
      <ellipse rx="8.5" ry="9" fill="#e5483b"/>
      <path d="M0-9V9" stroke="#1d1d1f" strokeWidth="1.2"/>
      <circle cx="-4" cy="-2" r="1.8" fill="#1d1d1f"/>
      <circle cx="4" cy="-2" r="1.8" fill="#1d1d1f"/>
      <circle cx="-3.5" cy="4.5" r="1.5" fill="#1d1d1f"/>
      <circle cx="3.5" cy="4.5" r="1.5" fill="#1d1d1f"/>
    </svg>
  )
}
