/**
 * Everything the "journey" section shows, in both languages. Edit this file
 * to update the CV on the site; dates drive the timeline, durations and the
 * "currently" line in the hero automatically.
 *
 * Dates are "YYYY-MM". `precision: 'year'` prints only the years (as on the
 * PDF CV) while the month still places the bar on the timeline.
 */

export type Locale = 'en' | 'de'
export type Localized = Record<Locale, string>
export type Category = 'work' | 'education' | 'volunteering'

export type Entry = {
  id: string
  category: Category
  title: Localized
  /** Label on the timeline bar. */
  short: Localized
  org: Localized
  place: Localized
  start: string
  /** Leave out for ongoing entries. */
  end?: string
  precision?: 'month' | 'year'
  /** Short card copy where the balloon journal tells a longer story. */
  overview?: Localized
  summary?: Localized
  highlights: Localized[]
  tags?: string[]
}

export type Milestone = { date: string, label: Localized }

export type Honour = {
  id: string
  title: Localized
  detail: Localized
  issuer: Localized
  year?: string
  kind: 'scholarship' | 'grade' | 'program' | 'certificate'
  /** The CV entry this was earned in, to pin it there on the tour. */
  entry?: string
}

export const entries: Entry[] = [
  {
    id: 'abitur',
    overview: {
      en: 'Graduated with a 1.0, the highest possible grade, with advanced courses in maths and physics.',
      de: 'Abitur mit der Note 1,0 und den Leistungskursen Mathematik und Physik.',
    },
    category: 'education',
    title: { en: 'Abitur', de: 'Abitur' },
    short: { en: 'Abitur', de: 'Abitur' },
    org: { en: 'Heinrich-Böll-Gymnasium', de: 'Heinrich-Böll-Gymnasium' },
    place: { en: 'Troisdorf', de: 'Troisdorf' },
    start: '2016-08',
    end: '2024-06',
    precision: 'year',
    summary: {
      en: 'Two years after my first freelance project, I finished school in Troisdorf.',
      de: 'Zwei Jahre nach meinem ersten Auftrag habe ich in Troisdorf mein Abitur gemacht.',
    },
    highlights: [
      { en: 'Final grade 1.0 (A+ GPA)', de: 'Abschlussnote 1,0' },
      { en: 'Advanced courses in mathematics and physics', de: 'Leistungskurse Mathematik und Physik' },
    ],
  },
  {
    id: 'freelance',
    overview: {
      en: 'Wrote software for start-ups for up to 15 hours a week alongside school.',
      de: 'Neben der Schule bis zu 15 Stunden pro Woche Software für Start-ups entwickelt.',
    },
    category: 'work',
    title: { en: 'Java backend engineer', de: 'Java-Backend-Entwickler' },
    short: { en: 'Freelance', de: 'Freiberuflich' },
    org: { en: 'Freelance', de: 'Freiberuflich' },
    place: { en: 'Remote', de: 'Remote' },
    start: '2022-01',
    end: '2023-12',
    precision: 'year',
    summary: {
      en: 'I was 16 when I landed my first client. Alongside school, I spent up to 15 hours a week writing software for start-ups.',
      de: 'Mit 16 hatte ich meinen ersten Kunden. Neben der Schule schrieb ich bis zu 15 Stunden pro Woche Software für Start-ups.',
    },
    highlights: [
      {
        en: 'Built a robust Spring Boot application that handled over $16 million in monthly revenue',
        de: 'Robuste Spring-Boot-Applikation entwickelt, die über 16 Millionen US-Dollar Monatsumsatz ermöglichte',
      },
      {
        en: 'Adapted and scaled services for a fast-growing number of users',
        de: 'Dienste für eine schnell wachsende Zahl an Nutzern erweitert',
      },
      {
        en: 'Set up and took over the administration of customer servers',
        de: 'Administration von Kundenservern eingerichtet und übernommen',
      },
    ],
    tags: ['Java', 'Spring Boot', 'Linux'],
  },
  {
    id: 'bsc',
    overview: {
      en: 'Member of the Honors Program and recipient of the Deutschlandstipendium.',
      de: 'Teilnehmer am Honors Program und Stipendiat des Deutschlandstipendiums.',
    },
    category: 'education',
    title: { en: 'B.Sc. Computer Science', de: 'B.Sc. Informatik' },
    short: { en: 'B.Sc. Computer Science', de: 'B.Sc. Informatik' },
    org: { en: 'University of Bonn', de: 'Universität Bonn' },
    place: { en: 'Bonn', de: 'Bonn' },
    start: '2024-10',
    precision: 'year',
    summary: {
      en: 'In autumn 2024, I started studying computer science in Bonn. I’d already been writing software for clients for two years.',
      de: 'Im Herbst 2024 begann mein Informatikstudium in Bonn. Da hatte ich schon zwei Jahre lang für Kunden programmiert.',
    },
    highlights: [
      { en: 'Grade 1.0 so far (except for one module)', de: 'Bisher Note 1,0 (abseits eines Moduls)' },
      { en: 'Participant in the Honors Program', de: 'Teilnahme am Honors Program' },
      { en: 'Deutschlandstipendium scholarship holder', de: 'Stipendiat des Deutschlandstipendiums' },
    ],
  },
  {
    id: 'incs',
    category: 'work',
    title: { en: 'Software engineer', de: 'Softwareentwickler' },
    short: { en: 'incs', de: 'incs' },
    org: { en: 'incs GmbH', de: 'incs GmbH' },
    place: { en: 'Remote', de: 'Remote' },
    start: '2024-11',
    end: '2025-12',
    highlights: [
      {
        en: 'Developed visual algorithms that detect driving licence images on Android',
        de: 'Visuelle Algorithmen zur Erkennung von Führerscheinbildern unter Android entwickelt',
      },
      {
        en: 'Maintained and extended a multi-layered .NET architecture that analyses petrol station data worldwide',
        de: 'Eine vielschichtige .NET-Architektur gewartet und erweitert, die weltweit Tankstellendaten analysiert',
      },
      {
        en: 'Built a full-stack application for the image-based analysis of floor plans',
        de: 'Eine Fullstack-Applikation zur bildgestützten Analyse von Grundrissen entwickelt',
      },
    ],
    tags: ['Android', '.NET', 'Computer vision', 'Full-stack'],
  },
  {
    id: 'council',
    overview: {
      en: 'Organised events and coordinated the team as deputy chair.',
      de: 'Veranstaltungen organisiert und als stellvertretender Vorsitzender die Aufgaben im Team koordiniert.',
    },
    category: 'volunteering',
    title: { en: 'Computer science student council', de: 'Fachschaft Informatik' },
    short: { en: 'Student council', de: 'Fachschaft' },
    org: { en: 'University of Bonn', de: 'Universität Bonn' },
    place: { en: 'Bonn', de: 'Bonn' },
    start: '2024-10',
    end: '2026-08',
    precision: 'year',
    highlights: [
      { en: 'I joined the student council, helped run it day to day and organised events.', de: 'In der Fachschaft habe ich Veranstaltungen organisiert und im Tagesgeschäft mitgeholfen.' },
      { en: 'As deputy chair, I coordinated the team’s work.', de: 'Als stellvertretender Vorsitzender des Fachschaftsrats habe ich die Aufgaben im Team koordiniert.' },
    ],
  },
  {
    id: 'infinos',
    category: 'work',
    title: { en: 'Software engineer', de: 'Softwareentwickler' },
    short: { en: 'infinos', de: 'infinos' },
    org: { en: 'infinos GmbH', de: 'infinos GmbH' },
    place: { en: 'Remote', de: 'Remote' },
    start: '2025-12',
    highlights: [
      {
        en: 'Design and build full-stack features with an AI-first approach in a TypeScript monorepo',
        de: 'Konzeption und Umsetzung von Fullstack-Features mit einem KI-first-Ansatz in einem TypeScript-Monorepo',
      },
      {
        en: 'Built a distributed, scalable mobile push notification system from scratch',
        de: 'Ein verteiltes, skalierbares Push-Notification-System von Grund auf entwickelt',
      },
      {
        en: 'Developed a local AI chatbot inside a Chrome extension that knows the user and their context',
        de: 'Einen lokalen KI-Chatbot in einer Chrome-Extension mit nutzer- und kontextbezogenen Informationen entwickelt',
      },
    ],
    tags: ['TypeScript', 'AI', 'Push notifications', 'Chrome extension'],
  },
  {
    id: 'tutor',
    overview: {
      en: 'Taught a two-week maths course for first-year students.',
      de: 'Einen zweiwöchigen Mathematik-Vorkurs für Erstsemester betreut.',
    },
    category: 'volunteering',
    title: { en: 'Tutor for a preliminary course', de: 'Tutor in einem Vorkurs' },
    short: { en: 'Tutor', de: 'Tutor' },
    org: { en: 'University of Bonn', de: 'Universität Bonn' },
    place: { en: 'Bonn', de: 'Bonn' },
    start: '2026-03',
    end: '2026-03',
    precision: 'year',
    highlights: [
      { en: 'This time I was teaching. I spent two weeks helping first-year students prepare for the maths in their degree.', de: 'Diesmal stand ich selbst vor dem Kurs. Zwei Wochen lang habe ich Erstsemester auf die Mathematik im Studium vorbereitet.' },
    ],
  },
  {
    id: 'st-andrews',
    overview: {
      en: 'A semester on the Scottish coast as part of my computer science degree.',
      de: 'Ein Semester an der schottischen Küste im Rahmen meines Informatikstudiums.',
    },
    category: 'education',
    title: { en: 'Semester abroad', de: 'Auslandssemester' },
    short: { en: 'St Andrews', de: 'St Andrews' },
    org: { en: 'University of St Andrews', de: 'University of St Andrews' },
    place: { en: 'St Andrews, Scotland', de: 'St Andrews, Schottland' },
    start: '2026-09',
    end: '2026-12',
    summary: {
      en: 'From the Rhine to the Scottish coast. For my semester abroad, I traded Bonn for St Andrews.',
      de: 'Vom Rhein an die schottische Küste. Für mein Auslandssemester ging es von Bonn nach St Andrews.',
    },
    highlights: [],
  },
]

