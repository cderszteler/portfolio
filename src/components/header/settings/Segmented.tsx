'use client'

import React from "react";
import clsx from "clsx";
import {LiquidGlass} from "@/components/glass/LiquidGlass";

export type SegmentedOption<T extends string> = {
  value: T
  label: string
  icon?: React.ComponentType<{ className?: string }>
}

/** A segmented control whose selection is a drop of glass sliding between options. */
export function Segmented<T extends string>({ options, value, onChange, label, className }: {
  options: SegmentedOption<T>[]
  value: T | undefined
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  const index = Math.max(0, options.findIndex((option) => option.value === value))

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={clsx(
        'relative grid rounded-full bg-ink/[0.06] p-1 shadow-[inset_0_1px_2px_rgb(6_28_54/0.12)] dark:bg-black/30',
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const Icon = option.icon
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={clsx(
              'relative flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-medium transition-colors duration-300',
              active ? 'text-ink dark:text-white' : 'text-ink/55 hover:text-ink dark:text-white/55 dark:hover:text-white',
            )}
          >
            {Icon && <Icon className="h-4 w-4"/>}
            {option.label}
          </button>
        )
      })}
      <LiquidGlass
        aria-hidden="true"
        variant="clear"
        radius={999}
        bezel={12}
        strength={22}
        aberration={0.12}
        className="pointer-events-none absolute inset-y-1 left-1 bg-white/75 transition-transform duration-[600ms] ease-spring dark:bg-white/15"
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
    </div>
  )
}
