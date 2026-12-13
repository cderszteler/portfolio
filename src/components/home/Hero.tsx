import React from "react";
import {Scene} from "@/components/scene/Scene";
import {Button} from "@/components/Button";
import {LiquidGlass} from "@/components/glass/LiquidGlass";
import {currently, loc} from "@/data/cv";
import {Translation} from "@/app/i18n";
import {ArrowDownIcon, ArrowDownTrayIcon} from "@heroicons/react/20/solid";

export function Hero({ t, locale }: { t: Translation, locale: string }) {
  const now = currently()

  return (
    <section className="relative h-[max(100svh,56vw)] min-h-[620px]">
      <Scene signs={[
        { label: t('hero.signs.journey'), href: '#journey' },
        { label: t('hero.signs.hello'), href: '#contact' },
      ]}>
        <div className="flex h-full flex-col items-center px-5 pt-[clamp(6.5rem,16svh,10.5rem)] text-center">
          {now && (
            <LiquidGlass
              variant="regular"
              radius={999}
              refract={false}
              className="pointer-events-auto flex animate-pop items-center gap-2.5 py-1.5 pl-2 pr-4 text-sm"
            >
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf opacity-60"/>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-leaf"/>
              </span>
              <span className="text-ink/60">{t('hero.now')}</span>
              <span className="font-medium">{loc(now.title, locale)}<span className="hidden sm:inline"> · {loc(now.org, locale)}</span></span>
            </LiquidGlass>
          )}
          <h1 className="display mt-6 animate-rise text-[clamp(3.3rem,10.4vw,9.4rem)] font-semibold leading-[0.95] [animation-delay:120ms]">
            {t('hero.greeting')}{' '}
            <span className="relative inline-block whitespace-nowrap">
              {t('hero.name')}
              <svg aria-hidden="true" viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute -bottom-[0.06em] left-[2%] h-[0.16em] w-[96%] overflow-visible">
                <path className="hero-squiggle" d="M3 14C40 4 70 22 110 12S180 4 220 13 280 10 297 8" fill="none" strokeWidth="7" strokeLinecap="round"/>
              </svg>
            </span>
            <span className="text-bloom">.</span>
          </h1>
          <p className="mt-6 max-w-[34rem] animate-rise text-[clamp(1.05rem,1.55vw,1.3rem)] leading-relaxed text-ink/80 [animation-delay:240ms]">
            {t('hero.lead')}
          </p>
          <div className="pointer-events-auto mt-8 flex animate-rise flex-wrap justify-center gap-3 [animation-delay:360ms]">
            <Button href="#journey" size="lg" external={false}>
              {t('hero.journey')}
              <ArrowDownIcon className="h-4 w-4 transition-transform duration-500 ease-spring group-hover/button:translate-y-0.5"/>
            </Button>
            <Button variant="glass" size="lg" href={t('hero.cvHref')} download>
              <ArrowDownTrayIcon className="h-4 w-4"/>
              {t('hero.cv')}
            </Button>
          </div>
        </div>
      </Scene>
    </section>
  )
}
