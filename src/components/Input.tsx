'use client'

import clsx from 'clsx'
import React, {useMemo, useState} from "react";

type PatternCheckedInput = {
  displayInvalid?: boolean,
  error?: string | undefined,
  pattern?: RegExp
}

type PatternCheckedEnhanced<T> = Omit<T, 'pattern'> & PatternCheckedInput

const errorTextStyle = "mt-2 px-1 text-sm font-medium text-red-700 dark:text-red-300"

export function Input({
  className,
  error,
  displayInvalid,
  pattern,
  ...props
}: PatternCheckedEnhanced<React.ComponentPropsWithoutRef<'input'>>) {
  const [input, setInput] = useState<string>()

  const displayError = useMemo(
    () => displayInvalid && !pattern?.test(input || ""),
    [displayInvalid, input, pattern]
  )

  return (
    <>
      <input
        className={clsx('glass-field text-[15px]', className)}
        data-invalid={displayError || undefined}
        aria-invalid={displayError || undefined}
        {...props}
        onChange={(event) => {
          setInput(event.target.value)
          props.onChange?.(event)
        }}
      />
      {displayError && (<p className={errorTextStyle}>{error}</p>)}
    </>
  )
}

export function Textarea({
  className,
  error,
  displayInvalid,
  pattern,
  ...props
}: PatternCheckedEnhanced<React.ComponentPropsWithoutRef<'textarea'>>) {
  const [input, setInput] = useState<string>()

  const displayError = useMemo(
    () => displayInvalid && !pattern?.test(input || ""),
    [displayInvalid, input, pattern]
  )

  return (
    <>
      <textarea
        className={clsx('glass-field text-[15px]', className)}
        data-invalid={displayError || undefined}
        aria-invalid={displayError || undefined}
        {...props}
        onChange={(event) => {
          setInput(event.target.value)
          props.onChange?.(event)
        }}
      />
      {displayError && (<p className={errorTextStyle}>{error}</p>)}
    </>
  )
}

export function Label({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<'label'>) {
  return (
    <label
      className={clsx('block px-1 text-sm font-semibold text-ink/75 dark:text-white/75', className)}
      {...props}
    >
      {children}
    </label>
  )
}
