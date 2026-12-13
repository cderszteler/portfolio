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
              className="display group relative text-[clamp(1.4rem,3.6vw,2.4rem)] font-semibold underline decoration-bloom decoration-wavy decoration-2 underline-offset-8 transition hover:decoration-[3px]"
            >
              {email}
            </a>
            <CopyEmail email={email} label={t('contact.copy')} done={t('contact.copied')}/>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button href={`/${locale}/contact`} size="lg">
              <PencilSquareIcon className="h-4 w-4"/>
              {t('contact.form')}
            </Button>
            <span className="px-1 text-sm text-ink/55">{t('contact.elsewhere')}</span>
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
      </Container>
    </section>
  )
}

/** Rolling hills along the bottom of the card, a small echo of the hero. */
function Hills() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 220" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-36 w-full sm:h-44">
      <path d="M0 120C160 70 320 60 470 100S800 160 960 110 1140 60 1200 80V220H0Z" className="fill-leaf/15"/>
      <path d="M0 160C200 120 360 130 520 150S860 190 1040 150 1160 130 1200 140V220H0Z" className="fill-leaf/25"/>
      <g className="fill-bloom/70">
        <circle cx="140" cy="168" r="5"/><circle cx="168" cy="180" r="4"/><circle cx="1010" cy="170" r="5"/><circle cx="1050" cy="184" r="4"/><circle cx="620" cy="182" r="4"/>
      </g>
      <g className="fill-sun/80">
        <circle cx="300" cy="186" r="4"/><circle cx="880" cy="178" r="4"/><circle cx="700" cy="196" r="3.5"/>
      </g>
    </svg>
  )
}
