import Image from 'next/image'
import Link from 'next/link'
import React from "react";
import {EnvelopeIcon} from '@heroicons/react/24/outline'
import {ArrowUpRightIcon} from '@heroicons/react/20/solid'
import {GitHubIcon, LinkedInIcon} from '@/components/SocialIcons'
import portraitImage from '@/images/portrait.jpg'
import initTranslations from "@/app/i18n";
import {SimpleLayout} from "@/components/SimpleLayout";
import {LiquidGlass} from "@/components/glass/LiquidGlass";

const i18nNamespaces = ['about', 'index'];

export async function generateMetadata({ params }:
{
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, i18nNamespaces);

  return {
    title: t('metadata.title'),
    description: t('metadata.description'),
  }
}

export default async function About({ params }:
{
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, i18nNamespaces);

  const socials = [
    { href: 'https://github.com/cderszteler', label: t('index:socials.github'), icon: GitHubIcon, iconClass: 'fill-current' },
    { href: 'https://linkedin.com/in/cderszteler', label: t('index:socials.linkedIn'), icon: LinkedInIcon, iconClass: 'fill-current' },
    { href: 'mailto:contact@derszteler.de', label: 'contact@derszteler.de', icon: EnvelopeIcon, iconClass: 'stroke-2' },
  ]

  return (
    <SimpleLayout>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <div className="flex flex-col gap-5 lg:sticky lg:top-28">
            <LiquidGlass variant="regular" refract={false} radius={44} className="animate-rise p-2.5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[34px]">
                <Image
                  src={portraitImage}
                  alt=""
                  fill
                  priority
                  placeholder="blur"
                  sizes="(min-width: 1024px) 28rem, 100vw"
                  className="object-cover"
                />
                <LiquidGlass
                  aria-hidden="true"
                  variant="clear"
                  radius={34}
                  bezel={36}
                  strength={64}
                  className="pointer-events-none absolute inset-0"
                />
                <LiquidGlass variant="regular" radius={999} className="absolute bottom-4 left-4 px-4 py-2 text-sm font-semibold">
                  Christoph Derszteler
                </LiquidGlass>
              </div>
            </LiquidGlass>
            <LiquidGlass as="ul" variant="frosted" radius={32} className="animate-rise p-2 [animation-delay:120ms]">
              {socials.map(({ href, label, icon: Icon, iconClass }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex items-center gap-4 rounded-[24px] px-4 py-3.5 text-[15px] font-semibold transition-colors hover:bg-white/35 dark:hover:bg-white/10"
                  >
                    <Icon className={`h-5 w-5 flex-none ${iconClass}`}/>
                    <span className="flex-1">{label}</span>
                    <ArrowUpRightIcon className="h-4 w-4 opacity-40 transition duration-500 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"/>
                  </Link>
                </li>
              ))}
            </LiquidGlass>
          </div>
        </div>
        <LiquidGlass
          as="article"
          variant="frosted"
          radius={44}
          className="animate-rise p-8 [animation-delay:80ms] sm:p-12 lg:col-span-7"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50 dark:text-white/50">
            {t('metadata.title')}
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.04] tracking-[-0.035em] text-balance sm:text-[3.4rem]">
            {t('title')}
          </h1>
          <div className="mt-10 space-y-6 text-lg leading-[1.7] text-ink/75 text-pretty dark:text-white/75">
            <p className="text-xl leading-[1.6] text-ink first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[4.2rem] first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-coral dark:text-white">
              {t('paragraph.first')}
            </p>
            <p>{t('paragraph.second')}</p>
            <p>{t('paragraph.third')}</p>
          </div>
        </LiquidGlass>
      </div>
    </SimpleLayout>
  )
}
