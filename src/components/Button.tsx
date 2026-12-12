import clsx from 'clsx'
import React from "react";
import {LiquidGlass} from "@/components/glass/LiquidGlass";

const variants = {
  primary: { tint: 'coral', text: 'text-white' },
  secondary: { tint: 'default', text: 'text-ink dark:text-white' },
} as const

const sizes = {
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-14 px-7 text-base',
  icon: 'h-14 w-14',
}

type ButtonProps = {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  className?: string
  children?: React.ReactNode
  /** Opens in a new tab or downloads: rendered as a plain anchor instead of a Next.js link. */
  external?: boolean
  download?: boolean
} & (
  | (React.ComponentPropsWithoutRef<'button'> & { href?: undefined })
  | (Omit<React.ComponentPropsWithoutRef<'a'>, 'download'> & { href: string })
)

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  children,
  external,
  download,
  ...props
}: ButtonProps) {
  const style = variants[variant]
  const as = props.href === undefined ? 'button' : (external || download ? 'a' : 'link')
  const linkProps = external ? { target: '_blank', rel: 'noreferrer' } : {}

  return (
    <LiquidGlass
      as={as}
      variant="regular"
      tint={style.tint}
      radius={999}
      aberration={0.08}
      interactive
      download={download || undefined}
      {...linkProps}
      {...props}
      className={clsx(
        'inline-flex select-none items-center justify-center gap-2 font-semibold tracking-[-0.01em] outline-offset-4 transition-transform duration-500 ease-spring hover:scale-[1.03] active:scale-[0.96] active:duration-150 disabled:pointer-events-none disabled:opacity-60',
        sizes[size],
        style.text,
        className,
      )}
    >
      {children}
    </LiquidGlass>
  )
}