export const milestones: Milestone[] = [
  { date: '2019-01', label: { en: 'First lines of code', de: 'Erste Zeilen Code' } },
  { date: '2022-01', label: { en: 'First client at 16', de: 'Erster Kunde mit 16' } },
  { date: '2024-06', label: { en: 'Abitur with 1.0', de: 'Abitur mit 1,0' } },
]

export const honours: Honour[] = [
  {
    id: 'deutschlandstipendium',
    kind: 'scholarship',
    title: { en: 'Deutschlandstipendium', de: 'Deutschlandstipendium' },
    detail: { en: 'Scholarship for outstanding students', de: 'Stipendium für herausragende Studierende' },
    issuer: { en: 'University of Bonn', de: 'Universität Bonn' },
    entry: 'bsc',
  },
  {
    id: 'honors',
    kind: 'program',
    title: { en: 'Honors Program', de: 'Honors Program' },
    detail: { en: 'Selected participant', de: 'Ausgewählter Teilnehmer' },
    issuer: { en: 'University of Bonn', de: 'Universität Bonn' },
    entry: 'bsc',
  },
  {
    id: 'abitur',
    kind: 'grade',
    title: { en: 'Abitur 1.0', de: 'Abitur 1,0' },
    detail: { en: 'Advanced courses in maths & physics', de: 'Leistungskurse Mathe & Physik' },
    issuer: { en: 'Heinrich-Böll-Gymnasium', de: 'Heinrich-Böll-Gymnasium' },
    year: '2024',
    entry: 'abitur',
  },
  {
    id: 'cambridge',
    kind: 'certificate',
    title: { en: 'C1 Advanced', de: 'C1 Advanced' },
    detail: { en: 'Passed with grade A', de: 'Bestanden mit Note A' },
    issuer: { en: 'Cambridge English', de: 'Cambridge English' },
  },
]

