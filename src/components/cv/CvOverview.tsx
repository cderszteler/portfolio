import React from 'react'
import {type Category, type Entry, entries, honours, isOngoing, loc, months} from '@/data/cv'
import {MiniBloom} from '@/components/cv/Blooms'
import {Seal} from '@/components/home/Seal'
import {TourTrigger, type TourLabels} from '@/components/cv/TourTrigger'

const order: Category[] = ['work', 'education', 'volunteering']

/** "2024 – today", "2022 – 2023" or just "2026". */
function years(entry: Entry, present: string) {
  const start = entry.start.slice(0, 4)
  if (!entry.end || isOngoing(entry)) return `${start} – ${present}`
  const end = entry.end.slice(0, 4)
  return start === end ? start : `${start} – ${end}`
}

export function CvOverview({ locale, groups, present, honoursTitle, tour }: {
  locale: string
  groups: Record<Category, string>
  present: string
  honoursTitle: string
  tour: TourLabels
}) {
  const sections = order.map((category) => ({
    category,
    items: entries.filter((entry) => entry.category === category).sort((a, b) => months(b.start) - months(a.start)),
  }))

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-10">
      <div className="order-last lg:order-first">
        <div className="card reveal grid grid-cols-1 gap-x-12 gap-y-10 p-6 sm:p-10 md:grid-cols-2">
          {sections.map(({ category, items }) => (
            <section key={category}>
              <h3 className="display flex items-center gap-2.5 text-2xl font-semibold">
                <MiniBloom category={category} className="h-7 w-7"/>
                {groups[category]}
              </h3>
              <ol className="mt-5 space-y-5 border-l border-dashed border-[var(--line)] pl-5">
                {items.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span aria-hidden="true" className="absolute -left-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-[var(--line)] ring-1 ring-[var(--line)]"/>
                    <p className="text-[13px] font-medium tabular-nums text-ink/50">{years(entry, present)}</p>
                    <p className="mt-0.5 font-semibold leading-snug">{loc(entry.title, locale)}</p>
                    <p className="text-[15px] text-ink/65">{loc(entry.org, locale)}</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-ink/55">
                      {loc(entry.summary ?? entry.highlights[0], locale)}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <section>
            <h3 className="display flex items-center gap-2.5 text-2xl font-semibold">
              <Seal kind="certificate" className="h-7 w-7 text-ink"/>
              {honoursTitle}
            </h3>
            <ul className="mt-5 space-y-4">
              {honours.map((honour) => (
                <li key={honour.id} className="flex items-center gap-3.5">
                  <Seal
                    kind={honour.kind}
                    label={honour.kind === 'grade' ? (locale === 'de' ? '1,0' : '1.0') : honour.kind === 'certificate' ? 'C1' : undefined}
                    className="h-11 w-11 shrink-0 text-ink"
                  />
                  <div>
                    <p className="font-semibold leading-snug">{loc(honour.title, locale)}</p>
                    <p className="text-[15px] text-ink/60">
                      {loc(honour.detail, locale)} · {loc(honour.issuer, locale)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <div className="reveal lg:sticky lg:top-28">
        <TourTrigger locale={locale} labels={tour}/>
      </div>
    </div>
  )
}
