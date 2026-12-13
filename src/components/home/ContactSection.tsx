import React from "react";
import {RiverBoat} from "@/components/scene/RiverBoat";
import {Container} from "@/components/Container";
import {Button} from "@/components/Button";
import {CopyEmail} from "@/components/home/CopyEmail";
import {GitHubIcon, LinkedInIcon} from "@/components/SocialIcons";
import {Translation} from "@/app/i18n";
import {PencilSquareIcon} from "@heroicons/react/20/solid";

const email = 'contact@derszteler.de'

export function ContactSection({ t, locale }: { t: Translation, locale: string }) {
  return (
    <section id="contact" className="riverside relative isolate mt-12 pt-24 sm:mt-16 sm:pt-32">
      <Container>
        <div className="relative text-center">
          <p className="kicker"><span className="h-2 w-2 rounded-full bg-sun"/>{t('contact.kicker')}</p>
          <h2 className="display mt-3 text-[clamp(3rem,9vw,6.5rem)] font-semibold leading-none">{t('contact.title')}</h2>
          <p className="mx-auto mt-5 max-w-xl text-balance text-lg leading-relaxed text-ink/80">{t('contact.lead')}</p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <a
              href={`mailto:${email}`}
              className="display rounded-sm bg-[linear-gradient(var(--sun-soft),var(--sun-soft))] bg-no-repeat px-1.5 text-[clamp(1.2rem,3.6vw,2.4rem)] font-semibold transition-[background-size] duration-500 ease-spring [background-position:0_90%] [background-size:100%_36%] hover:[background-size:100%_82%] focus-visible:[background-size:100%_82%]"
            >
              {email}
            </a>
            <CopyEmail email={email} label={t('contact.copy')} done={t('contact.copied')}/>
          </div>
          <div className="mt-7 flex flex-col items-center gap-4 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3">
            <Button href={`/${locale}/contact`} size="lg">
              <PencilSquareIcon className="h-4 w-4"/>
              {t('contact.form')}
            </Button>
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <span className="px-1 text-sm font-medium text-ink/80">{t('contact.elsewhere')}</span>
              <div className="flex gap-3">
                <Button variant="glass" size="lg" className="max-sm:px-5" href="https://linkedin.com/in/cderszteler" external aria-label="LinkedIn">
                  <LinkedInIcon className="h-5 w-5 fill-current"/>
                  LinkedIn
                </Button>
                <Button variant="glass" size="lg" className="max-sm:px-5" href="https://github.com/cderszteler" external aria-label="GitHub">
                  <GitHubIcon className="h-5 w-5"/>
                  GitHub
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Container>
      <RiverBoat label={t('contact.boat')}/>
      <div className="river-art" aria-hidden="true"/>
    </section>
  )
}
