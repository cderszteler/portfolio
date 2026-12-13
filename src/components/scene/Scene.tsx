import React from 'react'
import clsx from 'clsx'
import {
  area,
  type Circle,
  fir,
  type Fn,
  grass,
  leafy,
  line,
  type Point,
  ribbon,
  ridge,
  rng,
  round,
  spline,
} from './geometry'
import {SceneStage} from './SceneStage'

/*
 * Bonn in spring, painted in SVG: the Siebengebirge with the Drachenfels ruin
 * across the Rhine, the Minster, the university's palace and the Post Tower
 * in the valley, a footpath through a meadow full of flowers and a cherry tree
 * in bloom. Every colour is a CSS variable, so switching the theme turns the
 * whole scene from day into night (see `.scene` in tailwind.css).
 *
 * The picture is split into stacked layers. Each one drifts with the pointer
 * by its depth and lags behind on scroll by its `lag`, which gives parallax;
 * the hero copy sits between the valley and the hills in front of it.
 */

const VB = '0 0 1600 1000'
const v = (name: string) => `var(--${name})`
const paint = (name: string, opacity?: number): React.CSSProperties =>
  opacity === undefined ? { fill: v(name) } : { fill: v(name), opacity }

function Layer({ depth, lag, className, children }: {
  depth: number
  lag: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <svg
      viewBox={VB}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className={clsx('scene-layer', className)}
      style={{ '--depth': depth, '--lag': lag } as React.CSSProperties}
    >
      {children}
    </svg>
  )
}

function Gradient({ id, y1, y2, stops }: { id: string, y1: number, y2: number, stops: [number, string, number?][] }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y1} y2={y2}>
      {stops.map(([offset, color, opacity]) => (
        <stop key={offset} offset={offset} style={{ stopColor: v(color), stopOpacity: opacity ?? 1 }}/>
      ))}
    </linearGradient>
  )
}

function Glow({ id, color, opacity = 1 }: { id: string, color: string, opacity?: number }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" style={{ stopColor: v(color), stopOpacity: opacity }}/>
      <stop offset="1" style={{ stopColor: v(color), stopOpacity: 0 }}/>
    </radialGradient>
  )
}

function Circles({ circles, color, opacity }: { circles: Circle[], color: string, opacity?: number }) {
  return (
    <g style={paint(color, opacity)}>
      {circles.map((c, i) => <circle key={i} cx={round(c.cx)} cy={round(c.cy)} r={round(c.r)}/>)}
    </g>
  )
}

/** Soft blobs scattered under a ridge: forest texture on distant hills. */
function Dapple({ f, seed, count, x0, x1, depth, size, color, opacity }: {
  f: Fn, seed: number, count: number, x0: number, x1: number, depth: number, size: number, color: string, opacity: number
}) {
  const random = rng(seed)
  const blobs = Array.from({ length: count }, () => {
    const x = x0 + random() * (x1 - x0)
    const y = f(x) + 6 + random() * depth
    const s = size * (0.6 + random() * 0.8)
    return { x: round(x), y: round(y), rx: round(s), ry: round(s * 0.62) }
  })
  return (
    <g style={paint(color, opacity)}>
      {blobs.map((b, i) => <ellipse key={i} cx={b.x} cy={b.y} rx={b.rx} ry={b.ry}/>)}
    </g>
  )
}

function Fir({ x, y, h }: { x: number, y: number, h: number }) {
  const tree = fir(x, y, h)
  return (
    <g>
      <path d={tree.trunk} style={paint('trunk')}/>
      <path d={tree.light} style={paint('fir-1')}/>
      <path d={tree.dark} style={paint('fir-2')}/>
    </g>
  )
}

function Leafy({ x, y, r, seed, tone = 'tree' }: { x: number, y: number, r: number, seed: number, tone?: 'tree' | 'bloom' }) {
  const tree = leafy(x, y, r, rng(seed))
  return (
    <g>
      <ellipse cx={x} cy={y} rx={round(r * 0.95)} ry={round(r * 0.2)} style={paint('shade', 0.22)}/>
      <path d={tree.trunk} style={paint('trunk')}/>
      <Circles circles={tree.canopy} color={tone === 'bloom' ? 'bloom-2' : 'tree-2'}/>
      <Circles
        circles={tree.canopy.map((c) => ({ cx: c.cx - c.r * 0.12, cy: c.cy - c.r * 0.14, r: c.r * 0.82 }))}
        color={tone === 'bloom' ? 'bloom-1' : 'tree-1'}
      />
      <Circles circles={tree.light} color={tone === 'bloom' ? 'bloom-3' : 'tree-hl'} opacity={0.85}/>
    </g>
  )
}

/** Trees along a ridge, smaller and denser where the hill is further away. */
function Grove({ f, seed, x0, x1, count, size, sink = 6, firs = 0.4, bloom = 0 }: {
  f: Fn, seed: number, x0: number, x1: number, count: number, size: number, sink?: number, firs?: number, bloom?: number
}) {
  const random = rng(seed)
  const trees = Array.from({ length: count }, (_, i) => {
    const x = x0 + ((i + random() * 0.8) / count) * (x1 - x0)
    const y = f(x) + sink + random() * sink * 2
    const kind = random() < firs ? 'fir' : random() < bloom ? 'bloom' : 'tree'
    return { x: round(x), y: round(y), kind, s: size * (0.75 + random() * 0.5), seed: Math.floor(random() * 1e6) }
  }).sort((a, b) => a.y - b.y)

  return (
    <g>
      {trees.map((t, i) => t.kind === 'fir'
        ? <Fir key={i} x={t.x} y={t.y} h={t.s * 3.2}/>
        : <Leafy key={i} x={t.x} y={t.y} r={t.s} seed={t.seed} tone={t.kind === 'bloom' ? 'bloom' : 'tree'}/>
      )}
    </g>
  )
}