export const skills: { group: Localized, items: string[] }[] = [
  { group: { en: 'Languages', de: 'Sprachen' }, items: ['Java', 'TypeScript', 'Python'] },
  { group: { en: 'Frameworks', de: 'Frameworks' }, items: ['Next.js', 'Spring Boot', 'Tailwind CSS'] },
  { group: { en: 'Tooling', de: 'Werkzeuge' }, items: ['Docker', 'GitHub Actions'] },
  { group: { en: 'Principles', de: 'Prinzipien' }, items: ['Clean Code'] },
]

export const languages: { name: Localized, level: Localized, score: number }[] = [
  { name: { en: 'German', de: 'Deutsch' }, level: { en: 'Native', de: 'Muttersprache' }, score: 5 },
  { name: { en: 'English', de: 'Englisch' }, level: { en: 'Near-native (C2)', de: 'Nahezu Muttersprache (C2)' }, score: 5 },
  { name: { en: 'French', de: 'Französisch' }, level: { en: 'School knowledge', de: 'Schulkenntnisse' }, score: 2 },
]

export const interests: { id: 'music' | 'training' | 'books', label: Localized }[] = [
  { id: 'music', label: { en: 'Piano & drums', de: 'Klavier & Schlagzeug' } },
  { id: 'training', label: { en: 'Weight training', de: 'Kraftsport' } },
  { id: 'books', label: { en: 'Classical literature', de: 'Klassische Literatur' } },
]

