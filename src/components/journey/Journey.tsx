'use client'

import React, {useEffect, useRef, useState} from 'react'
import clsx from 'clsx'
import {AcademicCapIcon, ArrowLeftIcon, ArrowRightIcon, BriefcaseIcon, HeartIcon} from '@heroicons/react/20/solid'
import {
  type Category,
  currently,
  currentMonth,
  entries,
  type Entry,
  formatDuration,
  formatPeriod,
  isOngoing,
  loc,
  milestones,
  months,
} from '@/data/cv'

export type JourneyLabels = {
  filters: Record<'all' | Category, string>
  today: string
  present: string
  ongoing: string
  earlier: string
  later: string
  hint: string
  swipe: string
}

type Filter = 'all' | Category

const lanes: Category[] = ['work', 'education', 'volunteering']

const tone: Record<Category, { solid: string, soft: string, dot: string, text: string, icon: React.ComponentType<{ className?: string }> }> = {
  work: { solid: 'bg-leaf text-bg', soft: 'bg-leaf-soft text-leaf', dot: 'bg-leaf', text: 'text-leaf', icon: BriefcaseIcon },
  education: { solid: 'bg-sky text-bg', soft: 'bg-sky-soft text-sky', dot: 'bg-sky', text: 'text-sky', icon: AcademicCapIcon },
  volunteering: { solid: 'bg-bloom text-bg', soft: 'bg-bloom-soft text-bloom', dot: 'bg-bloom', text: 'text-bloom', icon: HeartIcon },
}

const ROW = 46
const LANE_PAD = 14
const RECENT = months('2022-01')

const ordered = [...entries].sort(
  (a, b) => months(a.start) - months(b.start) || months(a.end ?? '9999-12') - months(b.end ?? '9999-12'),
)
const SQUEEZE = 0.4

/** Puts overlapping entries of one lane on separate rows. */
function pack(list: Entry[], now: number) {
  const ends: number[] = []
  const rows = new Map<string, number>()
  for (const entry of [...list].sort((a, b) => months(a.start) - months(b.start))) {
    const start = months(entry.start)
    const end = entry.end ? months(entry.end) : now
    let row = ends.findIndex((last) => start >= last)
    if (row === -1) {
      row = ends.length
      ends.push(end)
    } else {
      ends[row] = end
    }
    rows.set(entry.id, row)
  }
  return { count: Math.max(1, ends.length), rows }
}

