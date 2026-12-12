'use client'

import React from "react";
import {Popover, PopoverButton, PopoverPanel} from "@headlessui/react";
import {AdjustmentsHorizontalIcon} from "@heroicons/react/24/outline";
import {useTranslation} from "react-i18next";
import {LiquidGlass} from "@/components/glass/LiquidGlass";
import {ThemeToggle} from "@/components/header/settings/HeaderThemeToggle";
import {LanguageSwitch} from "@/components/header/settings/HeaderLanguageSwitch";

export default function HeaderSettings() {
  const { t } = useTranslation()

  return (
    <Popover className="relative">
      <PopoverButton
        aria-label={t('settings.open')}
        className="group grid h-10 w-10 place-items-center rounded-full outline-none transition hover:bg-white/25 dark:hover:bg-white/10"
      >
        <AdjustmentsHorizontalIcon className="h-5 w-5 transition duration-500 ease-spring group-hover:rotate-90 group-data-open:rotate-90"/>
      </PopoverButton>
      <PopoverPanel
        transition
        focus
        as={LiquidGlass}
        self
        variant="frosted"
        radius={28}
        className="absolute right-0 top-full mt-3 w-72 origin-top-right p-4 transition duration-300 ease-out-expo data-closed:-translate-y-1 data-closed:scale-90 data-closed:opacity-0"
      >
        <p className="px-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink/50 dark:text-white/50">
          {t('settings.appearance')}
        </p>
        <ThemeToggle className="mt-2"/>
        <p className="mt-5 px-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink/50 dark:text-white/50">
          {t('settings.language')}
        </p>
        <LanguageSwitch className="mt-2"/>
      </PopoverPanel>
    </Popover>
  )
}
