'use client'

import React, {useEffect, useRef, useState} from 'react'
import clsx from 'clsx'
import {Dialog, DialogPanel, DialogTitle} from '@headlessui/react'
import {
  ArrowDownIcon, ArrowDownTrayIcon, ArrowLeftIcon, ArrowRightIcon,
  ChatBubbleLeftRightIcon, ChevronDownIcon, FlagIcon, MapPinIcon, XMarkIcon,
} from '@heroicons/react/20/solid'
import {
  currentMonth, entries, formatDuration, formatPeriod,
  honours, isOngoing, languages, loc, months, skills,
} from '@/data/cv'
import {Seal} from '@/components/home/Seal'
import {Blossom} from '@/components/Blossom'
import {MiniBloom} from '@/components/cv/Blooms'
import type {TourLabels} from '@/components/cv/TourTrigger'

const scenes: Record<string, string> = {
  freelance: 'study',
  abitur: 'bridge',
  bsc: 'campus',
  council: 'fair',
  incs: 'workshop',
  infinos: 'winter',
  tutor: 'library',
  'st-andrews': 'scotland',
}

const firstYear = '2022-01'
const visits = entries
  .map(entry => {
    // School started before the walk. Visit it at graduation.
    const completed = entry.start < firstYear
    return { entry, completed, date: completed ? entry.end ?? '' : entry.start }
  })
  .filter(visit => visit.date >= firstYear)
  .sort((a, b) => months(a.date) - months(b.date))

type Visit = typeof visits[number]

type TourProps = { locale: string, labels: TourLabels, onClose: () => void }

export function CvTour({open, ...props}: TourProps & {open: boolean}) {
  return (
    <Dialog open={open} onClose={props.onClose} className="relative z-[70]">
      <DialogPanel transition className="tour fixed inset-0 isolate overflow-hidden bg-bg transition duration-500 data-closed:opacity-0">
        <Walk {...props}/>
      </DialogPanel>
    </Dialog>
  )
}

function Walk({ locale, labels, onClose }: TourProps) {
  const [active, setActive] = useState(0)
  const scroller = useRef<HTMLOListElement>(null)
  const route = useRef<HTMLDivElement>(null)
  const stops = [
    { name: labels.startTitle, year: firstYear.slice(0, 4), scene: 'trailhead' },
    ...visits.map(({ entry, date }) => ({
      name: loc(entry.short, locale), year: date.slice(0, 4), scene: scenes[entry.id] ?? 'day',
    })),
    { name: labels.finishTitle, year: currentMonth().slice(0, 4), scene: 'night' },
  ]
  const last = stops.length - 1

  // Use the real chapter heights. Long entries can extend past a screen on phones.
  useEffect(() => {
    const list = scroller.current
    if (!list) return
    const chapters = Array.from(list.children) as HTMLElement[]
    const track = () => {
      const center = list.scrollTop + list.clientHeight / 2
      let progress = 0
      for (const [index, chapter] of chapters.entries()) {
        const height = chapter.offsetHeight
        const distance = center - chapter.offsetTop
        if (distance < 0) break
        progress = index + distance / height - .5
      }
      progress = Math.max(0, Math.min(last, progress))
      if (list.scrollTop === 0) progress = 0
      if (list.scrollTop + list.clientHeight >= list.scrollHeight - 1) progress = last
      route.current?.style.setProperty('--walked', (progress / last * 100) + '%')
      setActive(Math.round(progress))
    }
    const observer = new ResizeObserver(track)
    chapters.forEach(chapter => observer.observe(chapter))
    list.addEventListener('scroll', track, { passive: true })
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', track)
    }
  }, [last])

  function goTo(index: number) {
    const list = scroller.current
    const chapter = list?.children[index] as HTMLElement | undefined
    if (!list || !chapter) return
    list.scrollTo({top: chapter.offsetTop, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
  }

  return (
    <div
      className="h-full"
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key === 'ArrowRight') goTo(active + 1)
        if (event.key === 'ArrowLeft') goTo(active - 1)
      }}
    >
      <div className="tour-scenery" aria-hidden="true">
        {stops.map(({scene}, index) => (
          <div
            key={index}
            className={clsx('tour-painting', index === active && 'is-current', !index && 'trailhead-art')}
            style={index ? {backgroundImage: `url('/scene/${scene}.webp')`} : undefined}
          >
            {index === last && <span className="tour-moon"/>}
          </div>
        ))}
        <Motes scene={stops[active].scene}/>
      </div>
      <ol
        ref={scroller}
        className="tour-scroll"
        tabIndex={0}
        data-autofocus
      >
        <li>
          <article className="tour-page">
            <p className="kicker"><MapPinIcon className="size-4 text-bloom"/>Bonn · {stops[0].year}</p>
            <h2 className="display tour-title">{labels.startTitle}</h2>
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-ink/80">{labels.startLead}</p>
            <button type="button" onClick={() => goTo(1)} className="mt-6 inline-flex cursor-pointer items-center gap-3 rounded-full bg-btn px-6 py-3.5 font-semibold text-btn-ink transition hover:scale-105">
              {labels.go}
              <ArrowDownIcon className="size-4"/>
            </button>
            <Backpack locale={locale} labels={labels}/>
          </article>
        </li>
        {visits.map(visit => (
          <li key={visit.entry.id}>
            <Chapter visit={visit} locale={locale} labels={labels}/>
          </li>
        ))}
        <li>
          <article className="tour-page">
            <FinishCard labels={labels} onClose={onClose}/>
          </article>
        </li>
      </ol>

      <header className="tour-header">
        <DialogTitle className="flex items-center gap-2">
          <Blossom className="size-7 shrink-0"/>
          <span className="display font-semibold">{labels.heading}</span>
        </DialogTitle>
        <span className="mr-2 ml-auto font-semibold tabular-nums" aria-live="polite">
          {stops[active].year}<span className="sr-only"> · {stops[active].name}</span>
        </span>
        <button type="button" onClick={onClose} aria-label={labels.close} className="tour-arrow">
          <XMarkIcon className="size-6"/>
        </button>
      </header>

      <nav className="tour-nav" aria-label={labels.jump}>
        <button type="button" onClick={() => goTo(active - 1)} disabled={!active} aria-label={labels.previous} className="tour-arrow">
          <ArrowLeftIcon className="size-5"/>
        </button>
        <div className="tour-route" ref={route}>
          {stops.map(({name, year}, index) => (
            <button
              type="button"
              key={index}
              aria-label={`${labels.jump} · ${year} · ${name}`}
              aria-current={active === index ? 'step' : undefined}
              className="tour-stop"
              style={{left: (index / last * 100) + '%'}}
              onClick={() => goTo(index)}
            >
              <span className="tour-tip">{year} · {name}</span>
              {index === last ? <FlagIcon className="size-5"/> :
                index === 0 ? <MapPinIcon className="size-5"/> :
                <MiniBloom category={visits[index - 1].entry.category}/>}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => goTo(active + 1)} disabled={active === last} aria-label={labels.next} className="tour-arrow">
          <ArrowRightIcon className="size-5"/>
        </button>
      </nav>
    </div>
  )
}

