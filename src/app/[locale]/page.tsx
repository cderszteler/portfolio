import React from "react";
import initTranslations from "@/app/i18n";
import {Hero} from "@/components/home/Hero";
import {JourneySection} from "@/components/home/JourneySection";
import {ProjectsSection} from "@/components/home/ProjectsSection";
import {AboutSection} from "@/components/home/AboutSection";
import {ContactSection} from "@/components/home/ContactSection";
import {River} from "@/components/river/River";
import {Breeze} from "@/components/river/Breeze";
import {Dapple, Evening} from "@/components/river/Dapple";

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
        <River/>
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