/* ------------------------------------------------------------------------ */
/* Sky                                                                      */
/* ------------------------------------------------------------------------ */

function Sky() {
  const random = rng(7)
  const stars = Array.from({ length: 110 }, () => ({
    cx: round(-160 + random() * 1920),
    cy: round(-300 + random() * 820),
    r: round(0.5 + random() * random() * 1.9),
    delay: round(random() * 6),
  }))

  return (
    <Layer depth={0} lag={0.52}>
      <defs>
        <Gradient id="sc-sky" y1={-320} y2={660} stops={[[0, 'sky-1'], [0.58, 'sky-2'], [1, 'sky-3']]}/>
        <Glow id="sc-horizon" color="horizon" opacity={0.85}/>
        <Glow id="sc-sun-glow" color="sun-glow" opacity={0.75}/>
        <Glow id="sc-moon-glow" color="moon-glow" opacity={0.5}/>
      </defs>
      <rect x="-400" y="-1000" width="2400" height="1800" fill="url(#sc-sky)"/>
      <ellipse cx="1180" cy="620" rx="1100" ry="330" fill="url(#sc-horizon)"/>
      <g className="scene-stars">
        {stars.map((s, i) => (
          <circle key={i} className="scene-star" cx={s.cx} cy={s.cy} r={s.r} style={{ fill: v('star'), animationDelay: `${s.delay}s` }}/>
        ))}
      </g>
      <g className="scene-sun">
        <circle cx="1330" cy="290" r="300" fill="url(#sc-sun-glow)"/>
        <circle cx="1330" cy="290" r="46" style={paint('sun-disk')} className="scene-hit" data-scene-toggle=""/>
      </g>
      <g className="scene-moon">
        <circle cx="1330" cy="270" r="230" fill="url(#sc-moon-glow)"/>
        <g className="scene-hit" data-scene-toggle="">
          <circle cx="1330" cy="270" r="38" style={paint('moon')}/>
          <circle cx="1317" cy="261" r="8" style={paint('moon-2', 0.55)}/>
          <circle cx="1343" cy="282" r="5.5" style={paint('moon-2', 0.5)}/>
          <circle cx="1338" cy="252" r="3" style={paint('moon-2', 0.45)}/>
          <circle cx="1314" cy="285" r="3.5" style={paint('moon-2', 0.4)}/>
        </g>
      </g>
    </Layer>
  )
}

/* ------------------------------------------------------------------------ */
/* Clouds and birds                                                         */
/* ------------------------------------------------------------------------ */

function cloudShape(x: number, y: number, w: number, seed: number) {
  const random = rng(seed)
  const n = Math.max(4, Math.round(w / 34))
  const base: Circle[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const r = w * 0.085 * (0.55 + 0.65 * Math.sin(Math.PI * t)) * (0.85 + random() * 0.35)
    base.push({ cx: x + t * w, cy: y - r * 0.25, r })
  }
  const top: Circle[] = []
  const m = Math.max(2, Math.round(n / 2.6))
  for (let i = 0; i < m; i++) {
    const t = (i + 0.5) / m
    const r = w * 0.15 * (0.62 + 0.5 * Math.sin(Math.PI * t)) * (0.85 + random() * 0.3)
    top.push({ cx: x + w * (0.14 + 0.72 * t) + (random() - 0.5) * w * 0.05, cy: y - w * 0.09 - r * 0.55, r })
  }
  const crown: Circle[] = []
  const k = Math.max(1, Math.round(m / 2))
  for (let i = 0; i < k; i++) {
    const t = (i + 0.5) / k
    const r = w * 0.13 * (0.8 + random() * 0.35)
    crown.push({ cx: x + w * (0.3 + 0.4 * t) + (random() - 0.5) * w * 0.08, cy: y - w * 0.2 - r * 0.7, r })
  }
  const all = [...base, ...top, ...crown]
  const highest = all.reduce((a, b) => (a.cy - a.r < b.cy - b.r ? a : b))
  const light: Circle[] = [...top, ...crown].map((c) => ({ cx: c.cx - c.r * 0.24, cy: c.cy - c.r * 0.3, r: c.r * 0.58 }))
  return { circles: all, light, top: highest.cy - highest.r }
}

const clouds = [
  { x: -150, y: 472, w: 560, seed: 3, speed: 70 },
  { x: 1190, y: 505, w: 400, seed: 11, speed: 90 },
  { x: 640, y: 175, w: 170, seed: 5, speed: 55 },
  { x: 1000, y: 110, w: 120, seed: 9, speed: 65 },
  { x: 300, y: 120, w: 130, seed: 13, speed: 80 },
]

const birds = [
  { x: 360, y: 430, s: 1.1, duration: 95, delay: -62 },
  { x: 420, y: 470, s: 0.85, duration: 105, delay: -68 },
  { x: 1440, y: 560, s: 0.7, duration: 120, delay: -20 },
]