export function Journey({ locale, labels }: { locale: string, labels: JourneyLabels }) {
  const now = months(currentMonth())
  const rangeStart = months('2016-01')
  const rangeEnd = now + 10
  // School years take less room so the busy recent years get more.
  const warp = (m: number) => (m < RECENT ? (m - RECENT) * SQUEEZE : m - RECENT)
  const pos = (m: number) => ((warp(m) - warp(rangeStart)) / (warp(rangeEnd) - warp(rangeStart))) * 100
  const years: number[] = []
  for (let m = rangeStart; m <= rangeEnd; m += 12) years.push(m)
  const layout = Object.fromEntries(
    lanes.map((lane) => [lane, pack(entries.filter((e) => e.category === lane), now)]),
  ) as Record<Category, ReturnType<typeof pack>>

  const [filter, setFilter] = useState<Filter>('all')
  const [selectedId, setSelectedId] = useState<string>(() => currently()?.id ?? ordered[ordered.length - 1].id)
  const visible = ordered.filter((entry) => filter === 'all' || entry.category === filter)
  const selected = entries.find((entry) => entry.id === selectedId) ?? ordered[0]
  const index = visible.findIndex((entry) => entry.id === selected.id)

  const scroller = useRef<HTMLDivElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())

  // On narrow screens the chart scrolls sideways: start at "today".
  useEffect(() => {
    const element = scroller.current
    if (element) element.scrollLeft = element.scrollWidth
  }, [])

  const select = (entry: Entry, focus = false) => {
    setSelectedId(entry.id)
    const button = buttons.current.get(entry.id)
    const element = scroller.current
    if (button && element && element.scrollWidth > element.clientWidth) {
      element.scrollTo({ left: button.offsetLeft - element.clientWidth / 2 + button.offsetWidth / 2, behavior: 'smooth' })
    }
    if (focus) button?.focus({ preventScroll: true })
  }

  const step = (direction: 1 | -1, focus = false) => {
    if (!visible.length) return
    const current = index === -1 ? (direction === 1 ? -1 : visible.length) : index
    const next = visible[Math.min(visible.length - 1, Math.max(0, current + direction))]
    if (next) select(next, focus)
  }

  const changeFilter = (next: Filter) => {
    setFilter(next)
    if (next !== 'all' && selected.category !== next) {
      const candidates = ordered.filter((entry) => entry.category === next)
      const pick = candidates.find((entry) => isOngoing(entry)) ?? candidates[candidates.length - 1]
      if (pick) select(pick)
    }
  }

  const laneHeight = (lane: Category) => layout[lane].count * ROW + LANE_PAD * 2

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-7">
        <div role="radiogroup" aria-label={labels.filters.all} className="flex flex-wrap gap-2">
          {(['all', ...lanes] as Filter[]).map((option) => {
            const active = filter === option
            const count = option === 'all' ? entries.length : entries.filter((e) => e.category === option).length
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => changeFilter(option)}
                className={clsx(
                  'flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition duration-300 ease-spring active:scale-95',
                  active ? 'bg-btn text-btn-ink' : 'bg-ink/[0.06] text-ink/75 hover:bg-ink/[0.1]',
                )}
              >
                {option !== 'all' && <span className={clsx('h-2 w-2 rounded-full', tone[option].dot)}/>}
                {labels.filters[option]}
                <span className={clsx('tabular-nums', active ? 'opacity-60' : 'opacity-45')}>{count}</span>
              </button>
            )
          })}
        </div>
        <p className="hidden items-center gap-1.5 text-sm text-ink/50 lg:flex">
          {labels.hint}
          <kbd className="grid h-6 w-6 place-items-center rounded-md border bg-card shadow-[0_1px_0_rgb(0_0_0/0.08)]"><ArrowLeftIcon className="h-3.5 w-3.5"/></kbd>
          <kbd className="grid h-6 w-6 place-items-center rounded-md border bg-card shadow-[0_1px_0_rgb(0_0_0/0.08)]"><ArrowRightIcon className="h-3.5 w-3.5"/></kbd>
        </p>
      </div>

      <div className="mt-6 flex">
        {/* Lane labels */}
        <div className="shrink-0 border-r border-dashed pl-5 sm:pl-8">
          <div className="h-[5.75rem]"/>
          {lanes.map((lane) => {
            const Icon = tone[lane].icon
            return (
              <div
                key={lane}
                style={{ height: laneHeight(lane) }}
                className={clsx(
                  'flex items-start gap-2 border-t border-dashed pr-3 pt-[1.65rem] text-sm font-medium transition-opacity duration-500 sm:w-36 sm:pr-4',
                  filter !== 'all' && filter !== lane && 'opacity-35',
                )}
              >
                <span className={clsx('grid h-7 w-7 shrink-0 place-items-center rounded-full', tone[lane].soft)}>
                  <Icon className="h-4 w-4"/>
                </span>
                <span className="hidden pt-1 sm:block">{labels.filters[lane]}</span>
              </div>
            )
          })}
          <div className="h-12"/>
        </div>

        {/* The chart */}
        <div
          ref={scroller}
          className="relative min-w-0 flex-1 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]"
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
              event.preventDefault()
              step(event.key === 'ArrowRight' ? 1 : -1, true)
            }
          }}
        >
          <div className="min-w-[880px] pl-7 pr-10">
          <div className="relative">
            {/* Year grid */}
            {years.map((m) => (
              <span key={m} aria-hidden="true" className="absolute bottom-12 top-7 w-px bg-ink/[0.07]" style={{ left: `${pos(m)}%` }}/>
            ))}
            <div className="relative h-7">
              {years.map((m) => (
                <span key={m} className={clsx('absolute top-0 -translate-x-1/2 text-xs font-medium tabular-nums', m < RECENT ? 'text-ink/30' : 'text-ink/50')} style={{ left: `${pos(m)}%` }}>
                  {Math.floor(m / 12)}
                </span>
              ))}
            </div>

            {/* Milestones: a flag that would hit its neighbour goes up a row */}
            <div className="relative h-16">
              {milestones.map((milestone, i) => {
                const left = pos(months(milestone.date))
                const raised = i > 0 && left - pos(months(milestones[i - 1].date)) < 16 && i % 2 === 1
                return (
                  <div key={milestone.date} className="absolute bottom-0 flex items-end" style={{ left: `${left}%` }}>
                    <span className={clsx('w-px bg-sun', raised ? 'h-[3.4rem]' : 'h-8')}/>
                    <span className={clsx(
                      '-ml-px flex items-center gap-1.5 whitespace-nowrap rounded-r-full bg-sun-soft py-0.5 pl-2 pr-2.5 text-xs font-medium text-ink/80',
                      raised ? 'mb-[2.55rem]' : 'mb-[1.15rem]',
                    )}>
                      <svg viewBox="0 0 12 12" aria-hidden="true" className="h-3 w-3 fill-sun"><path d="M2 1h7l-2 2.5L9 6H3v5H2Z"/></svg>
                      {loc(milestone.label, locale)}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Lanes */}
            {lanes.map((lane) => (
              <div key={lane} className="relative border-t border-dashed" style={{ height: laneHeight(lane) }}>
                {entries.filter((entry) => entry.category === lane).map((entry) => {
                  const start = months(entry.start)
                  const ongoing = !entry.end || months(entry.end) >= now
                  const end = entry.end ? Math.min(months(entry.end), now) : now
                  const compact = end - start < 5
                  const left = pos(start)
                  const width = Math.max(0, pos(end) - left)
                  const anchorRight = compact && left > 82
                  const active = entry.id === selected.id
                  const dimmed = filter !== 'all' && filter !== lane
                  return (
                    <button
                      key={entry.id}
                      ref={(element) => {
                        if (element) buttons.current.set(entry.id, element)
                        else buttons.current.delete(entry.id)
                      }}
                      type="button"
                      aria-pressed={active}
                      tabIndex={dimmed ? -1 : active ? 0 : -1}
                      onClick={() => select(entry)}
                      onFocus={() => { if (!active) setSelectedId(entry.id) }}
                      className={clsx(
                        'group absolute flex h-9 items-center gap-2 overflow-hidden whitespace-nowrap rounded-full px-3.5 text-left text-sm font-semibold outline-offset-2 transition-[background-color,color,box-shadow,opacity,translate,scale] duration-500 ease-spring',
                        active ? clsx(tone[lane].solid, 'z-10 -translate-y-0.5 shadow-[0_10px_24px_-10px_rgb(0_0_0/0.45)]') : clsx(tone[lane].soft, 'hover:-translate-y-0.5'),
                        dimmed && 'pointer-events-none opacity-25',
                        compact && 'justify-center',
                      )}
                      style={{
                        top: LANE_PAD + layout[lane].rows.get(entry.id)! * ROW,
                        ...(anchorRight
                          ? { right: `${100 - pos(end)}%` }
                          : { left: `${left}%` }),
                        ...(compact ? {} : { width: `calc(${width}% - 3px)` }),
                      }}
                    >
                      <span className="truncate">{loc(entry.short, locale)}</span>
                      {ongoing && !compact && (
                        <span className="relative ml-auto flex h-2 w-2 shrink-0">
                          <span className={clsx('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', active ? 'bg-bg' : tone[lane].dot)}/>
                          <span className={clsx('relative inline-flex h-2 w-2 rounded-full', active ? 'bg-bg' : tone[lane].dot)}/>
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            ))}

            {/* Today */}
            <div aria-hidden="true" className="pointer-events-none absolute bottom-0 top-[5.75rem]" style={{ left: `${pos(now)}%` }}>
              <span className="absolute bottom-10 top-0 w-0 border-l-2 border-dashed border-sun"/>
              <span className="absolute bottom-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-sun px-2.5 py-1 text-xs font-semibold text-[#3a2a06]">
                {labels.today}
              </span>
            </div>
            <div className="h-12 border-t border-dashed"/>
          </div>
          </div>
        </div>
      </div>
      <p className="border-t border-dashed px-5 py-2 text-center text-xs text-ink/45 sm:hidden">{labels.swipe}</p>

      <Detail
        key={selected.id}
        entry={selected}
        locale={locale}
        labels={labels}
        onPrevious={index > 0 ? () => step(-1) : undefined}
        onNext={index !== -1 && index < visible.length - 1 ? () => step(1) : undefined}
      />
    </div>
  )
}

function Detail({ entry, locale, labels, onPrevious, onNext }: {
  entry: Entry
  locale: string
  labels: JourneyLabels
  onPrevious?: () => void
  onNext?: () => void
}) {
  const style = tone[entry.category]
  const Icon = style.icon
  const ongoing = isOngoing(entry)

  return (
    <div className="grid gap-8 border-t bg-bg-2/60 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12" aria-live="polite">
      <div className="animate-pop">
        <div className="flex flex-wrap items-center gap-2">
          <span className={clsx('flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-3 text-xs font-semibold', style.soft)}>
            <span className={clsx('grid h-5 w-5 place-items-center rounded-full', style.solid)}>
              <Icon className="h-3 w-3"/>
            </span>
            {labels.filters[entry.category]}
          </span>
          {ongoing && (
            <span className="rounded-full bg-sun-soft px-2.5 py-1 text-xs font-semibold text-ink/80">{labels.ongoing}</span>
          )}
        </div>
        <h3 className="display mt-4 text-[2rem] font-semibold leading-tight sm:text-[2.4rem]">{loc(entry.title, locale)}</h3>
        <p className="mt-1 text-lg text-ink/75">
          {loc(entry.org, locale)} <span className="text-ink/35">·</span> {loc(entry.place, locale)}
        </p>
        <p className="mt-3 text-sm font-medium tabular-nums text-ink/55">
          {formatPeriod(entry, locale, labels.present)} <span className="text-ink/30">·</span> {formatDuration(entry, locale)}
        </p>
        <div className="mt-6 flex gap-2">
          <StepButton onClick={onPrevious} label={labels.earlier}><ArrowLeftIcon className="h-4 w-4"/></StepButton>
          <StepButton onClick={onNext} label={labels.later}><ArrowRightIcon className="h-4 w-4"/></StepButton>
        </div>
      </div>
      <div className="animate-pop [animation-delay:80ms]">
        {entry.summary && <p className="text-lg leading-relaxed">{loc(entry.summary, locale)}</p>}
        {entry.highlights.length > 0 && (
          <ul className={clsx('space-y-3', entry.summary && 'mt-5')}>
            {entry.highlights.map((highlight, i) => (
              <li key={i} className="flex gap-3 leading-relaxed text-ink/85">
                <svg viewBox="0 0 16 16" aria-hidden="true" className={clsx('mt-1 h-4 w-4 shrink-0 fill-current', style.text)}>
                  <path d="M3 13C3 7 7 3 13 3c0 6-4 10-10 10Zm0 0 5-5"/>
                </svg>
                {loc(highlight, locale)}
              </li>
            ))}
          </ul>
        )}
        {entry.tags && (
          <div className="mt-6 flex flex-wrap gap-2">
            {entry.tags.map((tag) => (
              <span key={tag} className="rounded-full border px-3 py-1 text-xs font-medium text-ink/70">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StepButton({ onClick, label, children }: { onClick?: () => void, label: string, children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-label={label}
      title={label}
      className="grid h-10 w-10 place-items-center rounded-full bg-ink/[0.07] transition duration-300 ease-spring hover:bg-ink/[0.12] active:scale-90 disabled:opacity-30"
    >
      {children}
    </button>
  )
}
