'use client'

import React, {useEffect, useState} from 'react'
import clsx from 'clsx'
import Link from 'next/link'
import {useTranslation} from 'react-i18next'
import {LiquidGlass} from '@/components/glass/LiquidGlass'
import {DesktopNavigation, MobileNavigation} from '@/components/header/HeaderNavigation'
import HeaderSettings from '@/components/header/settings/HeaderSettings'
import {Blossom} from '@/components/Blossom'

export function Header() {
  const { i18n } = useTranslation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 48)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pt-3 sm:px-6 sm:pt-5 lg:px-8">
        <Link
          href={`/${i18n.language}`}
          aria-label="Christoph Derszteler"
          className="group pointer-events-auto relative isolate flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 outline-offset-4"
        >
          <span
            aria-hidden="true"
            className={clsx(
              'absolute inset-0 -z-10 rounded-full border border-white/50 bg-bg/70 shadow-[0_8px_30px_-12px_rgb(23_53_42/0.35)] backdrop-blur-xl backdrop-saturate-150 transition duration-500 ease-spring dark:border-white/10',
              scrolled ? 'scale-100 opacity-100' : 'scale-90 opacity-0',
            )}
          />
          <Blossom className="h-9 w-9 transition-transform duration-700 ease-spring group-hover:rotate-[72deg] group-hover:scale-110"/>
          <span className="display text-[1.55rem] font-semibold leading-none">Christoph</span>
        </Link>
        <LiquidGlass
          variant="regular"
          radius={999}
          aberration={0.1}
          interactive
          className="pointer-events-auto flex items-center p-1.5"
        >
          <DesktopNavigation className="hidden md:block"/>
          <MobileNavigation className="md:hidden"/>
          <span aria-hidden="true" className="mx-1 h-6 w-px bg-ink/15"/>
          <HeaderSettings/>
        </LiquidGlass>
      </div>
    </header>
  )
}