function Clouds() {
  return (
    <Layer depth={0.08} lag={0.46}>
      <defs>
        {clouds.map((c, i) => {
          const shape = cloudShape(c.x, c.y, c.w, c.seed)
          return (
            <React.Fragment key={i}>
              <Gradient id={`sc-cloud-${i}`} y1={shape.top} y2={c.y} stops={[[0, 'cloud-1'], [0.62, 'cloud-1'], [1, 'cloud-2']]}/>
              <linearGradient id={`sc-cloud-fade-${i}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={c.y - c.w * 0.1} y2={c.y + 4}>
                <stop offset="0" stopColor="#fff"/>
                <stop offset="1" stopColor="#fff" stopOpacity="0"/>
              </linearGradient>
              <mask id={`sc-cloud-mask-${i}`} maskUnits="userSpaceOnUse" x={c.x - 300} y={c.y - 700} width={c.w + 600} height="720">
                <rect x={c.x - 300} y={c.y - 700} width={c.w + 600} height="720" fill={`url(#sc-cloud-fade-${i})`}/>
              </mask>
            </React.Fragment>
          )
        })}
      </defs>
      <g className="scene-clouds">
        {clouds.map((c, i) => {
          const shape = cloudShape(c.x, c.y, c.w, c.seed)
          return (
            <g key={i} className="scene-drift" style={{ animationDuration: `${c.speed}s` }}>
              <g mask={`url(#sc-cloud-mask-${i})`}>
                <g fill={`url(#sc-cloud-${i})`}>
                  {shape.circles.map((s, j) => <circle key={j} cx={round(s.cx)} cy={round(s.cy)} r={round(s.r)}/>)}
                </g>
                <Circles circles={shape.light} color="cloud-hl" opacity={0.7}/>
              </g>
            </g>
          )
        })}
      </g>
      <g>
        {birds.map((b, i) => (
          <g key={i} className="scene-bird" style={{ animationDuration: `${b.duration}s`, animationDelay: `${b.delay}s` }}>
            <g transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
              <path
                className="scene-wing"
                d="M-11 0Q-5.5-6.5 0 0Q5.5-6.5 11 0"
                style={{ animationDelay: `${i * -0.21}s` }}
                fill="none"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        ))}
      </g>
    </Layer>
  )
}

/* ------------------------------------------------------------------------ */
/* Distant hills and the Siebengebirge                                      */
/* ------------------------------------------------------------------------ */

const haze = ridge(600, [], [{ a: 7, l: 410 }, { a: 4, l: 170, ph: 1 }])
const farHills = ridge(616, [
  { x: 880, h: 42, w: 150 },
  { x: 1110, h: 58, w: 210 },
  { x: 1390, h: 50, w: 170 },
  { x: 1640, h: 66, w: 230 },
], [{ a: 3, l: 120 }])
const siebengebirge = ridge(658, [
  { x: 70, h: 150, w: 72 },
  { x: 228, h: 198, wl: 130, wr: 112 },
  { x: 348, h: 142, w: 70 },
  { x: 470, h: 134, w: 64, p: 4 },
  { x: 640, h: 152, wl: 72, wr: 40, p: 1.7 },
], [{ a: 3, l: 60 }, { a: 2, l: 23, ph: 2 }])

function Mountains() {
  return (
    <Layer depth={0.18} lag={0.38}>
      <defs>
        <Gradient id="sc-far" y1={540} y2={620} stops={[[0, 'far-1'], [1, 'far-2']]}/>
        <Gradient id="sc-mtn" y1={450} y2={640} stops={[[0, 'mtn-1'], [1, 'mtn-2']]}/>
        <Gradient id="sc-mist" y1={560} y2={640} stops={[[0, 'mist', 0], [0.75, 'mist', 0.85], [1, 'mist', 0.6]]}/>
      </defs>
      <path d={area(haze, { step: 16 })} style={paint('haze')}/>
      <path d={area(farHills, { step: 12 })} fill="url(#sc-far)"/>
      <Dapple f={farHills} seed={21} count={60} x0={700} x1={1760} depth={30} size={8} color="far-dot" opacity={0.35}/>
      <path d={area(siebengebirge, { to: 820 })} fill="url(#sc-mtn)"/>
      <Dapple f={siebengebirge} seed={4} count={150} x0={-150} x1={720} depth={110} size={10} color="mtn-dot" opacity={0.4}/>
      <path d={line(siebengebirge, { to: 720 })} fill="none" style={{ stroke: v('mtn-rim') }} strokeWidth="2" opacity="0.55"/>
      {/* Drachenfels castle ruin */}
      <g style={paint('ruin')}>
        <path d="M635 508v-13h1.4v-1.6h1.4v1.6h1.4v-1.6h1.4v1.6h1.4v13Z"/>
        <path d="M642.5 508v-5h1.3v-1h1.4v1h1.3v5ZM629 508.5v-3.2h4v3.2Z"/>
      </g>
      {/* The hotel on top of the Petersberg */}
      <path d="M455 526v-5h9v-2.5h8v2.5h11v5Z" style={paint('wall')}/>
      <path className="scene-window" d="M458 522.5h2v1.5h-2ZM464 522.5h2v1.5h-2ZM470 522.5h2v1.5h-2ZM476 522.5h2v1.5h-2Z" style={paint('win')}/>
      <rect x="-300" y="555" width="2200" height="90" fill="url(#sc-mist)"/>
    </Layer>
  )
}

/* ------------------------------------------------------------------------ */
/* The valley: fields, the Rhine and Bonn                                   */
/* ------------------------------------------------------------------------ */

const valleyFloor = ridge(611, [], [{ a: 1.5, l: 300 }])
const river: Point[] = [[772, 612], [792, 632], [752, 662], [668, 694], [610, 727], [520, 760], [380, 792], [240, 822]]

type House = { x: number, y: number, w: number, h: number, roof: number, tone: number }

function houses(): House[] {
  const random = rng(31)
  const list: House[] = []
  const rows = [705, 716, 727, 738, 750, 762, 774]
  rows.forEach((y, row) => {
    const s = 0.75 + row * 0.12
    let x = 770 + random() * 30 - row * 6
    while (x < 1270 + row * 10) {
      const w = (11 + random() * 9) * s
      const skip = (x > 860 && x < 905 && y < 742) || (x > 1010 && x < 1060 && y < 748) || (x > 1080 && x < 1215 && y > 742 && y < 772)
      if (!skip && random() > 0.18) {
        list.push({ x, y: y + random() * 4, w, h: (7 + random() * 6) * s, roof: (5 + random() * 4) * s, tone: Math.floor(random() * 3) })
      }
      x += w + (1 + random() * 7) * s
    }
  })
  return list.sort((a, b) => a.y - b.y)
}

function Town() {
  const list = houses()
  const back = list.filter((h) => h.y < 742)
  const front = list.filter((h) => h.y >= 742)
  const draw = (h: House, i: number) => (
    <g key={i}>
      <rect x={round(h.x)} y={round(h.y - h.h)} width={round(h.w)} height={round(h.h)} style={paint(h.tone === 2 ? 'wall-2' : 'wall')}/>
      <path
        d={`M${round(h.x - 1)} ${round(h.y - h.h)}L${round(h.x + h.w / 2)} ${round(h.y - h.h - h.roof)}L${round(h.x + h.w + 1)} ${round(h.y - h.h)}Z`}
        style={paint(h.tone === 1 ? 'roof-2' : 'roof')}
      />
      <rect
        className="scene-window"
        x={round(h.x + h.w * 0.3)}
        y={round(h.y - h.h * 0.7)}
        width={round(Math.max(1.6, h.w * 0.16))}
        height={round(Math.max(1.6, h.h * 0.24))}
        style={paint('win')}
      />
    </g>
  )

  return (
    <g>
      {back.map(draw)}
      {/* Post Tower */}
      <g>
        <path d="M869 742V648q0-9 9.5-9t9.5 9v94Z" fill="url(#sc-glass)"/>
        <path d="M878.5 639q-9.5 0-9.5 9v94h9.5Z" style={paint('glass-2', 0.45)}/>
        <path d="M869 690h19v2.5h-19ZM869 664h19v1.5h-19ZM869 716h19v1.5h-19Z" style={paint('wall', 0.7)}/>
        <circle className="scene-beacon" cx="878.5" cy="636" r="2.2" style={paint('beacon')}/>
      </g>
      {/* Bonn Minster */}
      <g>
        <path d="M1020 748v-26h30v26Z" style={paint('minster')}/>
        <path d="M1017 723l18-10 18 10Z" style={paint('roof-2')}/>
        <path d="M1030 724v-26h10v26Z" style={paint('minster')}/>
        <path d="M1029 699l6-32 6 32Z" style={paint('spire')}/>
        <path d="M1021 724v-12h5v12ZM1044 724v-12h5v12Z" style={paint('minster')}/>
        <path d="M1020.5 713l3-9 3 9ZM1043.5 713l3-9 3 9Z" style={paint('spire')}/>
        <path className="scene-window" d="M1033 706h4v6h-4Z" style={paint('win')}/>
      </g>
      {/* The university's main building, the old electoral palace */}
      <g>
        <path d="M1086 770v-22h126v22Z" style={paint('palace')}/>
        <path d="M1082 749l8-8h118l8 8Z" style={paint('roof-2')}/>
        <path d="M1086 770v-30h14v30ZM1198 770v-30h14v30ZM1141 770v-27h16v27Z" style={paint('palace-2')}/>
        <path d="M1084 741l9-8 9 8ZM1196 741l9-8 9 8ZM1139 744l10-9 10 9Z" style={paint('roof-2')}/>
        <path
          className="scene-window"
          d="M1104 754h3v5h-3ZM1111 754h3v5h-3ZM1118 754h3v5h-3ZM1125 754h3v5h-3ZM1132 754h3v5h-3ZM1163 754h3v5h-3ZM1170 754h3v5h-3ZM1177 754h3v5h-3ZM1184 754h3v5h-3ZM1191 754h3v5h-3ZM1146 752h6v8h-6Z"
          style={paint('win')}
        />
      </g>
      {front.map(draw)}
    </g>
  )
}

function Fields() {
  const random = rng(17)
  const rows: { y0: number, y1: number }[] = []
  let y = 618
  let h = 5
  while (y < 830) {
    rows.push({ y0: y, y1: y + h })
    y += h
    h *= 1.32
  }
  const colors = ['field-1', 'field-2', 'field-3', 'field-1', 'field-2']
  const patches: { d: string, color: string, rows?: string }[] = []
  rows.forEach(({ y0, y1 }, r) => {
    const spread = 1 + r * 0.25
    let x = 520 - r * 30 + random() * 40
    while (x < 1420 + r * 30) {
      const w = (40 + random() * 70) * spread
      const skew = (x - 900) * 0.06 * (y1 - y0) / 30
      const color = colors[Math.floor(random() * colors.length)]
      const d = `M${round(x)} ${round(y0)}L${round(x + w)} ${round(y0)}L${round(x + w + skew)} ${round(y1)}L${round(x + skew)} ${round(y1)}Z`
      let furrows: string | undefined
      if (color === 'field-3' || random() < 0.25) {
        furrows = ''
        for (let k = 1; k < 4; k++) {
          const fy = y0 + ((y1 - y0) * k) / 4
          furrows += `M${round(x + 2)} ${round(fy)}L${round(x + w - 2 + skew * k / 4)} ${round(fy)}`
        }
      }
      patches.push({ d, color, rows: furrows })
      x += w + random() * 4
    }
  })
  return (
    <g>
      {patches.map((p, i) => <path key={i} d={p.d} style={paint(p.color, 0.9)}/>)}
      <path d={patches.map((p) => p.rows ?? '').join('')} fill="none" style={{ stroke: v('field-line') }} strokeWidth="0.9" opacity="0.6"/>
    </g>
  )
}

function Boat() {
  return (
    <g className="scene-boat">
      <g transform="translate(742 640)">
        <path d="M-13 0h26l-4 4h-18Z" style={paint('boat')}/>
        <path d="M-9 0v-4h16v4Z" style={paint('boat-2')}/>
        <path d="M-6 -4v-2.5h8v2.5Z" style={paint('boat')}/>
        <path className="scene-window" d="M-7-2.6h2v1.6h-2ZM-3-2.6h2v1.6h-2ZM1-2.6h2v1.6h-2ZM5-2.6h1v1.6h-1Z" style={paint('win')}/>
      </g>
    </g>
  )
}

function Valley() {
  const random = rng(5)
  const poplars = [[700, 672], [716, 668], [585, 735], [565, 742], [820, 650], [455, 776], [804, 656]] as const
  const shimmer = spline(river, 6).filter((_, i) => i % 3 === 1).slice(2, 16)

  return (
    <Layer depth={0.3} lag={0.28}>
      <defs>
        <Gradient id="sc-valley" y1={610} y2={820} stops={[[0, 'valley-1'], [1, 'valley-2']]}/>
        <Gradient id="sc-river" y1={612} y2={820} stops={[[0, 'river-2'], [1, 'river-1']]}/>
        <Gradient id="sc-glass" y1={640} y2={742} stops={[[0, 'glass-1'], [1, 'glass-2']]}/>
        <Gradient id="sc-valley-mist" y1={600} y2={700} stops={[[0, 'mist', 0.7], [1, 'mist', 0]]}/>
      </defs>
      <path d={area(valleyFloor, { step: 20 })} fill="url(#sc-valley)"/>
      <Fields/>
      <path d={ribbon(river, 4, 74)} fill="url(#sc-river)"/>
      <g className="scene-shimmer" style={{ stroke: v('river-hl') }} strokeWidth="1.2" strokeLinecap="round">
        {shimmer.map(([x, y], i) => {
          const len = 3 + (y - 610) / 18
          return <path key={i} d={`M${round(x - len)} ${round(y + 1)}h${round(len * 2 * (0.6 + random() * 0.6))}`} style={{ animationDelay: `${round(random() * 4)}s` }}/>
        })}
      </g>
      {/* Kennedy bridge */}
      <g style={{ stroke: v('bridge') }} fill="none" strokeLinecap="round">
        <path d="M566 731Q611 719 662 729" strokeWidth="2.4"/>
        <path d="M590 727v6M638 726v6" strokeWidth="2"/>
      </g>
      <Boat/>
      {poplars.map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y - 9} rx="3.2" ry="10" style={paint('tree-2')}/>
          <ellipse cx={x - 0.8} cy={y - 10} rx="2" ry="8" style={paint('tree-1')}/>
        </g>
      ))}
      <Town/>
      <rect x="-300" y="600" width="2200" height="100" fill="url(#sc-valley-mist)"/>
    </Layer>
  )
}

