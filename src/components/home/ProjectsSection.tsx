import Image from "next/image";
import React from "react";
import {ArrowUpRightIcon} from "@heroicons/react/20/solid";
import {Container} from "@/components/Container";
import {SectionHeading} from "@/components/home/SectionHeading";
import {GitHubIcon} from "@/components/SocialIcons";
import abiManagement from '@/images/projects/abi-management.svg'
import birthdayService from '@/images/projects/google-contacts-birthday-notification-service.svg'
import {Translation} from "@/app/i18n";

const projects = [
  {
    name: 'Abi-Management',
    description: 'projects.abi',
    href: 'https://github.com/cderszteler/abi-management',
    repo: 'cderszteler/abi-management',
    logo: abiManagement,
    stack: ['Spring Boot', 'Next.js'],
    scene: '/scene/bridge.webp',
  },
  {
    name: 'Birthday Notifications',
    description: 'projects.birthday',
    href: 'https://github.com/cderszteler/google-contacts-birthday-notification',
    repo: 'cderszteler/google-contacts-birthday-notification',
    logo: birthdayService,
    stack: ['Go', 'Google Contacts'],
    scene: '/scene/fair.webp',
  },
]

export function ProjectsSection({ t }: { t: Translation }) {
  return (
    <section id="projects" className="pt-28 sm:pt-36">
      <Container>
        <SectionHeading kicker={t('projects.kicker')} title={t('projects.title')} lead={t('projects.lead')} color="sky"/>
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <li key={project.name} className="reveal min-w-0">
              <a
                href={project.href}
                target="_blank"
                rel="noreferrer"
                className="card group flex h-full flex-col overflow-hidden p-6 transition duration-500 ease-spring hover:-translate-y-1.5 sm:p-7"
              >
                <div className="relative -mx-6 -mt-6 aspect-[2.2] overflow-hidden sm:-mx-7 sm:-mt-7">
                  <Image fill src={project.scene} alt="" sizes="(min-width: 1024px) 350px, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-1000 ease-out-expo group-hover:scale-105"/>
                </div>
                <div className="relative -mt-7 flex items-end justify-between">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-card">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#17352a]">
                      <Image src={project.logo} alt="" className="h-6 w-6" unoptimized/>
                    </span>
                  </span>
                  <ArrowUpRightIcon className="h-5 w-5 text-ink/40 transition duration-500 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"/>
                </div>
                <h3 className="display mt-3 text-2xl font-semibold">{project.name}</h3>
                <p className="mt-2 flex-1 leading-relaxed text-ink/70">{t(project.description)}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {project.stack.map((item) => (
                    <span key={item} className="rounded-full border px-3 py-1 text-xs font-medium text-ink/65">{item}</span>
                  ))}
                </div>
                <p className="mt-5 flex items-center gap-2 truncate border-t border-dashed pt-4 text-sm text-ink/55">
                  <GitHubIcon className="h-4 w-4 shrink-0"/>
                  <span className="truncate">{project.repo}</span>
                </p>
              </a>
            </li>
          ))}
          <li className="reveal sm:col-span-2 lg:col-span-1">
            <a
              href="https://github.com/cderszteler?tab=repositories"
              target="_blank"
              rel="noreferrer"
              className="group relative isolate flex h-full min-h-64 flex-col justify-end overflow-hidden rounded-[2rem] bg-[#12231f] p-6 text-white transition duration-500 ease-spring hover:-translate-y-1.5 sm:p-7"
            >
              <Image fill src="/scene/workshop.webp" alt="" sizes="(min-width: 1024px) 400px, 100vw" className="-z-20 object-cover object-[77%_center] transition duration-1000 ease-out-expo group-hover:scale-105"/>
              <span className="absolute inset-0 -z-10 bg-linear-to-t from-[#0a1516] via-[#0a1516]/50 to-transparent"/>
              <GitHubIcon className="mb-4 size-8"/>
              <h3 className="display text-2xl font-semibold">{t('projects.more')}</h3>
              <p className="mt-2 flex items-center gap-2 opacity-75">
                {t('projects.moreLead')}
                <ArrowUpRightIcon className="h-4 w-4 transition duration-500 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/>
              </p>
            </a>
          </li>
        </ul>
      </Container>
    </section>
  )
}