/* ------------------------------------------------------------------------ */

export const loc = (value: Localized, locale: string) => value[locale === 'de' ? 'de' : 'en']

/** Months since year 0, for arithmetic on "YYYY-MM" dates. */
export function months(date: string) {
  const [year, month] = date.split('-').map(Number)
  return year * 12 + (month - 1)
}

export function currentMonth(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export function isOngoing(entry: Entry, now = currentMonth()) {
  return months(entry.start) <= months(now) && (!entry.end || months(entry.end) >= months(now))
}

/** What I'm up to right now: the most recently started ongoing entry. */
export function currently(now = currentMonth()) {
  return entries
    .filter((entry) => isOngoing(entry, now))
    .sort((a, b) => months(b.start) - months(a.start))[0]
}

export function formatPeriod(entry: Entry, locale: string, present: string) {
  const format = (date: string) => {
    const [year, month] = date.split('-').map(Number)
    if (entry.precision === 'year') return String(year)
    return new Intl.DateTimeFormat(locale === 'de' ? 'de-DE' : 'en-GB', { month: 'short', year: 'numeric' })
      .format(new Date(year, month - 1, 1))
  }
  const start = format(entry.start)
  if (!entry.end) return `${start} – ${present}`
  const end = format(entry.end)
  return start === end ? start : `${start} – ${end}`
}

export function formatDuration(entry: Entry, locale: string, now = currentMonth()) {
  const end = entry.end && months(entry.end) < months(now) ? entry.end : now
  const total = Math.max(1, months(end) - months(entry.start) + 1)
  const years = Math.floor(total / 12)
  const rest = total % 12
  const de = locale === 'de'
  const parts = []
  if (years) parts.push(de ? `${years} ${years === 1 ? 'Jahr' : 'Jahre'}` : `${years} ${years === 1 ? 'yr' : 'yrs'}`)
  if (rest) parts.push(de ? `${rest} ${rest === 1 ? 'Monat' : 'Monate'}` : `${rest} ${rest === 1 ? 'mo' : 'mos'}`)
  return parts.join(' ')
}