/* ------------------------------------------------------------------------ */
/* Hills in front of the valley                                             */
/* ------------------------------------------------------------------------ */

const midLeft = ridge(862, [{ x: 150, h: 160, w: 470, p: 2.5 }], [{ a: 7, l: 260 }, { a: 3, l: 90, ph: 1 }])
const midRight = ridge(862, [{ x: 1560, h: 152, w: 420, p: 2.5 }], [{ a: 6, l: 240, ph: 2 }])

function Vineyard() {
  let d = ''
  for (let k = 0; k < 7; k++) {
    for (let x = 395; x < 575; x += 9) {
      const y = midLeft(x) + 10 + k * 7
      d += `M${x} ${round(y)}l4.5 ${round((midLeft(x + 4.5) - midLeft(x)))}`
    }
  }
  return <path d={d} fill="none" style={{ stroke: v('vine') }} strokeWidth="2.2" strokeLinecap="round" opacity="0.8"/>
}

function MidHills() {
  return (
    <Layer depth={0.5} lag={0.18}>
      <defs>
        <Gradient id="sc-mid" y1={690} y2={860} stops={[[0, 'hill-1'], [1, 'hill-2']]}/>
      </defs>
      <path d={area(midLeft, { to: 900 })} fill="url(#sc-mid)"/>
      <path d={area(midRight, { from: 1000 })} fill="url(#sc-mid)"/>
      <Dapple f={midLeft} seed={8} count={40} x0={-150} x1={560} depth={60} size={14} color="hill-dot" opacity={0.3}/>
      <Dapple f={midRight} seed={9} count={34} x0={1180} x1={1760} depth={60} size={14} color="hill-dot" opacity={0.3}/>
      <path d={line(midLeft, { to: 640 })} fill="none" style={{ stroke: v('rim') }} strokeWidth="2.5" opacity="0.6"/>
      <path d={line(midRight, { from: 1150 })} fill="none" style={{ stroke: v('rim') }} strokeWidth="2.5" opacity="0.6"/>
      <Vineyard/>
      <Grove f={midLeft} seed={12} x0={-140} x1={380} count={16} size={10} firs={0.55}/>
      <Grove f={midRight} seed={14} x0={1240} x1={1760} count={15} size={10} firs={0.3} bloom={0.45}/>
    </Layer>
  )
}

