import React from "react";
import {Container} from "@/components/Container";
import {CvOverview} from "@/components/cv/CvOverview";
import type {TourLabels} from "@/components/cv/TourTrigger";
import {SectionHeading} from "@/components/home/SectionHeading";
import {CountUp} from "@/components/home/CountUp";
import {currentMonth, languages, months} from "@/data/cv";
import {Translation} from "@/app/i18n";

const tourKeys = [
  'previous', 'next', 'title', 'lead', 'open', 'heading', 'close', 'go', 'startTitle', 'startLead',
  'packed', 'graduated', 'badges', 'finishTitle', 'finishLead', 'contact', 'jump',
] as const

export function JourneySection({ t, locale }: { t: Translation, locale: string }) {
  const years = Math.floor((months(currentMonth()) - months('2022-01')) / 12)
  const groups = {
    work: t('journey.groups.work'),
    education: t('journey.groups.education'),
    volunteering: t('journey.groups.volunteering'),
  }
  const tour: TourLabels = {
    ...Object.fromEntries(tourKeys.map((key) => [key, t(`journey.tour.${key}`)])) as Record<typeof tourKeys[number], string>,
    present: t('journey.present'),
    ongoing: t('journey.ongoing'),
    download: t('hero.cv'),
    downloadHref: t('hero.cvHref'),
    groups,
  }

  return (
    <section id="journey" className="relative pb-8">
      <Trail/>
      <Container className="relative">
        <SectionHeading
          center
          kicker={t('journey.kicker')}
          title={t('journey.title')}
          lead={t('journey.lead')}
          className="max-w-3xl pt-16 sm:pt-20"
        />
        <div className="mt-10 sm:mt-12">
          <CvOverview locale={locale} present={t('journey.present')} groups={groups} honoursTitle={t('journey.groups.honours')} tour={tour}/>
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
      className="pointer-events-none absolute left-[calc(50%-100px)] -top-20 h-36 w-[200px] overflow-visible sm:left-[29%] sm:h-40 sm:w-[42%]"
    >
      <path className="trail" d="M163 4C163 48 75 45 90 87S113 110 100 128" fill="none" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
    </svg>
  )
}
