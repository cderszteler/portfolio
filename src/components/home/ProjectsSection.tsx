import {Robin} from "@/components/scene/Robin";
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
    tint: 'bg-[#386991]',
  },
  {
    name: 'Birthday Notifications',
    description: 'projects.birthday',
    href: 'https://github.com/cderszteler/google-contacts-birthday-notification',
    repo: 'cderszteler/google-contacts-birthday-notification',
    logo: birthdayService,
    stack: ['Go', 'Google Contacts'],
    tint: 'bg-[#bb4668]',
  },
]

export function ProjectsSection({ t }: { t: Translation }) {
  return (
    <section id="projects" className="pt-20 sm:pt-24">
      <Robin/>
      <Container>
        <SectionHeading kicker={t('projects.kicker')} title={t('projects.title')} lead={t('projects.lead')} color="sky"/>
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <li key={project.name} className="reveal min-w-0">
              <a
                href={project.href}
                target="_blank"
                rel="noreferrer"
                className="card group flex h-full flex-col overflow-hidden p-6 transition duration-500 ease-spring hover:-translate-y-1.5 sm:p-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`grid size-12 shrink-0 -rotate-6 place-items-center rounded-2xl shadow-sm transition duration-500 ease-spring group-hover:rotate-6 group-hover:scale-110 ${project.tint}`}>
                    <Image src={project.logo} alt="" className="size-7" unoptimized/>
                  </span>
                  <h3 className="display flex-1 text-2xl font-semibold">{project.name}</h3>
                  <ArrowUpRightIcon className="size-5 shrink-0 text-ink/50 transition duration-500 ease-spring group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ink"/>
                </div>
                <p className="mt-4 flex-1 leading-relaxed text-ink/70">{t(project.description)}</p>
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
        </ul>
        <a
          href="https://github.com/cderszteler?tab=repositories"
          target="_blank"
          rel="noreferrer"
          className="projects-more group mx-auto mt-6 flex w-fit items-center gap-2 rounded-full px-4 py-2 font-semibold hover:bg-leaf-soft"
        >
          <GitHubIcon className="size-5"/>
          {t('projects.more')}
          <ArrowUpRightIcon className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/>
        </a>
      </Container>
    </section>
  )
}
