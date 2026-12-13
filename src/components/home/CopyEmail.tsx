'use client'

import React, {useState} from "react";
import {CheckIcon, Square2StackIcon} from "@heroicons/react/20/solid";

export function CopyEmail({ email, label, done }: { email: string, label: string, done: string }) {
  const [copied, setCopied] = useState(false)

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1800)
        } catch {
          window.location.href = `mailto:${email}`
        }
      }}
      aria-label={copied ? done : label}
      title={label}
      className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-card shadow-[var(--shadow-soft)] transition duration-300 ease-spring hover:scale-105 active:scale-90"
    >
      {copied && (
        <svg aria-hidden="true" viewBox="0 0 40 32" className="mail-plane pointer-events-none absolute h-7 w-9 opacity-0 drop-shadow-sm">
          <path d="M39 13 1 1l19 30 4-12Z" fill="#fffdf6"/>
          <path d="M39 13 1 1l18 20 5-2Z" fill="#e9cb96"/>
          <path d="M20 31 1 1l19 15Z" fill="#c57b44"/>
          <path d="M20 16 1 1l30 22Z" fill="#fff6de"/>
        </svg>
      )}
      {copied ? <CheckIcon className="h-5 w-5 text-leaf"/> : <Square2StackIcon className="h-5 w-5 text-ink/70"/>}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-9 whitespace-nowrap rounded-full bg-btn px-2.5 py-1 text-xs font-semibold text-btn-ink transition duration-300 ease-spring ${copied ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`}
      >
        {done}
      </span>
    </button>
  )
}
