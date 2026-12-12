'use client'

import Link from "next/link";
import {usePathname} from "next/navigation";
import React, {useCallback, useLayoutEffect, useRef, useState} from "react";
import clsx from "clsx";
import {Popover, PopoverButton, PopoverPanel} from "@headlessui/react";
import {ArrowUpRightIcon, Bars2Icon, XMarkIcon} from '@heroicons/react/24/outline'
import {useTranslation} from "react-i18next";
import {LiquidGlass} from "@/components/glass/LiquidGlass";

export const links = [
  { key: 'about', href: '/about' },
  { key: 'projects', href: '/projects' },
  { key: 'contact', href: '/contact' },
] as const

/** Pathname without the locale prefix, plus a helper to build localized hrefs. */
export function useLocalizedPath() {
  const { i18n } = useTranslation()
  const pathname = usePathname() ?? '/'
  const locale = i18n.language
  const path = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), '') || '/'
  const href = useCallback((to: string) => `/${locale}${to === '/' ? '' : to}`, [locale])
  return { locale, path, href }
}

export function DesktopNavigation(props: React.ComponentPropsWithoutRef<'nav'>) {
  const { t } = useTranslation()
  const { path, href } = useLocalizedPath()
  const items = useRef<(HTMLAnchorElement | null)[]>([])
  const activeIndex = links.findIndex((link) => path.startsWith(link.href))
  const [hovered, setHovered] = useState<number | null>(null)
  const [lens, setLens] = useState({ left: 0, width: 0, visible: false })
  const target = hovered ?? activeIndex

  useLayoutEffect(() => {
    const place = () => {
      const element = target >= 0 ? items.current[target] : null
      setLens((current) => element
        ? { left: element.offsetLeft, width: element.offsetWidth, visible: true }
        : { ...current, visible: false })
    }
    place()
    document.fonts?.ready.then(place)
  }, [target])

  return (
    <nav {...props}>
      <ul className="relative flex items-center text-[15px] font-medium" onMouseLeave={() => setHovered(null)}>
        {links.map((link, index) => (
          <li key={link.key}>
            <Link
              ref={(element) => { items.current[index] = element }}
              href={href(link.href)}
              aria-current={index === activeIndex ? 'page' : undefined}
              onMouseEnter={() => setHovered(index)}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered(null)}
              className={clsx(
                'relative block rounded-full px-4 py-2.5 outline-none transition-colors duration-300',
                index === target
                  ? 'text-ink dark:text-white'
                  : 'text-ink/65 dark:text-white/65',
              )}
            >
              {t(`navigation.${link.key}`)}
            </Link>
          </li>
        ))}
        {/* The liquid lens: a clear drop of glass that slides over the labels and bends them at its rim */}
        <LiquidGlass
          aria-hidden="true"
          variant="clear"
          radius={999}
          bezel={14}
          strength={26}
          aberration={0.14}
          className={clsx(
            'pointer-events-none absolute inset-y-0 z-10 transition-[left,width,opacity,scale] duration-[650ms] ease-spring',
            lens.visible ? 'opacity-100 scale-100' : 'opacity-0 scale-75',
          )}
          style={{ left: lens.left, width: lens.width }}
        />
      </ul>
    </nav>
  )
}

export function MobileNavigation(props: React.ComponentPropsWithoutRef<typeof Popover>) {
  const { t } = useTranslation()
  const { path, href } = useLocalizedPath()

  return (
    <Popover {...props}>
      {({ open }) => (
        <>
          <PopoverButton className="flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[15px] font-medium outline-none">
            {open ? <XMarkIcon className="h-4 w-4"/> : <Bars2Icon className="h-4 w-4"/>}
            {t('navigation.menu')}
          </PopoverButton>
          <PopoverPanel
            transition
            focus
            as={LiquidGlass}
            self
            variant="frosted"
            radius={32}
            className="fixed inset-x-3 top-[4.75rem] origin-top p-3 transition duration-300 ease-out-expo data-closed:-translate-y-2 data-closed:scale-95 data-closed:opacity-0"
          >
            <p className="px-4 pb-2 pt-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink/50 dark:text-white/50">
              {t('navigation.title')}
            </p>
            <ul>
              {links.map((link) => (
                <li key={link.key}>
                  <PopoverButton
                    as={Link}
                    href={href(link.href)}
                    className={clsx(
                      'flex items-center justify-between rounded-2xl px-4 py-3.5 text-2xl font-semibold tracking-tight outline-none transition-colors hover:bg-white/30 focus-visible:bg-white/30 dark:hover:bg-white/10 dark:focus-visible:bg-white/10',
                      path.startsWith(link.href) ? 'text-ink dark:text-white' : 'text-ink/70 dark:text-white/70',
                    )}
                  >
                    {t(`navigation.${link.key}`)}
                    <ArrowUpRightIcon className="h-5 w-5 opacity-50"/>
                  </PopoverButton>
                </li>
              ))}
            </ul>
          </PopoverPanel>
        </>
      )}
    </Popover>
  )
}
