import React from "react";
import {TranslationProvider} from "@/components/TranslationProvider";
import initTranslations from "@/app/i18n";
import {Footer} from "./Footer";
import {Header} from "./header/Header";

const i18nNamespaces = ['index'];

export async function Layout({ locale, children }:
{
  locale: string
  children: React.ReactNode
}) {
  const { t, resources } = await initTranslations(locale, i18nNamespaces);

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <TranslationProvider locale={locale} resources={resources} namespaces={i18nNamespaces}>
        <Header/>
      </TranslationProvider>
      <main className="flex-auto">{children}</main>
      <Footer t={t} locale={locale}/>
    </div>
  )
}
