import React from 'react'
import { type Category, type Entry, entries, honours, isOngoing, loc, months, skills, languages } from '@/data/cv'
import { Seal } from '@/components/home/Seal'
import { MiniBloom } from './Blooms'
import { ChevronDownIcon } from '@heroicons/react/20/solid'

const order: Category[] = ['work', 'education', 'volunteering']

function years(entry: Entry, present: string) {
  const start = entry.start.slice(0, 4)
  if (!entry.end || isOngoing(entry)) return `${start} – ${present}`
  const end = entry.end.slice(0, 4)
  return start === end ? start : `${start} – ${end}`
}

export function CvOverview({ locale, groups, present, honoursTitle, skillsTitle }: {
  locale: string
  groups: Record<Category, string>
  present: string
  honoursTitle: string
  skillsTitle: string
}) {
  return (
    <div className="cv-sheet">
      {order.map(category => (
        <section key={category} className="card cv-card">
          <h3 className="display flex items-center gap-2.5 text-2xl font-semibold">
            <MiniBloom category={category} className="size-7"/>
            {groups[category]}
          </h3>
          <ol className="mt-5 space-y-5 border-l border-dashed pl-5">
            {entries.filter(entry => entry.category === category).sort((a, b) => months(b.start) - months(a.start)).map(entry => (
              <li key={entry.id} className="relative">
                <span className="cv-bud"><MiniBloom category={category}/></span>
                <p className="text-[13px] font-medium tabular-nums text-ink/65">{years(entry, present)}</p>
                <p className="mt-0.5 font-semibold leading-snug">{loc(entry.title, locale)}</p>
                <p className="text-[15px] text-ink/70">{loc(entry.org, locale)}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-ink/75">
                  {loc(entry.overview ?? entry.summary ?? entry.highlights[0], locale)}
                </p>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <section className="card cv-card">
        <h3 className="display flex items-center gap-2.5 text-2xl font-semibold">
          <Seal kind="certificate" className="size-7 shrink-0"/>
          {honoursTitle}
        </h3>
        <ul className="mt-5 space-y-4">
          {honours.map(honour => (
            <li key={honour.id} className="flex items-center gap-3.5">
              <Seal kind={honour.kind} className="size-11 shrink-0"
                label={honour.kind === 'grade' ? (locale === 'de' ? '1,0' : '1.0') : honour.kind === 'certificate' ? 'C1' : undefined}/>
              <div>
                <p className="font-semibold leading-snug">{loc(honour.title, locale)}</p>
                <p className="text-[15px] text-ink/70">{loc(honour.detail, locale)} · {loc(honour.issuer, locale)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <details className="group col-span-full text-sm">
        <summary className="mx-auto flex w-fit cursor-pointer items-center gap-2 rounded-full px-4 py-2 font-semibold text-leaf hover:bg-leaf-soft">
          {skillsTitle}<ChevronDownIcon className="size-4 transition-transform group-open:rotate-180"/>
        </summary>
        <div className="mt-3 grid gap-3 rounded-3xl bg-bg-2 p-6 sm:grid-cols-2">
          {skills.map(group => (
            <p key={group.group.en}><strong>{loc(group.group, locale)}</strong> · {group.items.join(', ')}</p>
          ))}
          <p>{languages.map(item => loc(item.name, locale) + ' (' + loc(item.level, locale) + ')').join(', ')}</p>
        </div>
      </details>
    </div>
  )
}
