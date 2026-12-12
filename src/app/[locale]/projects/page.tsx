import Image, {ImageProps} from 'next/image'
import Link from 'next/link'
import React from "react";
import clsx from "clsx";
import abiManagement from '@/images/projects/abi-management.svg'
import birthdayNotificationService from '@/images/projects/google-contacts-birthday-notification-service.svg'
import klaukeEnterprises from '@/images/clients/klauke-enterprises.png'
import {GitHubIcon} from "@/components/SocialIcons";
import {ArrowRightIcon, ArrowUpRightIcon, BuildingOffice2Icon} from "@heroicons/react/24/outline";
import initTranslations, {Translation} from "@/app/i18n";
import {PageHeader, SimpleLayout} from "@/components/SimpleLayout";
import {LiquidGlass} from "@/components/glass/LiquidGlass";

const i18nNamespaces = ['projects', 'index'];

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

export default async function ProjectsPage({ params }:
{
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, i18nNamespaces);

  return (
    <SimpleLayout>
      <PageHeader eyebrow={t('metadata.title')} title={t('title')} intro={t('intro')}/>
      <SectionTitle>{t('sections.projects')}</SectionTitle>
      <Projects t={t}/>
      <SectionTitle>{t('sections.clients')}</SectionTitle>
      <Clients t={t} locale={locale}/>
    </SimpleLayout>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <LiquidGlass
      as="h2"
      variant="regular"
      radius={999}
      className="mb-5 mt-16 inline-flex px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em]"
    >
      {children}
    </LiquidGlass>
  )
}

const projects: { name: string, description: (t: Translation) => string, href: string, label: string, logo: ImageProps['src'] }[] = [
  {
    name: 'Abi-Management',
    description: (t) => t("projects.abi-management.description"),
    href: 'https://github.com/cderszteler/abi-management',
    label: 'cderszteler/abi-management',
    logo: abiManagement,
  },
  {
    name: 'Contacts Birthday Notification Service',
    description: (t) => t("projects.birthday-notification-service.description"),
    href: 'https://github.com/cderszteler/google-contacts-birthday-notification',
    label: 'cderszteler/google-contacts-birthday-notification',
    logo: birthdayNotificationService,
  },
]

const cardClass = 'group flex h-full flex-col p-7 transition-transform duration-500 ease-spring hover:-translate-y-1.5 sm:p-8'

function Projects({ t }: { t: Translation }) {
  return (
    <ul role="list" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <li key={project.name}>
          <LiquidGlass as="a" href={project.href} target="_blank" rel="noreferrer" variant="frosted" radius={36} interactive className={cardClass}>
            <div className="flex items-start justify-between">
              <span className="grid h-14 w-14 place-items-center rounded-[20px] bg-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_8px_20px_-8px_rgb(6_28_54/0.6)]">
                <Image src={project.logo} alt={`${project.name}'s logo`} className="h-8 w-8" unoptimized/>
              </span>
              <ArrowUpRightIcon className="h-5 w-5 stroke-2 opacity-40 transition duration-500 ease-spring group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:opacity-100"/>
            </div>
            <h3 className="mt-8 text-2xl font-semibold leading-tight tracking-[-0.025em]">{project.name}</h3>
            <p className="mt-3 flex-1 leading-relaxed text-ink/70 dark:text-white/70">{project.description(t)}</p>
            <p className="mt-8 flex items-center gap-2 truncate text-sm font-medium text-ink/55 transition group-hover:text-coral dark:text-white/55">
              <GitHubIcon className="h-4 w-4 flex-none fill-current"/>
              <span className="truncate">{project.label}</span>
            </p>
          </LiquidGlass>
        </li>
      ))}
      <li>
        <LiquidGlass
          as="a"
          href="https://github.com/cderszteler?tab=repositories"
          target="_blank"
          rel="noreferrer"
          variant="regular"
          tint="ink"
          radius={36}
          interactive
          className={clsx(cardClass, 'text-white')}
        >
          <GitHubIcon className="h-14 w-14 fill-current"/>
          <h3 className="mt-8 text-2xl font-semibold tracking-[-0.025em]">{t('projects.more.title')}</h3>
          <p className="mt-3 flex flex-1 items-start gap-1.5 text-white/70">{t('projects.more.description')}</p>
          <span className="mt-8 grid h-11 w-11 place-items-center rounded-full bg-white text-ink transition-transform duration-500 ease-spring group-hover:translate-x-1">
            <ArrowRightIcon className="h-5 w-5 stroke-2"/>
          </span>
        </LiquidGlass>
      </li>
    </ul>
  )
}

const clients: { name: string, logo?: ImageProps['src'], excerpt?: (t: Translation) => string }[] = [
  { name: 'Rabek LLC', excerpt: (t) => t('clients.rabek.excerpt') },
  { name: 'Klauke Enterprises GmbH', logo: klaukeEnterprises },
]

function Clients({ t, locale }: { t: Translation, locale: string }) {
  return (
    <ul role="list" className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {clients.map((client) => (
        <li key={client.name} className={client.excerpt ? 'lg:col-span-2' : ''}>
          <LiquidGlass
            as="link"
            href={`/${locale}/contact`}
            variant="frosted"
            radius={36}
            interactive
            className={cardClass}
          >
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 flex-none place-items-center overflow-hidden rounded-2xl bg-white shadow-[0_6px_16px_-8px_rgb(6_28_54/0.5)]">
                {client.logo
                  ? <Image src={client.logo} alt={`${client.name}'s logo`} className="h-10 w-10" unoptimized/>
                  : <BuildingOffice2Icon className="h-6 w-6 text-ink"/>}
              </span>
              <h3 className="text-lg font-semibold tracking-tight">{client.name}</h3>
            </div>
            {client.excerpt && (
              <blockquote className="mt-6 flex-1 text-xl leading-[1.5] tracking-[-0.01em] text-pretty sm:text-2xl">
                &ldquo;{client.excerpt(t).replace(/\s+/g, ' ')}&rdquo;
              </blockquote>
            )}
            <p className={clsx('flex items-center gap-1.5 text-sm font-semibold text-ink/60 transition group-hover:text-coral dark:text-white/60', client.excerpt ? 'mt-8' : 'mt-auto pt-10')}>
              {t('clients.letter-of-reference')}
              <ArrowRightIcon className="h-4 w-4 stroke-2 transition-transform duration-500 ease-spring group-hover:translate-x-1"/>
            </p>
          </LiquidGlass>
        </li>
      ))}
    </ul>
  )
}
