import Link from 'next/link'
import React from "react";
import {Container} from '@/components/Container'
import {Blossom} from "@/components/Blossom";
import {GitHubIcon, LinkedInIcon} from "@/components/SocialIcons";
import {sections} from "@/lib/sections";
import {Translation} from "@/app/i18n";

export async function Footer({ t, locale }: { t: Translation, locale: string }) {
  return (
    <footer className="mt-24 sm:mt-32">
      <Container>
        <div className="flex flex-col items-center gap-6 border-t py-10 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-3 text-sm text-ink/65">
            <Blossom className="h-7 w-7"/>
            <span>&copy; {new Date().getFullYear()} Christoph Derszteler · {t('footer')}</span>
          </div>
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium">
            {sections.map((section) => (
              <Link key={section} href={`/${locale}#${section}`} className="text-ink/65 transition hover:text-ink">
                {t(`navigation.${section}`)}
              </Link>
            ))}
          </nav>
          <div className="flex gap-4">
            <a href="https://github.com/cderszteler" aria-label={t('socials.github')} className="text-ink/55 transition hover:text-ink">
              <GitHubIcon className="h-5 w-5"/>
            </a>
            <a href="https://linkedin.com/in/cderszteler" aria-label={t('socials.linkedIn')} className="text-ink/55 transition hover:text-ink">
              <LinkedInIcon className="h-5 w-5 fill-current"/>
            </a>
          </div>
        </div>
      </Container>
    </footer>
  )
}