const nearLeft = ridge(962, [{ x: -40, h: 232, w: 420, p: 2.2 }], [{ a: 5, l: 210 }])
const nearRight = ridge(962, [{ x: 1700, h: 222, w: 430, p: 2.2 }], [{ a: 5, l: 190, ph: 1 }])

function Cottage() {
  return (
    <g>
      <ellipse cx="1483" cy="809" rx="40" ry="6" style={paint('shade', 0.25)}/>
      <path d="M1460 808v-25h46v25Z" style={paint('wall')}/>
      <path d="M1483 783h23v25h-23Z" style={paint('wall-2')}/>
      <path d="M1454 785l29-21 29 21Z" style={paint('roof')}/>
      <path d="M1483 764l29 21h-29Z" style={paint('roof-2')}/>
      <path d="M1495 773v-13h6v17Z" style={paint('roof-2')}/>
      <path d="M1477 808v-12h7v12Z" style={paint('door')}/>
      <path className="scene-window" d="M1465 790h7v6h-7ZM1490 790h7v6h-7Z" style={paint('win')}/>
      <path className="scene-smoke" d="M1498 756q-6-8 0-14t0-14" fill="none" style={{ stroke: v('smoke') }} strokeWidth="3" strokeLinecap="round"/>
    </g>
  )
}