function Motes({ scene }: { scene: string }) {
  return (
    <div className={clsx('tour-motes', {
      'tour-snow': scene === 'winter',
      'tour-petals': scene === 'trailhead',
      'tour-leaves': scene === 'campus' || scene === 'fair',
    })}>
      {Array.from({ length: 25 }, (_, i) => (
        <i key={i} style={{
          left: (i * 37 % 100) + '%',
          top: (i * 23 % 100) + '%',
          animationDuration: (6 + i % 7) + 's',
          animationDelay: -(i * 1.23) + 's',
        }}/>
      ))}
    </div>
  )
}

function Chapter({ visit, locale, labels }: { visit: Visit, locale: string, labels: TourLabels }) {
  const { entry, completed } = visit
  const badges = honours.filter(honour => honour.entry === entry.id)
  return (
    <article className="tour-page">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <MiniBloom category={entry.category} className="h-8 w-8"/>
        <span className="font-hand text-[1.6rem] leading-none text-ink/70">
          {completed ? `${labels.graduated} · ${entry.end?.slice(0, 4)}` : formatPeriod(entry, locale, labels.present)}
        </span>
        {isOngoing(entry) && (
          <span className="rounded-full bg-sun-soft px-2.5 py-1 text-xs font-semibold text-ink/80">{labels.ongoing}</span>
        )}
      </div>
      <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink/65">{labels.groups[entry.category]}</p>
      <h3 className="display mt-2 text-[clamp(1.8rem,3vw,2.65rem)] max-[370px]:text-2xl text-balance font-semibold leading-[1.08]">{loc(entry.title, locale)}</h3>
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
  )
}

function Backpack({ locale, labels }: { locale: string, labels: TourLabels }) {
  const certificates = honours.filter((honour) => !honour.entry)
  return (
    <details className="group mt-7 border-t border-dashed pt-4">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-leaf" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M8 6V5a4 4 0 0 1 8 0v1"/><rect x="4" y="6" width="16" height="15" rx="4"/><path d="M8 13h8v4H8z"/>
        </svg>
        {labels.packed}
        <ChevronDownIcon className="ml-auto size-4 transition-transform group-open:rotate-180"/>
      </summary>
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
    </details>
  )
}

function FinishCard({ labels, onClose }: { labels: TourLabels, onClose: () => void }) {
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
        <a
          href="#contact"
          onClick={onClose}
          className="flex h-12 items-center gap-2 rounded-full bg-ink/[0.07] px-6 text-[15px] font-semibold transition duration-300 ease-spring hover:bg-ink/[0.12] active:scale-95"
        >
          <ChatBubbleLeftRightIcon className="h-4 w-4"/>
          {labels.contact}
        </a>
      </div>
    </div>
  )
}
