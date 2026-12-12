import Link from 'next/link'
import React from "react";
import {Container} from '@/components/Container'
import {LiquidGlass} from "@/components/glass/LiquidGlass";
import {GitHubIcon, LinkedInIcon} from "@/components/SocialIcons";
import {Translation} from "@/app/i18n";

export async function Footer({ t, locale }: { t: Translation, locale: string }) {
  return (
    <footer className="mt-24 pb-4 sm:mt-32 sm:pb-6">
      <Container>
        <LiquidGlass
          variant="frosted"
          radius={28}
          className="flex flex-col items-center justify-between gap-5 px-6 py-5 sm:flex-row sm:px-7"
        >
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm font-medium">
            {(['about', 'projects', 'contact'] as const).map((key) => (
              <Link
                key={key}
                href={`/${locale}/${key}`}
                className="text-ink/70 transition hover:text-ink dark:text-white/70 dark:hover:text-white"
              >
                {t(`navigation.${key}`)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-5">
            <p className="text-sm text-ink/65 dark:text-white/60">
              &copy; {new Date().getFullYear()} Christoph Derszteler. {t('footer')}
            </p>
            <div className="flex gap-3">
              <Link href="https://github.com/cderszteler" aria-label={t('socials.github')} className="text-ink/60 transition hover:text-ink dark:text-white/60 dark:hover:text-white">
                <GitHubIcon className="h-5 w-5 fill-current"/>
              </Link>
              <Link href="https://linkedin.com/in/cderszteler" aria-label={t('socials.linkedIn')} className="text-ink/60 transition hover:text-ink dark:text-white/60 dark:hover:text-white">
                <LinkedInIcon className="h-5 w-5 fill-current"/>
              </Link>
            </div>
          </div>
        </LiquidGlass>
      </Container>
    </footer>
  )
}
