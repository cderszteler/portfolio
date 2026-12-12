'use client'

import React, {useEffect, useState} from "react";
import clsx from "clsx";
import {ClockIcon} from "@heroicons/react/24/outline";
import {LiquidGlass} from "@/components/glass/LiquidGlass";
import {WidgetLabel} from "@/components/SimpleLayout";

const timeZone = 'Europe/Berlin'

function bonnTime(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  return { h: get('hour'), m: get('minute'), s: get('second') }
}

export function ClockWidget({ label, city, locale, className }: {
  label: string
  city: string
  locale: string
  className?: string
}) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const { h, m, s } = now ? bonnTime(now) : { h: 10, m: 9, s: 30 }
  const digital = now
    ? new Intl.DateTimeFormat(locale, { timeZone, hour: '2-digit', minute: '2-digit' }).format(now)
    : '--:--'

  return (
    <LiquidGlass
      variant="frosted"
      radius={32}
      interactive
      className={clsx('flex flex-col justify-between gap-6 p-7', className)}
    >
      <WidgetLabel icon={ClockIcon}>{label}</WidgetLabel>
      <div className="relative mx-auto aspect-square w-full max-w-[12.5rem]">
        <div className="absolute inset-0 rounded-full bg-white/35 shadow-[inset_0_2px_6px_rgb(6_28_54/0.18),inset_0_0_0_1px_rgb(255_255_255/0.5)] dark:bg-black/25 dark:shadow-[inset_0_2px_8px_rgb(0_0_0/0.6),inset_0_0_0_1px_rgb(255_255_255/0.08)]"/>
        {Array.from({ length: 60 }, (_, i) => (
          <span
            key={i}
            className="absolute left-1/2 top-0 h-1/2 origin-bottom"
            style={{ transform: `translateX(-50%) rotate(${i * 6}deg)` }}
          >
            <span
              className={clsx(
                'absolute left-1/2 top-[7%] -translate-x-1/2 rounded-full',
                i % 5 === 0 ? 'h-[9%] w-[3px] bg-ink/70 dark:bg-white/80' : 'h-[4%] w-px bg-ink/30 dark:bg-white/30',
              )}
            />
          </span>
        ))}
        <Hand angle={(h % 12) * 30 + m * 0.5} className="h-[27%] w-[5px] bg-ink dark:bg-white"/>
        <Hand angle={m * 6 + s * 0.1} className="h-[38%] w-[3.5px] bg-ink dark:bg-white"/>
        <Hand angle={s * 6} className="h-[42%] w-[1.5px] bg-coral" tail/>
        <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-coral bg-white"/>
      </div>
      <div className="flex items-baseline justify-between">
        <p className="text-2xl font-semibold tracking-tight">{city}</p>
        <p className="text-2xl font-medium tabular-nums text-ink/60 dark:text-white/60" suppressHydrationWarning>{digital}</p>
      </div>
    </LiquidGlass>
  )
}

function Hand({ angle, className, tail }: { angle: number, className: string, tail?: boolean }) {
  return (
    <span
      className={clsx('absolute bottom-1/2 left-1/2 origin-bottom rounded-full', className)}
      style={{ transform: `translateX(-50%) rotate(${angle}deg)`, transition: angle === 0 ? 'none' : 'transform 0.4s cubic-bezier(0.34, 1.6, 0.64, 1)' }}
    >
      {tail && <span className="absolute left-0 top-full h-[30%] w-full rounded-full bg-coral"/>}
    </span>
  )
}
