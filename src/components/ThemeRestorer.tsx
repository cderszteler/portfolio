'use client'

import {useLayoutEffect} from 'react'

/**
 * The locale is part of the root layout, so switching languages remounts it and
 * React strips every attribute from <html>, the theme included. The theme
 * provider only puts it back in a passive effect; by then other layout effects
 * have already read styles, and anything with a colour transition fades in from
 * light. Rendered first in <body>, this restores the theme before them.
 */
export function ThemeRestorer() {
  useLayoutEffect(() => {
    const html = document.documentElement
    if (html.hasAttribute('data-theme')) return
    let theme: string | null = null
    try {
      theme = document.cookie.match(/(?:^|;\s*)theme=([^;]*)/)?.[1] ?? localStorage.getItem('theme')
    } catch {
      // Storage can be blocked; fall back to the system preference.
    }
    if (theme !== 'light' && theme !== 'dark') {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    html.setAttribute('data-theme', theme)
    html.style.colorScheme = theme
  }, [])

  return null
}
