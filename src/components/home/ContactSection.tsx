import React from "react";
import {Container} from "@/components/Container";
import {Button} from "@/components/Button";
import {CopyEmail} from "@/components/home/CopyEmail";
import {GitHubIcon, LinkedInIcon} from "@/components/SocialIcons";
import {Translation} from "@/app/i18n";
import {PencilSquareIcon} from "@heroicons/react/20/solid";

const email = 'contact@derszteler.de'

export function ContactSection({ t, locale }: { t: Translation, locale: string }) {
  return (
    <section id="contact" className="pt-28 sm:pt-36">
      <Container>
        <div className="reveal relative isolate overflow-hidden rounded-[2.5rem] bg-gradient-to-b from-sky-soft to-bg-2 px-6 pb-40 pt-16 text-center sm:px-14 sm:pb-48 sm:pt-20">
          <Hills/>
          <p className="kicker"><span className="h-2 w-2 rounded-full bg-sun"/>{t('contact.kicker')}</p>
          <h2 className="display mt-3 text-[clamp(3rem,9vw,6.5rem)] font-semibold leading-none">{t('contact.title')}</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ink/75">{t('contact.lead')}</p>
          <div className="mt-9 flex items-center justify-center gap-3">
            <a
              href={`mailto:${email}`}
              className="display rounded-sm bg-[linear-gradient(var(--sun-soft),var(--sun-soft))] bg-no-repeat px-1.5 text-[clamp(1.35rem,3.6vw,2.4rem)] font-semibold transition-[background-size] duration-500 ease-spring [background-position:0_90%] [background-size:100%_36%] hover:[background-size:100%_82%] focus-visible:[background-size:100%_82%]"
            >
              {email}
            </a>
            <CopyEmail email={email} label={t('contact.copy')} done={t('contact.copied')}/>
          </div>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3">
            <Button href={`/${locale}/contact`} size="lg">
              <PencilSquareIcon className="h-4 w-4"/>
              {t('contact.form')}
            </Button>
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <span className="px-1 text-sm text-ink/55">{t('contact.elsewhere')}</span>
              <div className="flex gap-3">
                <Button variant="soft" size="lg" href="https://linkedin.com/in/cderszteler" external aria-label="LinkedIn">
                  <LinkedInIcon className="h-5 w-5 fill-current"/>
                  LinkedIn
                </Button>
                <Button variant="soft" size="lg" href="https://github.com/cderszteler" external aria-label="GitHub">
                  <GitHubIcon className="h-5 w-5"/>
                  GitHub
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

/** Rolling hills along the bottom of the card, a small echo of the hero. */
type Wave = { base: number, terms: [amplitude: number, period: number, phase: number][] }

const back: Wave = { base: 104, terms: [[24, 600, 0.4], [12, 400, 2.1]] }
const front: Wave = { base: 154, terms: [[16, 400, 1.3], [10, 1200, 4.2]] }

const waveY = (wave: Wave, x: number) =>
  wave.base + wave.terms.reduce((y, [a, period, phase]) => y + a * Math.sin((2 * Math.PI * x) / period + phase), 0)

/** Two seamless periods of the wave, so sliding it by half loops forever. */
function wavePath(wave: Wave) {
  const points = []
  for (let x = 0; x <= 2400; x += 20) points.push(`${x} ${waveY(wave, x).toFixed(1)}`)
  return `M${points.join('L')}V220H0Z`
}

const dots = [
  { x: 140, dy: 16, r: 5, color: 'fill-bloom/70' },
  { x: 172, dy: 28, r: 4, color: 'fill-bloom/70' },
  { x: 300, dy: 30, r: 4, color: 'fill-sun/80' },
  { x: 620, dy: 26, r: 4, color: 'fill-bloom/70' },
  { x: 700, dy: 40, r: 3.5, color: 'fill-sun/80' },
  { x: 880, dy: 22, r: 4, color: 'fill-sun/80' },
  { x: 1010, dy: 18, r: 5, color: 'fill-bloom/70' },
  { x: 1050, dy: 32, r: 4, color: 'fill-bloom/70' },
]

/** Rolling hills at the bottom of the card, drifting slowly past. */
function Hills() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 220" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-36 w-full sm:h-44">
      <path d={wavePath(back)} className="wave-roll fill-leaf/15 [--speed:46s]"/>
      <g className="wave-roll [--speed:30s]">
        <path d={wavePath(front)} className="fill-leaf/25"/>
        {[0, 1200].flatMap((shift) => dots.map((dot) => (
          <circle key={`${shift}-${dot.x}`} cx={dot.x + shift} cy={(waveY(front, dot.x) + dot.dy).toFixed(1)} r={dot.r} className={dot.color}/>
        )))}
      </g>
    </svg>
  )
}
