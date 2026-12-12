'use client'

import React, {useSyncExternalStore} from "react";
import {useTheme} from "@teispace/next-themes";
import {useTranslation} from "react-i18next";
import {ComputerDesktopIcon, MoonIcon, SunIcon} from "@heroicons/react/24/outline";
import {Segmented} from "@/components/header/settings/Segmented";

const subscribeNoop = () => () => {}

type Theme = 'light' | 'dark' | 'system'

export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false)

  return (
    <Segmented<Theme>
      label={t('settings.appearance')}
      className={className}
      value={mounted ? (theme as Theme) ?? 'system' : undefined}
      onChange={setTheme}
      options={[
        { value: 'light', label: t('settings.light'), icon: SunIcon },
        { value: 'dark', label: t('settings.dark'), icon: MoonIcon },
        { value: 'system', label: t('settings.system'), icon: ComputerDesktopIcon },
      ]}
    />
  )
}
