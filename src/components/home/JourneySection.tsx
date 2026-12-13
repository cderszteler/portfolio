import React from "react";
import {Container} from "@/components/Container";
import {Journey} from "@/components/journey/Journey";
import {SectionHeading} from "@/components/home/SectionHeading";
import {CountUp} from "@/components/home/CountUp";
import {Seal} from "@/components/home/Seal";
import {currentMonth, honours, languages, loc, months, skills} from "@/data/cv";
import {Translation} from "@/app/i18n";

export function JourneySection({ t, locale }: { t: Translation, locale: string }) {
  const years = Math.floor((months(currentMonth()) - months('2022-01')) / 12)

  return (
    <section id="journey" className="relative pb-8">
      <Trail/>
      <Container className="relative">
        <SectionHeading
          center
          kicker={t('journey.kicker')}
          title={t('journey.title')}
          lead={t('journey.lead')}
          className="max-w-3xl pt-24 sm:pt-32"
        />
        <div className="reveal mt-12 sm:mt-16">
          <Journey
            locale={locale}
            labels={{
              filters: {
                all: t('journey.filters.all'),
                work: t('journey.filters.work'),
                education: t('journey.filters.education'),
                volunteering: t('journey.filters.volunteering'),
              },
              today: t('journey.today'),
              present: t('journey.present'),
              ongoing: t('journey.ongoing'),
              earlier: t('journey.earlier'),
              later: t('journey.later'),
              hint: t('journey.hint'),
              swipe: t('journey.swipe'),
            }}
          />
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {[
            { value: <CountUp from={6} to={1} decimals={1} locale={locale} duration={1800}/>, label: t('stats.grade'), color: 'text-leaf' },
            { value: <CountUp from={0} to={years} suffix="+" locale={locale}/>, label: t('stats.years'), color: 'text-sky' },
            { value: <CountUp from={0} to={2} locale={locale}/>, label: t('stats.universities'), color: 'text-bloom' },
            { value: <CountUp from={0} to={languages.length} locale={locale}/>, label: t('stats.languages'), color: 'text-sun' },
          ].map((stat, i) => (
            <div key={i} className="card reveal flex flex-col-reverse justify-end px-6 py-6 sm:px-7">
              <dt className="mt-1 text-sm leading-snug text-ink/65">{stat.label}</dt>
              <dd className={`display text-[clamp(2.6rem,5vw,3.6rem)] font-semibold leading-none ${stat.color}`}>{stat.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-24 sm:mt-32">
          <SectionHeading kicker={t('honours.kicker')} title={t('honours.title')} color="sun"/>
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {honours.map((honour) => (
              <li key={honour.id} className="card reveal group flex flex-col items-center px-6 pb-7 pt-8 text-center">
                <Seal
                  kind={honour.kind}
                  label={honour.kind === 'grade' ? (locale === 'de' ? '1,0' : '1.0') : honour.kind === 'certificate' ? 'C1' : undefined}
                  className="h-24 w-24 text-ink transition-transform duration-700 ease-spring group-hover:-rotate-6 group-hover:scale-110"
                />
                <p className="display mt-5 text-xl font-semibold">{loc(honour.title, locale)}</p>
                <p className="mt-1.5 text-sm leading-snug text-ink/70">{loc(honour.detail, locale)}</p>
                <p className="mt-3 text-xs font-medium uppercase tracking-[0.1em] text-ink/45">
                  {loc(honour.issuer, locale)}{honour.year ? ` · ${honour.year}` : ''}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="card reveal px-6 py-7 sm:px-8">
              <h3 className="display text-2xl font-semibold">{t('skills.title')}</h3>
              <dl className="mt-5 space-y-4">
                {skills.map((group) => (
                  <div key={group.group.en} className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
                    <dt className="w-28 shrink-0 text-sm text-ink/55">{loc(group.group, locale)}</dt>
                    <dd className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <span key={item} className="rounded-full bg-leaf-soft px-3.5 py-1.5 text-sm font-medium text-leaf transition duration-300 ease-spring hover:-translate-y-0.5">
                          {item}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="card reveal px-6 py-7 sm:px-8">
              <h3 className="display text-2xl font-semibold">{t('skills.languages')}</h3>
              <ul className="mt-5 space-y-4">
                {languages.map((language) => (
                  <li key={language.name.en} className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">{loc(language.name, locale)}</p>
                      <p className="text-sm text-ink/55">{loc(language.level, locale)}</p>
                    </div>
                    <span className="flex gap-1.5" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <span key={dot} className={`h-2.5 w-2.5 rounded-full ${dot <= language.score ? 'bg-sky' : 'bg-ink/10'}`}/>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

/** The footpath from the hero meanders on down to the journey. */
function Trail() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 140"
      preserveAspectRatio="none"
      className="pointer-events-none absolute left-[calc(50%-100px+clamp(30px,2.8vw,60px))] top-0 h-24 w-[200px] overflow-visible sm:h-32"
    >
      <path className="trail" d="M100 -4C104 30 60 50 70 80S118 112 100 136" fill="none" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
    </svg>
  )
}
