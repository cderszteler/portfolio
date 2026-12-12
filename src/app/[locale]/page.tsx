import Image, {ImageProps} from 'next/image'
import Link from 'next/link'
import clsx from 'clsx'
import React from "react";
import incsLogo from '@/images/clients/incs-logo.png'
import infinosLogo from '@/images/clients/infinos-logo.png'
import abiManagement from '@/images/projects/abi-management.svg'
import birthdayService from '@/images/projects/google-contacts-birthday-notification-service.svg'
import {Container} from "@/components/Container";
import {GitHubIcon, LinkedInIcon} from "@/components/SocialIcons";
import {
  AcademicCapIcon,
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  BriefcaseIcon,
  ChevronDownIcon,
  CodeBracketIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import initTranslations, {Translation} from "@/app/i18n";
import {Button} from '@/components/Button';
import {LiquidGlass} from "@/components/glass/LiquidGlass";
import {WidgetLabel} from "@/components/SimpleLayout";
import {ClockWidget} from "@/components/home/ClockWidget";
import {PhotoWidget} from "@/components/home/PhotoWidget";

const i18nNamespaces = ['home', 'index'];

export default async function Home({ params }:
{
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, i18nNamespaces);

  return (
    <>
      <Hero t={t} locale={locale}/>
      <Container>
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-6">
          <AboutWidget t={t} locale={locale} className="md:col-span-4"/>
          <ClockWidget
            label={t('widgets.time')}
            city={t('widgets.city')}
            locale={locale}
            className="md:col-span-2"
          />
          <PhotoWidget label={t('widgets.photos')} className="md:col-span-3"/>
          <ExperienceWidget t={t} locale={locale} className="md:col-span-3"/>
          <StudyWidget t={t} className="md:col-span-2"/>
          <ProjectsWidget t={t} locale={locale} className="md:col-span-2"/>
          <ContactWidget t={t} locale={locale} className="md:col-span-2"/>
        </div>
      </Container>
    </>
  )
}

function Hero({ t, locale }: { t: Translation, locale: string }) {
  return (
    <section className="relative flex min-h-[92svh] flex-col pb-20 pt-32 sm:pt-44">
      <Container>
        <LiquidGlass
          variant="regular"
          radius={999}
          className="inline-flex animate-rise items-center gap-2.5 px-4 py-2 text-sm font-semibold"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-60"/>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-coral"/>
          </span>
          {t('hero.location')}
        </LiquidGlass>
        <h1 className="mt-7 text-[clamp(3.1rem,9vw,8.4rem)] font-semibold leading-[0.9] tracking-[-0.05em] [text-shadow:0_1px_30px_rgb(255_255_255/0.25)] dark:[text-shadow:0_2px_40px_rgb(0_0_0/0.4)]">
          <span className="block animate-rise [animation-delay:80ms]">{t('hero.line1')}</span>
          <span className="block animate-rise text-white [animation-delay:160ms] [text-shadow:0_2px_24px_rgb(6_28_54/0.25)] dark:text-white/55">
            {t('hero.line2')}
          </span>
        </h1>
        <div className="mt-12 flex animate-rise flex-wrap items-center gap-3 [animation-delay:260ms]">
          <Button href={`/${locale}/contact`} variant="primary" size="lg" className="group">
            {t('index:navigation.contact')}
            <ArrowRightIcon className="h-4 w-4 stroke-2 transition-transform duration-500 ease-spring group-hover:translate-x-1"/>
          </Button>
          <Button href={t('cv.href')} download size="lg" className="group">
            {t('cv.download')}
            <ArrowDownIcon className="h-4 w-4 stroke-2 transition-transform duration-500 ease-spring group-hover:translate-y-0.5"/>
          </Button>
          <Button href="https://github.com/cderszteler" external size="icon" aria-label={t('index:socials.github')}>
            <GitHubIcon className="h-6 w-6 fill-current"/>
          </Button>
          <Button href="https://linkedin.com/in/cderszteler" external size="icon" aria-label={t('index:socials.linkedIn')}>
            <LinkedInIcon className="h-6 w-6 fill-current"/>
          </Button>
        </div>
      </Container>
      <div className="absolute inset-x-0 bottom-6 flex justify-center">
        <LiquidGlass variant="regular" radius={999} className="grid h-11 w-11 animate-float place-items-center">
          <ChevronDownIcon className="h-5 w-5 stroke-2"/>
        </LiquidGlass>
      </div>
    </section>
  )
}

function AboutWidget({ t, locale, className }: { t: Translation, locale: string, className?: string }) {
  return (
    <LiquidGlass
      as="article"
      variant="frosted"
      radius={32}
      interactive
      className={clsx('flex flex-col justify-between gap-8 p-7 sm:p-9', className)}
    >
      <WidgetLabel icon={UserIcon}>{t('widgets.about')}</WidgetLabel>
      <p className="text-xl leading-[1.45] tracking-[-0.01em] text-pretty sm:text-[1.6rem]">
        {t('about')}
      </p>
      <Link
        href={`/${locale}/about`}
        className="group inline-flex items-center gap-1.5 self-start text-[15px] font-semibold"
      >
        {t('widgets.more')}
        <ArrowRightIcon className="h-4 w-4 stroke-2 transition-transform duration-500 ease-spring group-hover:translate-x-1"/>
      </Link>
    </LiquidGlass>
  )
}

type Role = {
  company: string
  title: string
  href?: string
  logo?: ImageProps['src']
  period: string
  current?: boolean
}

function ExperienceWidget({ t, locale, className }: { t: Translation, locale: string, className?: string }) {
  const roles: Role[] = [
    {
      company: 'infinos GmbH',
      title: t('cv.software-engineer'),
      logo: infinosLogo,
      period: `${t('cv.months.december').slice(0, 3)} 2025 – ${t('cv.present')}`,
      current: true,
    },
    {
      company: 'incs GmbH',
      title: t('cv.software-engineer'),
      logo: incsLogo,
      period: `${t('cv.months.november').slice(0, 3)} 2024 – ${t('cv.months.december').slice(0, 3)} 2025`,
    },
    {
      company: t('cv.freelancing'),
      title: t('cv.learn-more'),
      href: `/${locale}/projects`,
      period: '2022 – 2024',
    },
  ]

  return (
    <LiquidGlass variant="frosted" radius={32} className={clsx('flex flex-col p-7 sm:p-8', className)}>
      <WidgetLabel icon={BriefcaseIcon}>{t('cv.work')}</WidgetLabel>
      <ol className="mt-6 flex-1 space-y-1">
        {roles.map((role) => (
          <li key={role.company} className="flex items-center gap-4 py-2.5">
            <LiquidGlass variant="regular" radius={999} className="grid h-12 w-12 flex-none place-items-center">
              {role.logo
                ? <Image src={role.logo} alt="" className="h-8 w-8 rounded-full" unoptimized/>
                : <UserIcon className="h-6 w-6"/>}
            </LiquidGlass>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-x-2 font-semibold tracking-tight">
                {role.company}
                {role.current && (
                  <span className="rounded-full bg-coral px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {t('widgets.now')}
                  </span>
                )}
              </p>
              {role.href
                ? <Link href={role.href} className="group inline-flex items-center gap-1 text-sm text-ink/60 transition hover:text-ink dark:text-white/60 dark:hover:text-white">
                    {role.title}<ArrowRightIcon className="h-3 w-3 stroke-2 transition-transform group-hover:translate-x-0.5"/>
                  </Link>
                : <p className="text-sm text-ink/60 dark:text-white/60">{role.title}</p>}
              <p className="mt-0.5 text-[13px] tabular-nums text-ink/50 lg:hidden dark:text-white/50">{role.period}</p>
            </div>
            <p className="hidden whitespace-nowrap text-right text-sm tabular-nums text-ink/55 lg:block dark:text-white/55">{role.period}</p>
          </li>
        ))}
      </ol>
      <Button href={t('cv.href')} download className="group mt-6 w-full">
        {t('cv.download')}
        <ArrowDownIcon className="h-4 w-4 stroke-2 transition-transform duration-500 ease-spring group-hover:translate-y-0.5"/>
      </Button>
    </LiquidGlass>
  )
}

function StudyWidget({ t, className }: { t: Translation, className?: string }) {
  return (
    <LiquidGlass variant="frosted" radius={32} interactive className={clsx('flex flex-col justify-between gap-10 p-7', className)}>
      <WidgetLabel icon={AcademicCapIcon}>{t('widgets.study.label')}</WidgetLabel>
      <div>
        <p className="text-3xl font-semibold tracking-[-0.03em]">{t('widgets.study.title')}</p>
        <p className="mt-1.5 text-ink/60 dark:text-white/60">
          {t('widgets.study.place')} · {t('widgets.study.since')}
        </p>
      </div>
    </LiquidGlass>
  )
}

function ProjectsWidget({ t, locale, className }: { t: Translation, locale: string, className?: string }) {
  return (
    <LiquidGlass
      as="link"
      href={`/${locale}/projects`}
      variant="frosted"
      radius={32}
      interactive
      className={clsx('group flex flex-col justify-between gap-10 p-7 transition-transform duration-500 ease-spring hover:-translate-y-1', className)}
    >
      <div className="flex items-start justify-between">
        <WidgetLabel icon={CodeBracketIcon}>{t('widgets.projects.label')}</WidgetLabel>
        <div className="flex -space-x-2.5">
          {[abiManagement, birthdayService].map((logo) => (
            <span key={logo.src} className="grid h-10 w-10 place-items-center rounded-full bg-ink ring-2 ring-white/60 dark:ring-white/20">
              <Image src={logo} alt="" className="h-6 w-6" unoptimized/>
            </span>
          ))}
        </div>
      </div>
      <div className="flex items-end justify-between gap-4">
        <p className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-balance">{t('widgets.projects.title')}</p>
        <ArrowUpRightIcon className="h-6 w-6 flex-none stroke-2 transition-transform duration-500 ease-spring group-hover:-translate-y-1 group-hover:translate-x-1"/>
      </div>
    </LiquidGlass>
  )
}

function ContactWidget({ t, locale, className }: { t: Translation, locale: string, className?: string }) {
  return (
    <LiquidGlass
      as="link"
      href={`/${locale}/contact`}
      variant="regular"
      tint="coral"
      radius={32}
      interactive
      className={clsx('group flex flex-col justify-between gap-10 p-7 text-white transition-transform duration-500 ease-spring hover:-translate-y-1', className)}
    >
      <p className="text-[13px] font-semibold text-white/80">{t('widgets.cta.label')}</p>
      <div className="flex items-end justify-between gap-4">
        <p className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-balance">{t('widgets.cta.title')}</p>
        <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-white text-coral transition-transform duration-500 ease-spring group-hover:scale-110">
          <ArrowRightIcon className="h-5 w-5 stroke-2"/>
        </span>
      </div>
    </LiquidGlass>
  )
}
