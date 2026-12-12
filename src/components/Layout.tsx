import React from "react";
import Image from "next/image";
import {TranslationProvider} from "@/components/TranslationProvider";
import initTranslations from "@/app/i18n";
import wallpaper from "@/images/photos/image-3.jpg";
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
    <div
      className="relative flex min-h-screen w-full flex-col"
      style={{'--wallpaper': `url(${wallpaper.src})`} as React.CSSProperties}
    >
      <Wallpaper/>
      <TranslationProvider locale={locale} resources={resources} namespaces={i18nNamespaces}>
        <Header/>
      </TranslationProvider>
      <main className="flex-auto">{children}</main>
      <Footer t={t} locale={locale}/>
    </div>
  )
}

/**
 * The page sits on a photograph, like a phone's wallpaper. All glass on the
 * site refracts it, so it carries the whole colour palette.
 */
function Wallpaper() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <Image
        src={wallpaper}
        alt=""
        fill
        priority
        placeholder="blur"
        quality={88}
        sizes="100vw"
        className="wallpaper object-cover object-[50%_38%]"
      />
      <div className="absolute inset-0 bg-[radial-gradient(130%_90%_at_50%_10%,transparent_45%,rgb(4_18_36/0.28))] dark:bg-[linear-gradient(180deg,rgb(3_9_20/0.5),rgb(3_9_20/0.2)_40%,rgb(2_6_14/0.7))]"/>
    </div>
  )
}
