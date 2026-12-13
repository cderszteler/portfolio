import React from "react";
import clsx from "clsx";
import {Caveat, DM_Sans, Fraunces} from "next/font/google";

import '@/styles/tailwind.css'
import {Layout} from "@/components/Layout";
import {Providers} from "./providers";
import {ThemeRestorer} from "@/components/ThemeRestorer";
import initTranslations from "@/app/i18n";

const i18nNamespaces = ['index'];

const display = Fraunces({
  subsets: ['latin', 'latin-ext'],
  axes: ['SOFT', 'WONK', 'opsz'],
  variable: '--font-fraunces',
  display: 'swap',
})

const sans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  axes: ['opsz'],
  variable: '--font-dm-sans',
  display: 'swap',
})

const hand = Caveat({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-caveat',
  display: 'swap',
})

export async function generateMetadata({ params }:
{
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, i18nNamespaces);

  return {
    title: {
      template: "%s - Christoph Derszteler",
      default: t("metadata.default"),
    },
    description: t('metadata.description'),
  }
}

export default async function RootLayout({params, children}: {
  params: Promise<{ locale: string }>
  children: React.ReactNode
}) {
  const { locale } = await params;
  const { i18n } = await initTranslations(locale, i18nNamespaces);

  return (
    <html lang={i18n.language} className={clsx(display.variable, sans.variable, hand.variable, "h-full antialiased")} suppressHydrationWarning>
      <body className="min-h-full bg-bg font-sans text-ink">
        <ThemeRestorer/>
        <Providers>
          <Layout locale={locale}>{children}</Layout>
        </Providers>
      </body>
    </html>
  )
}
