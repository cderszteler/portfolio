import React from "react";
import clsx from "clsx";
import {Instrument_Sans} from "next/font/google";

import '@/styles/tailwind.css'
import {Layout} from "@/components/Layout";
import {Providers} from "./providers";
import initTranslations from "@/app/i18n";

const i18nNamespaces = ['index'];

const sans = Instrument_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-instrument',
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
    <html lang={i18n.language} className={clsx(sans.variable, "h-full antialiased")} suppressHydrationWarning>
      <body className="min-h-full font-sans text-ink dark:text-white">
        <Providers>
          <Layout locale={locale}>{children}</Layout>
        </Providers>
      </body>
    </html>
  )
}
