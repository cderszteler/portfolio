'use client'

import {usePathname, useRouter} from 'next/navigation';
import React from "react";
import {useTranslation} from 'react-i18next';
import {Segmented} from "@/components/header/settings/Segmented";

const days = 30;

function storeLocalePreference(locale: string) {
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `NEXT_LOCALE=${locale};expires=${date.toUTCString()};path=/`;
}

export function LanguageSwitch({ className }: { className?: string }) {
  const { i18n, t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = i18n.language;

  const change = (locale: string) => {
    storeLocalePreference(locale)
    if (locale !== currentLocale) {
      router.push(pathname.replace(`/${currentLocale}`, `/${locale}`));
    }
  }

  return (
    <Segmented
      label={t('settings.language')}
      className={className}
      value={currentLocale}
      onChange={change}
      options={[
        { value: 'de', label: 'Deutsch' },
        { value: 'en', label: 'English' },
      ]}
    />
  )
}
