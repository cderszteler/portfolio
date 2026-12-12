import React from "react";
import clsx from "clsx";
import {Container} from "@/components/Container";
import {LiquidGlass} from "@/components/glass/LiquidGlass";

export function PageHeader({ eyebrow, title, intro, className }: {
  eyebrow?: string
  title: string
  intro?: string
  className?: string
}) {
  return (
    <LiquidGlass
      as="header"
      variant="frosted"
      radius={40}
      className={clsx('animate-rise p-8 sm:p-12', className)}
    >
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50 dark:text-white/50">{eyebrow}</p>
      )}
      <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-6xl">
        {title}
      </h1>
      {intro && (
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/70 text-pretty dark:text-white/70">
          {intro}
        </p>
      )}
    </LiquidGlass>
  )
}

export function SimpleLayout({ children, className }: { children?: React.ReactNode, className?: string }) {
  return (
    <Container className={clsx('pt-28 sm:pt-36', className)}>
      {children}
    </Container>
  )
}

export function WidgetLabel({ icon: Icon, children, className }: {
  icon?: React.ComponentType<{ className?: string }>
  children: React.ReactNode
  className?: string
}) {
  return (
    <p className={clsx('flex items-center gap-2 text-[13px] font-semibold text-ink/55 dark:text-white/55', className)}>
      {Icon && <Icon className="h-4 w-4"/>}
      {children}
    </p>
  )
}