function NearHills() {
  return (
    <Layer depth={0.72} lag={0.08}>
      <defs>
        <Gradient id="sc-near" y1={740} y2={920} stops={[[0, 'near-1'], [1, 'near-2']]}/>
      </defs>
      <path d={area(nearLeft, { to: 700 })} fill="url(#sc-near)"/>
      <path d={area(nearRight, { from: 1100 })} fill="url(#sc-near)"/>
      <path d={line(nearLeft, { to: 520 })} fill="none" style={{ stroke: v('rim') }} strokeWidth="3" opacity="0.5"/>
      <path d={line(nearRight, { from: 1250 })} fill="none" style={{ stroke: v('rim') }} strokeWidth="3" opacity="0.5"/>
      <Grove f={nearLeft} seed={22} x0={-150} x1={300} count={7} size={17} sink={5} firs={0.7}/>
      <Cottage/>
      <Grove f={nearRight} seed={24} x0={1330} x1={1450} count={3} size={16} sink={4} firs={0.2} bloom={1}/>
      <Grove f={nearRight} seed={25} x0={1540} x1={1760} count={5} size={18} sink={4} firs={0.6}/>
    </Layer>
  )
}

/* ------------------------------------------------------------------------ */
/* The meadow in front                                                      */
/* ------------------------------------------------------------------------ */

const meadow = ridge(886, [{ x: -80, h: 76, w: 360 }, { x: 1680, h: 58, w: 380 }], [{ a: 5, l: 300 }, { a: 2, l: 70, ph: 2 }])
const footpath: Point[] = [[1064, 760], [1042, 790], [1006, 822], [958, 858], [914, 902], [874, 952], [850, 1020], [840, 1080]]
const pathSamples = spline(footpath)

/** Centre and half-width of the footpath at a given height, to keep flowers off it. */
function pathAt(y: number) {
  let best = pathSamples[0]
  for (const p of pathSamples) if (Math.abs(p[1] - y) < Math.abs(best[1] - y)) best = p
  const t = pathSamples.indexOf(best) / (pathSamples.length - 1)
  return { x: best[0], half: (3 + 150 * Math.pow(t, 1.5)) / 2 }
}

function Flowers() {
  const random = rng(42)
  const kinds = ['daisy', 'daisy', 'daisy', 'poppy', 'cornflower', 'buttercup', 'daisy', 'poppy']
  const flowers: { x: number, y: number, s: number, kind: string, stem: number, lean: number }[] = []
  let guard = 0
  while (flowers.length < 150 && guard++ < 2000) {
    const edge = random() < 0.62
    const x = edge ? (random() < 0.5 ? -60 + random() * 520 : 1120 + random() * 560) : random() * 1600
    const top = meadow(x) + 8
    const y = top + Math.pow(random(), 0.7) * (1000 - top)
    const p = pathAt(y)
    if (Math.abs(x - p.x) < p.half + 14) continue
    const s = 0.45 + Math.max(0, (y - 840) / 160) * 1.35
    flowers.push({ x, y, s, kind: kinds[Math.floor(random() * kinds.length)], stem: 8 + random() * 14, lean: (random() - 0.5) * 6 })
  }
  flowers.sort((a, b) => a.y - b.y)
  const stems = flowers.map((f) => `M${round(f.x + f.lean * f.s)} ${round(f.y + f.stem * f.s)}Q${round(f.x + f.lean * 0.2)} ${round(f.y + f.stem * f.s * 0.5)} ${round(f.x)} ${round(f.y)}`).join('')

  return (
    <g>
      <path d={stems} fill="none" style={{ stroke: v('stem') }} strokeWidth="1.3" strokeLinecap="round"/>
      {flowers.map((f, i) => (
        <use key={i} href={`#sc-${f.kind}`} transform={`translate(${round(f.x)} ${round(f.y)}) scale(${round(f.s * 100) / 100})`}/>
      ))}
    </g>
  )
}

function FlowerSymbols() {
  return (
    <defs>
      <g id="sc-daisy">
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse key={i} cx="0" cy="-4.6" rx="1.9" ry="4.2" transform={`rotate(${i * 36})`} style={paint('daisy')}/>
        ))}
        <circle r="2.5" style={paint('daisy-c')}/>
      </g>
      <g id="sc-poppy">
        <circle cx="-2" cy="0" r="4.4" style={paint('poppy-2')}/>
        <circle cx="2" cy="-0.6" r="4.4" style={paint('poppy')}/>
        <circle cx="0" cy="-2.6" r="3.6" style={paint('poppy')}/>
        <circle cx="0.4" cy="-0.6" r="1.4" style={paint('poppy-c')}/>
      </g>
      <g id="sc-cornflower">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M0 0L-1.6-5.6L0-6.6L1.6-5.6Z" transform={`rotate(${i * 45})`} style={paint('cornflower')}/>
        ))}
        <circle r="1.6" style={paint('cornflower-c')}/>
      </g>
      <g id="sc-buttercup">
        {Array.from({ length: 5 }, (_, i) => (
          <circle key={i} cx="0" cy="-2.6" r="2.3" transform={`rotate(${i * 72})`} style={paint('buttercup')}/>
        ))}
        <circle r="1.3" style={paint('buttercup-c')}/>
      </g>
    </defs>
  )
}

