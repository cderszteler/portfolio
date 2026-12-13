import React from 'react'

/** A five-petalled cherry blossom: the site's little logo. */
export function Blossom({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <g transform="translate(20 20)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <path
            key={angle}
            d="M0-2C-5.5-6-7-12.5-3.6-16.2-2.4-17.5-1.1-16.6 0-15.2 1.1-16.6 2.4-17.5 3.6-16.2 7-12.5 5.5-6 0-2Z"
            transform={`rotate(${angle})`}
            className="fill-bloom"
          />
        ))}
        {[36, 108, 180, 252, 324].map((angle) => (
          <path key={angle} d="M0-3.5L0-8.5" transform={`rotate(${angle})`} className="stroke-sun" strokeWidth="1.6" strokeLinecap="round"/>
        ))}
        <circle r="3.2" className="fill-sun"/>
      </g>
    </svg>
  )
}
