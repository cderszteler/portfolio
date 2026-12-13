import React from 'react'
import { type Category, type Entry, entries, honours, isOngoing, loc, months, skills, languages } from '@/data/cv'
import { Seal } from '@/components/home/Seal'
import { CvTour, type TourLabels } from '@/components/cv/CvTour'

const order: Category[] = ['work', 'education', 'volunteering']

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
  return (
    <>
      <div className="cv-sheet">
        {order.map(category => (
          <section key={category}>
            <h3 className="display text-2xl font-semibold">{groups[category]}</h3>
            <ol>
              {entries.filter(entry => entry.category === category).sort((a, b) => months(b.start) - months(a.start)).map(entry => (
                <li key={entry.id}>
                  <p className="font-semibold">{loc(entry.title, locale)}</p>
                  <p className="mt-0.5 text-sm text-ink/70">
                    {loc(entry.org, locale)} <span aria-hidden="true">·</span> <span className="whitespace-nowrap">{years(entry, present)}</span>
                  </p>
                </li>
              ))}
            </ol>
          </section>
        ))}
        <div className="cv-honours">
          <h3 className="sr-only">{honoursTitle}</h3>
          {honours.map(honour => (
            <div key={honour.id} title={loc(honour.detail, locale) + ' · ' + loc(honour.issuer, locale)}>
              <Seal kind={honour.kind} className="size-7 shrink-0" />
              {loc(honour.title, locale)}
            </div>
          ))}
          <details>
            <summary className="cursor-pointer font-medium text-leaf">{tour.skills}</summary>
            {skills.map(group => (
              <p key={group.group.en} className="mt-2">
                <strong>{loc(group.group, locale)}</strong> · {group.items.join(', ')}
              </p>
            ))}
            <p className="mt-2">{languages.map(item => loc(item.name, locale) + ' (' + loc(item.level, locale) + ')').join(', ')}</p>
          </details>
        </div>
      </div>
      <CvTour locale={locale} labels={tour} />
    </>
  )
}
