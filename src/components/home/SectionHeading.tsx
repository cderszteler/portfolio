import React from "react";
import clsx from "clsx";

const dots = { leaf: 'bg-leaf', sky: 'bg-sky', bloom: 'bg-bloom', sun: 'bg-sun' } as const

export function SectionHeading({ kicker, title, lead, color = 'leaf', center, className }: {
  kicker: string
  title: string
  lead?: string
  color?: keyof typeof dots
  center?: boolean
  className?: string
}) {
  return (
    <div className={clsx('reveal', center && 'mx-auto text-center', className)}>
      <p className="kicker">
        <span className={clsx('h-2 w-2 rounded-full', dots[color])}/>
        {kicker}
      </p>
      <h2 className="display mt-3 text-[clamp(2.4rem,5.4vw,4.2rem)] font-semibold leading-[1.02]">{title}</h2>
      {lead && <p className={clsx('mt-4 max-w-2xl text-lg leading-relaxed text-ink/70', center && 'mx-auto')}>{lead}</p>}
    </div>
  )
}
