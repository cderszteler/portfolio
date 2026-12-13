import React from "react";

const icons = {
  music: (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8 overflow-visible" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <rect x="4" y="9" width="24" height="16" rx="2.5"/>
      <path d="M10 25V9M16 25V9M22 25V9"/>
      <path d="M8 9h4v9H8ZM14 9h4v9h-4ZM20 9h4v9h-4Z" fill="currentColor"/>
    </svg>
  ),
  training: (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8 overflow-visible" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 16h10"/>
      <rect x="6.5" y="9" width="4.5" height="14" rx="1.5"/>
      <rect x="21" y="9" width="4.5" height="14" rx="1.5"/>
      <path d="M3.5 12.5v7M28.5 12.5v7"/>
    </svg>
  ),
  books: (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8 overflow-visible" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M5 26V7h5v19M10 26V9h5v17"/>
      <path d="m16 9.5 4.8-1.3 4.8 17.6-4.8 1.3Z"/>
      <path d="M5 11h5M10 13h5M17.5 13.5l4.6-1.2"/>
    </svg>
  ),
}

const tints = ['bg-sun-soft text-sun', 'bg-leaf-soft text-leaf', 'bg-bloom-soft text-bloom']

export function Interests({ items }: { items: { id: keyof typeof icons, label: string }[] }) {
  return (
    <ul className="grid grid-cols-3 gap-3 sm:gap-4">
      {items.map((item, i) => (
        <li key={item.id} className={`card interest-${item.id} flex flex-col items-center gap-3 px-3 py-5 text-center`}>
          <span className={`relative grid h-14 w-14 place-items-center rounded-2xl ${tints[i % tints.length]}`}>
            {icons[item.id]}
          </span>
          <span className="text-sm font-medium leading-snug">{item.label}</span>
        </li>
      ))}
    </ul>
  )
}
