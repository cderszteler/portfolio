import React from "react";
import initTranslations from "@/app/i18n";
import {Hero} from "@/components/home/Hero";
import {JourneySection} from "@/components/home/JourneySection";
import {ProjectsSection} from "@/components/home/ProjectsSection";
import {AboutSection} from "@/components/home/AboutSection";
import {ContactSection} from "@/components/home/ContactSection";
import {Breeze} from "@/components/scene/Breeze";
import {Dapple, Evening} from "@/components/scene/Dapple";

const i18nNamespaces = ['home', 'index'];

export default async function Home({ params }:
{
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, i18nNamespaces);

  return (
    <>
      <Hero t={t} locale={locale}/>
      <div className="downstream">
        <Dapple/>
        <Evening/>
        <Breeze/>
        <JourneySection t={t} locale={locale}/>
        <ProjectsSection t={t}/>
        <AboutSection t={t} locale={locale}/>
      </div>
      <ContactSection t={t} locale={locale}/>
    </>
  )
}
