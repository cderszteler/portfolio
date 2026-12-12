'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {useTranslation} from 'react-i18next'
import avatarImage from '@/images/avatar.png'
import {LiquidGlass} from '@/components/glass/LiquidGlass'
import {DesktopNavigation, MobileNavigation} from '@/components/header/HeaderNavigation'
import HeaderSettings from '@/components/header/settings/HeaderSettings'

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-6 w-px bg-ink/10 dark:bg-white/15"/>
}

export function Header() {
  const { i18n } = useTranslation()

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-5">
      <LiquidGlass
        variant="regular"
        radius={999}
        aberration={0.1}
        interactive
        className="pointer-events-auto flex items-center p-1.5"
      >
        <Link
          href={`/${i18n.language}`}
          aria-label="Home"
          className="group relative block rounded-full outline-offset-2"
        >
          <Image
            src={avatarImage}
            alt=""
            sizes="2.5rem"
            priority
            className="h-10 w-10 rounded-full object-cover ring-1 ring-white/50 transition duration-500 ease-spring group-hover:scale-[1.06]"
          />
        </Link>
        <Divider/>
        <DesktopNavigation className="hidden md:block"/>
        <MobileNavigation className="md:hidden"/>
        <Divider/>
        <HeaderSettings/>
      </LiquidGlass>
    </header>
  )
}