/** The big cherry tree on the left, in full bloom. */
function CherryTree() {
  const random = rng(99)
  const clusters: [number, number, number][] = [
    [30, 700, 1.1], [120, 640, 1.2], [230, 690, 1.05], [305, 760, 0.85], [-50, 770, 1],
    [185, 600, 0.9], [60, 600, 0.95], [-30, 660, 0.9], [270, 630, 0.75], [140, 720, 0.8], [-80, 860, 0.8],
  ]
  const blossom = clusters.flatMap(([cx, cy, s]) => Array.from({ length: 18 }, () => {
    const a = random() * Math.PI * 2
    const d = Math.sqrt(random())
    return {
      cx: cx + Math.cos(a) * d * 62 * s,
      cy: cy + Math.sin(a) * d * 40 * s,
      r: (9 + random() * 17) * s,
    }
  }))
  const dots = Array.from({ length: 140 }, () => {
    const [cx, cy, s] = clusters[Math.floor(random() * clusters.length)]
    const a = random() * Math.PI * 2
    const d = Math.sqrt(random())
    return { cx: round(cx + Math.cos(a) * d * 80 * s), cy: round(cy + Math.sin(a) * d * 52 * s), r: round(1.3 + random() * 1.8) }
  })
  const petals = Array.from({ length: 46 }, () => ({
    cx: round(-60 + random() * 470),
    cy: round(905 + random() * 95),
    r: round(1.4 + random() * 1.6),
  }))

  return (
    <g>
      <path d="M8 1030C52 950 66 890 92 824L132 826C120 884 124 958 162 1030Z" style={paint('trunk')}/>
      <path d="M116 832C134 864 128 920 146 1000L132 1000C116 924 118 870 104 836Z" style={paint('trunk-2', 0.6)}/>
      <g fill="none" style={{ stroke: v('trunk') }} strokeLinecap="round">
        <path d="M108 834C90 784 62 742 26 702" strokeWidth="15"/>
        <path d="M118 830C150 772 182 730 232 696" strokeWidth="12"/>
        <path d="M122 844C182 822 244 800 306 786" strokeWidth="8"/>
        <path d="M100 806C122 760 140 720 128 650" strokeWidth="9"/>
        <path d="M70 760C40 760 0 770 -40 790" strokeWidth="7"/>
        <path d="M176 744C200 700 196 650 186 610" strokeWidth="6"/>
      </g>
      <Circles circles={blossom.map((c) => ({ cx: c.cx + c.r * 0.12, cy: c.cy + c.r * 0.18, r: c.r * 1.08 }))} color="bloom-2"/>
      <Circles circles={blossom.map((c) => ({ cx: c.cx - c.r * 0.12, cy: c.cy - c.r * 0.16, r: c.r * 0.86 }))} color="bloom-1"/>
      <Circles circles={blossom.filter((_, i) => i % 2 === 0).map((c) => ({ cx: c.cx - c.r * 0.34, cy: c.cy - c.r * 0.4, r: c.r * 0.4 }))} color="bloom-3" opacity={0.9}/>
      <g style={paint('bloom-3')}>
        {dots.map((d, i) => <circle key={i} cx={d.cx} cy={d.cy} r={d.r}/>)}
      </g>
      <g style={paint('bloom-1', 0.9)}>
        {petals.map((p, i) => <ellipse key={i} cx={p.cx} cy={p.cy} rx={p.r} ry={round(p.r * 0.6)}/>)}
      </g>
    </g>
  )
}

/** A wooden signpost by the path. Its boards are real links. */
function Signpost({ signs }: { signs: { label: string, href: string }[] }) {
  return (
    <g className="scene-signpost">
      <ellipse cx="988" cy="944" rx="26" ry="5" style={paint('shade', 0.3)}/>
      <path d="M982 944v-118h11v118Z" style={paint('post')}/>
      <path d="M987.5 826h5.5v118h-5.5Z" style={paint('post-2')}/>
      {signs.slice(0, 2).map((sign, i) => {
        const y = 840 + i * 36
        const left = i === 0
        const w = Math.max(98, sign.label.length * 9.6 + 34)
        const x0 = left ? 988 - w + 14 : 988 - 14
        const tip = left ? `M${x0} ${y}l-14 13 14 13` : `M${x0 + w} ${y}l14 13-14 13`
        return (
          <a key={sign.href} href={sign.href} tabIndex={-1} className="scene-sign scene-hit" style={{ transformOrigin: `988px ${y + 13}px` }}>
            <path d={`M${x0} ${y}h${w}v26h${-w}Z${tip}`} style={paint('board')}/>
            <path d={`M${x0} ${y + 21}h${w}v5h${-w}Z`} style={paint('board-2', 0.6)}/>
            <text
              x={x0 + w / 2 + (left ? -5 : 5)}
              y={y + 18}
              textAnchor="middle"
              className="scene-sign-text"
            >
              {sign.label}
            </text>
          </a>
        )
      })}
    </g>
  )
}

