import React, { useId } from 'react'

// Each seam runs from the crown to the throat. The outer panels appear
// narrower as the fabric curves away from the viewer.
export function Balloon() {
  const id = useId().replace(/:/g, '')
  const fill = (part: string) => 'url(#' + id + part + ')'
  const widths = [88, 81, 62, 32]
  return (
    <svg viewBox="0 0 200 276" className="balloon" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'red'} x2=".3" y2="1">
          <stop stopColor="#ff8554" /><stop offset=".4" stopColor="#de3927" /><stop offset="1" stopColor="#972438" />
        </linearGradient>
        <linearGradient id={id + 'linen'} x2="0" y2="1">
          <stop stopColor="#fff6ca" /><stop offset=".6" stopColor="#ffdf90" /><stop offset="1" stopColor="#ce784b" />
        </linearGradient>
        <radialGradient id={id + 'light'} cx=".28" cy=".23" r=".77">
          <stop stopColor="#fff6b2" stopOpacity=".72" /><stop offset=".52" stopColor="#ffcb84" stopOpacity=".04" />
          <stop offset=".88" stopColor="#501d35" stopOpacity=".3" /><stop offset="1" stopColor="#3e2038" stopOpacity=".66" />
        </radialGradient>
        <linearGradient id={id + 'basket'}>
          <stop stopColor="#7f4226" /><stop offset=".28" stopColor="#e2a054" /><stop offset="1" stopColor="#703522" />
        </linearGradient>
        <pattern id={id + 'weave'} width="8" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 0h8M0 3h8M3 0v3m4 0v3" stroke="#632d21" strokeWidth=".9" strokeOpacity=".65" />
        </pattern>
        <radialGradient id={id + 'fire'}>
          <stop stopColor="#fff8a2" /><stop offset="1" stopColor="#ff8b16" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M83 13Q100 -1 117 13" fill="#7b3633" />
      {widths.map((w, i) => {
        const neck = w * .19
        return <path key={w} d={`M100 10 C${100 - w * .62} 5 ${100 - w} 42 ${100 - w} 85 C${100 - w} 136 ${100 - neck} 173 ${100 - neck} 206 L${100 + neck} 206 C${100 + neck} 173 ${100 + w} 136 ${100 + w} 85 C${100 + w} 42 ${100 + w * .62} 5 100 10Z`}
          fill={fill(i % 2 ? 'red' : 'linen')} stroke="#913829" strokeOpacity=".4" strokeWidth="1.2" />
      })}
      <path d="M100 10C46 5 12 42 12 85c0 51 71 88 71 121h34c0-33 71-70 71-121C188 42 154 5 100 10" fill={fill('light')} />
      <path d="M14 100q8 15 12 8 9 23 17 9 13 27 29 8 28 29 56 0 16 19 29-8 8 14 17-9 4 7 12-8" fill="none" stroke="#ffd882" strokeWidth="2.2" />
      {[26, 43, 72, 128, 157, 174].map((x, i) => (
        <g key={x} transform={`translate(${x} ${[108, 117, 125, 125, 117, 108][i]})`}>
          <circle r="3" fill="#ffde83" /><path d="M0 2l-2 8h4Z" fill="#e99746" />
        </g>
      ))}
      <g fill="#fff0be" transform="translate(100 92)">
        {[0, 72, 144, 216, 288].map(a => <path key={a} transform={`rotate(${a})`} d="M0-2Q-12-14-3-19L0-16L3-19Q12-14 0-2" />)}
        <circle r="3.8" fill="#ffd154" />
      </g>
      <path d="M80 194q20 7 40 0l-3 13H83Z" fill="#255349" stroke="#613e28" strokeWidth="1.5" />
      <path d="M82 199q18 6 36 0" stroke="#ffda88" strokeWidth="2" fill="none" />
      <g className="balloon-basket">
        <path d="M84 204l1 40m30 0 1-40m-24 1 2 38m14-38-2 38" stroke="#4e3024" strokeWidth="1.7" />
        <g className="burner">
          <circle cx="100" cy="205" r="32" fill={fill('fire')} />
          <path d="M100 222Q88 211 101 200 111 214 100 222" fill="#fff8a6" />
        </g>
        <rect x="92" y="220" width="16" height="6" rx="2" fill="#693a27" />
        <path d="M80 241h40l-4 26q-16 5-32 0Z" fill={fill('basket')} stroke="#552e23" strokeWidth="2" />
        <path d="M80 241h40l-4 26q-16 5-32 0Z" fill={fill('weave')} />
        <rect x="78" y="239" width="44" height="6" rx="3" fill={fill('basket')} stroke="#5f3825" strokeWidth="1.5" />
        <path d="M86 244q-8 8-5 13 5 3 9-1l-2-12m25 0-2 12q4 4 9 1l-5-13" fill="#f2bd76" stroke="#844528" />
      </g>
    </svg>
  )
}
