import {Ambience} from "@/components/scene/Ambience";
import React from "react";
import {Scene} from "@/components/scene/Scene";
import {Butterfly} from "@/components/scene/Butterfly";
import {Button} from "@/components/Button";
import {currently, loc} from "@/data/cv";
import {Translation} from "@/app/i18n";
import {ArrowDownIcon, ArrowDownTrayIcon} from "@heroicons/react/20/solid";

export function Hero({ t, locale }: { t: Translation, locale: string }) {
  const now = currently()

  return (
    <section id="top" className="hero">
      <Scene
        toDay={t('hero.toDay')}
        kite={t('hero.kite')}
        lamp={t('hero.lamp')}
        branches={t('hero.branches')}
        toNight={t('hero.toNight')}
        signs={[
          { label: t('hero.signs.journey'), href: '#journey' },
          { label: t('hero.signs.hello'), href: '#contact' },
        ]}
      >
        <div className="hero-intro">
          {now && (
            <div className="hero-now">
              <span className="size-2 rounded-full bg-leaf"/>
              <span>{t('hero.now')}</span>
              <span className="font-semibold">{loc(now.title, locale)}<span className="hidden sm:inline"> · {loc(now.org, locale)}</span></span>
            </div>
          )}
          <h1 className="display animate-rise font-semibold">
            {t('hero.greeting')}{' '}
            <span className="inline-block whitespace-nowrap">
              <span className="relative inline-block">
                {t('hero.name')}
                <svg aria-hidden="true" viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute -bottom-[0.06em] left-[2%] h-[0.16em] w-[96%] overflow-visible">
                  <path className="hero-squiggle" d="M3 14C40 4 70 22 110 12S180 4 220 13 280 10 297 8" fill="none" strokeWidth="7" strokeLinecap="round"/>
                </svg>
              </span><span className="text-bloom">.</span>
            </span>
          </h1>
          <p className="animate-rise text-balance [animation-delay:120ms]">{t('hero.lead')}</p>
          <div className="hero-actions animate-rise [animation-delay:240ms]">
            <Button href="#journey" size="lg" className="max-sm:h-12 max-sm:px-4 max-sm:text-sm">
              {t('hero.journey')}
              <ArrowDownIcon className="h-4 w-4 transition-transform duration-500 ease-spring group-hover/button:translate-y-0.5"/>
            </Button>
            <Button variant="glass" size="lg" className="max-sm:h-12 max-sm:px-4 max-sm:text-sm" href={t('hero.cvHref')} download>
              <ArrowDownTrayIcon className="h-4 w-4"/>
              {t('hero.cv')}
            </Button>
          </div>
        </div>
      </Scene>
      <Butterfly/>
      <Ambience label={t('hero.sound')} silent={t('hero.silent')} playing={t('hero.playing')}/>
    </section>
  )
}
