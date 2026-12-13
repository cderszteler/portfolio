'use client'

import Link from "next/link";
import {usePathname} from "next/navigation";
import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import clsx from "clsx";
import {Popover, PopoverButton, PopoverPanel} from "@headlessui/react";
import {Bars2Icon, XMarkIcon} from '@heroicons/react/24/outline'
import {useTranslation} from "react-i18next";
import {LiquidGlass} from "@/components/glass/LiquidGlass";
import {type Section, sections} from "@/lib/sections";

/**
 * The section currently in view on the home page, or `contact` on the
 * contact page. Sections count as active once they cross the upper third.
 */
function useActiveSection(): Section | null {
  const { i18n } = useTranslation()
  const pathname = usePathname() ?? '/'
  const path = pathname.replace(new RegExp(`^/${i18n.language}(?=/|$)`), '') || '/'
  const [active, setActive] = useState<Section | null>(null)

  useEffect(() => {
    if (path !== '/') return
    const elements = sections
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => !!element)
    const visible = new Map<string, boolean>()
    const observer = new IntersectionObserver((records) => {
      records.forEach((record) => visible.set(record.target.id, record.isIntersecting))
      setActive(sections.findLast((id) => visible.get(id)) ?? null)
    }, { rootMargin: '-35% 0px -60% 0px' })
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [path])

  if (path.startsWith('/contact')) return 'contact'
  return path === '/' ? active : null
}

export function DesktopNavigation(props: React.ComponentPropsWithoutRef<'nav'>) {
  const { t, i18n } = useTranslation()
  const active = useActiveSection()
  const items = useRef<(HTMLAnchorElement | null)[]>([])
  const activeIndex = active ? sections.indexOf(active) : -1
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
        {sections.map((section, index) => (
          <li key={section}>
            <Link
              ref={(element) => { items.current[index] = element }}
              href={`/${i18n.language}#${section}`}
              aria-current={index === activeIndex ? 'location' : undefined}
              onMouseEnter={() => setHovered(index)}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered(null)}
              className={clsx(
                'relative block rounded-full px-4 py-2.5 outline-none transition-colors duration-300',
                index === target ? 'text-ink' : 'text-ink/70',
              )}
            >
              {t(`navigation.${section}`)}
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
  const { t, i18n } = useTranslation()
  const active = useActiveSection()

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
            <ul>
              {sections.map((section, index) => (
                <li key={section}>
                  <PopoverButton
                    as={Link}
                    href={`/${i18n.language}#${section}`}
                    className={clsx(
                      'display flex items-baseline gap-3 rounded-2xl px-4 py-3 text-[1.9rem] font-semibold outline-none transition-colors hover:bg-ink/[0.06] focus-visible:bg-ink/[0.06]',
                      active === section ? 'text-ink' : 'text-ink/75',
                    )}
                  >
                    <span className="font-sans text-sm font-medium tabular-nums text-ink/40">0{index + 1}</span>
                    {t(`navigation.${section}`)}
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
