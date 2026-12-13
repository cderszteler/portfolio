import clsx from 'clsx'
import Link from 'next/link'
import React from "react";
import {LiquidGlass} from "@/components/glass/LiquidGlass";

const sizes = {
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-14 px-7 text-base',
}

type ButtonProps = {
  /** `primary` is a solid forest-green pill, `glass` a drop of liquid glass for use over pictures. */
  variant?: 'primary' | 'glass' | 'soft'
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

const base = 'group/button inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold tracking-[-0.01em] outline-offset-4 transition duration-500 ease-spring hover:scale-[1.03] active:scale-[0.96] active:duration-150 disabled:pointer-events-none disabled:opacity-60'

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  external,
  download,
  ...props
}: ButtonProps) {
  const linkProps = external ? { target: '_blank', rel: 'noreferrer' } : {}

  if (variant === 'glass') {
    const as = props.href === undefined ? 'button' : (external || download ? 'a' : 'link')
    return (
      <LiquidGlass
        as={as}
        variant="regular"
        radius={999}
        aberration={0.08}
        interactive
        download={download || undefined}
        {...linkProps}
        {...props}
        className={clsx(base, sizes[size], 'text-ink', className)}
      >
        {children}
      </LiquidGlass>
    )
  }

  className = clsx(
    base,
    sizes[size],
    variant === 'primary'
      ? 'bg-btn text-btn-ink shadow-[0_10px_30px_-12px_rgb(var(--btn-rgb)/0.7)] hover:shadow-[0_16px_36px_-12px_rgb(var(--btn-rgb)/0.75)]'
      : 'bg-ink/[0.07] text-ink hover:bg-ink/[0.11]',
    className,
  )

  if (props.href === undefined) {
    return <button className={className} {...props}>{children}</button>
  }
  if (external || download) {
    return <a className={className} download={download || undefined} {...linkProps} {...props}>{children}</a>
  }
  return <Link className={className} {...props}>{children}</Link>
}