function Meadow({ signs }: { signs: { label: string, href: string }[] }) {
  const random = rng(77)
  const place = (x0: number, x1: number, y0 = 0, y1 = 1000) => (): Point => {
    for (let i = 0; i < 20; i++) {
      const x = x0 + random() * (x1 - x0)
      const top = Math.max(meadow(x) + 2, y0)
      const y = top + random() * (y1 - top)
      const p = pathAt(y)
      if (Math.abs(x - p.x) > p.half + 4) return [x, y]
    }
    return [x0, 1000]
  }
  const bands = [
    { d: grass(random, 260, place(-150, 1750, 0, 920), { height: 10, lean: 5 }), color: 'grass-1', delay: 0 },
    { d: grass(random, 300, place(-150, 1750, 880, 1000), { height: 16, lean: 7 }), color: 'grass-2', delay: -1.3 },
    { d: grass(random, 260, place(-150, 1750, 900, 1010), { height: 22, lean: 8 }), color: 'grass-1', delay: -2.1 },
  ]
  const stalks = (x0: number, x1: number, seed: number) => {
    const r = rng(seed)
    let d = ''
    let heads = ''
    for (let i = 0; i < 16; i++) {
      const x = x0 + r() * (x1 - x0)
      const h = 120 + r() * 140
      const bend = (r() - 0.3) * 60
      d += `M${round(x)} 1010q${round(bend * 0.25)} ${round(-h * 0.55)} ${round(bend)} ${round(-h)}`
      const tx = x + bend
      const ty = 1010 - h
      for (let k = 0; k < 6; k++) {
        heads += `M${round(tx - bend * 0.02 * k)} ${round(ty + k * 5)}a2 4.5 ${round(-20 + bend * 0.4)} 1 0 0.1 0Z`
      }
    }
    return { d, heads }
  }
  const leftStalks = stalks(-60, 330, 5)
  const rightStalks = stalks(1290, 1680, 6)

  return (
    <Layer depth={1} lag={0}>
      <FlowerSymbols/>
      <defs>
        <Gradient id="sc-meadow" y1={820} y2={1010} stops={[[0, 'meadow-1'], [1, 'meadow-2']]}/>
        <Gradient id="sc-path" y1={760} y2={1010} stops={[[0, 'path-1', 0], [0.22, 'path-1', 1], [1, 'path-2']]}/>
      </defs>
      <path d={area(meadow)} fill="url(#sc-meadow)"/>
      <g style={paint('sunlit', 0.35)}>
        <ellipse cx="560" cy="930" rx="260" ry="40"/>
        <ellipse cx="1240" cy="905" rx="200" ry="28"/>
      </g>
      <path d={ribbon(footpath, 3, 150, 1.5)} fill="url(#sc-path)"/>
      <path
        d={ribbon(footpath.map(([x, y]) => [x - 3, y] as Point), 1, 40, 1.5)}
        style={paint('path-3', 0.35)}
      />
      {bands.map((band, i) => (
        <path
          key={i}
          d={band.d}
          className="scene-sway"
          fill="none"
          style={{ stroke: v(band.color), animationDelay: `${band.delay}s` }}
          strokeWidth={1.3 + i * 0.35}
          strokeLinecap="round"
        />
      ))}
      <Flowers/>
      <Signpost signs={signs}/>
      <CherryTree/>
      <g className="scene-sway scene-sway-slow">
        <path d={leftStalks.d} fill="none" style={{ stroke: v('stalk') }} strokeWidth="2" strokeLinecap="round"/>
        <path d={leftStalks.heads} style={paint('stalk-head')}/>
      </g>
      <g className="scene-sway scene-sway-slow" style={{ animationDelay: '-1.7s' }}>
        <path d={rightStalks.d} fill="none" style={{ stroke: v('stalk') }} strokeWidth="2" strokeLinecap="round"/>
        <path d={rightStalks.heads} style={paint('stalk-head')}/>
      </g>
      {/* The meadow melts into the page below */}
      <path
        d="M-200 1004C40 984 230 1002 470 992S900 978 1150 990 1520 996 1800 982V1600H-200Z"
        style={paint('page')}
      />
    </Layer>
  )
}

/* ------------------------------------------------------------------------ */
/* Things that move on their own                                            */
/* ------------------------------------------------------------------------ */

function Drifters() {
  const random = rng(123)
  const petals = Array.from({ length: 18 }, () => ({
    x: round(-60 + random() * 420),
    y: round(580 + random() * 220),
    dx: round(320 + random() * 520),
    dy: round(220 + random() * 220),
    r: round(200 + random() * 520),
    duration: round(9 + random() * 9),
    delay: round(-random() * 18),
  }))
  const flies = Array.from({ length: 26 }, () => ({
    x: round(random() * 1600),
    y: round(760 + random() * 220),
    duration: round(4 + random() * 5),
    delay: round(-random() * 8),
    dx: round((random() - 0.5) * 40),
    dy: round(-10 - random() * 30),
  }))

  return (
    <Layer depth={1.1} lag={0}>
      <g className="scene-petals">
        {petals.map((p, i) => (
          <ellipse
            key={i}
            className="scene-petal"
            cx={p.x}
            cy={p.y}
            rx="3.4"
            ry="2.1"
            style={{
              fill: v('bloom-1'),
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              '--rot': `${p.r}deg`,
            } as React.CSSProperties}
          />
        ))}
      </g>
      <g className="scene-flies">
        {flies.map((f, i) => (
          <g
            key={i}
            className="scene-fly"
            style={{
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--dx': `${f.dx}px`,
              '--dy': `${f.dy}px`,
            } as React.CSSProperties}
          >
            <circle cx={f.x} cy={f.y} r="7" style={paint('firefly', 0.25)}/>
            <circle cx={f.x} cy={f.y} r="2" style={paint('firefly')}/>
          </g>
        ))}
      </g>
    </Layer>
  )
}

export function Scene({ signs, children }: {
  signs: { label: string, href: string }[]
  /** The hero copy, layered between the valley and the hills in front of it. */
  children: React.ReactNode
}) {
  return (
    <SceneStage>
      <div aria-hidden="true" className="scene-paint">
        <Sky/>
        <Clouds/>
        <Mountains/>
        <Valley/>
      </div>
      <div className="scene-copy">{children}</div>
      <div className="scene-paint">
        <MidHills/>
        <NearHills/>
        <Meadow signs={signs}/>
        <Drifters/>
      </div>
    </SceneStage>
  )
}
