'use client'

import React, {useCallback, useEffect, useId, useRef, useState} from 'react'
import clsx from 'clsx'
import Link from 'next/link'

export type GlassVariant = 'clear' | 'regular' | 'frosted'
export type GlassTint = 'default' | 'coral' | 'ink'

// Blur inside the SVG filter (refracting browsers). The CSS fallback uses
// its own, stronger values because it has no refraction to sell the depth.
const svgBlur: Record<GlassVariant, number> = {
  clear: 0.3,
  regular: 2.5,
  frosted: 9,
}

let refractionSupport: boolean | undefined

/**
 * Refraction relies on SVG filters inside `backdrop-filter`, which only
 * Chromium renders. Everyone else gets the frosted CSS fallback.
 */
function supportsRefraction() {
  if (refractionSupport !== undefined) return refractionSupport
  const nav = navigator as Navigator & {
    userAgentData?: { brands?: { brand: string }[] }
  }
  const brands = (nav.userAgentData?.brands ?? []).map((b) => b.brand).join(' ')
  const reduced = window.matchMedia('(prefers-reduced-transparency: reduce)').matches
  refractionSupport = !reduced && /Chrom|Edge|Opera|Brave/i.test(brands)
  return refractionSupport
}

const mapCache = new Map<string, string>()

/**
 * Builds a displacement map for a rounded rectangle. The centre stays neutral
 * (no distortion); a convex bezel along the edge bends the backdrop inwards,
 * the way light behaves at the rim of a thick piece of glass.
 * Red encodes horizontal displacement, green vertical.
 */
function displacementMap(width: number, height: number, radius: number, bezel: number) {
  const scale = Math.min(1, 420 / Math.max(width, height))
  const w = Math.max(4, Math.round(width * scale))
  const h = Math.max(4, Math.round(height * scale))
  const r = Math.min(radius * scale, w / 2, h / 2)
  const b = Math.max(1, Math.min(bezel * scale, w / 2, h / 2))
  const key = `${w}:${h}:${r.toFixed(1)}:${b.toFixed(1)}`
  const cached = mapCache.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const image = ctx.createImageData(w, h)
  const data = image.data
  const hw = w / 2
  const hh = h / 2

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - hw
      const py = y + 0.5 - hh
      const qx = Math.abs(px) - (hw - r)
      const qy = Math.abs(py) - (hh - r)
      const ox = Math.max(qx, 0)
      const oy = Math.max(qy, 0)
      const corner = Math.hypot(ox, oy)
      // Distance from the edge, positive inside the shape.
      const inside = r - corner - Math.min(Math.max(qx, qy), 0)

      let dx = 0
      let dy = 0
      if (inside > 0 && inside < b) {
        let nx: number
        let ny: number
        if (corner > 0) {
          nx = ox / corner
          ny = oy / corner
        } else if (qx > qy) {
          nx = 1
          ny = 0
        } else {
          nx = 0
          ny = 1
        }
        const t = 1 - inside / b
        const magnitude = t * t * (1.6 - 0.6 * t)
        dx = -nx * Math.sign(px) * magnitude
        dy = -ny * Math.sign(py) * magnitude
      }

      const i = (y * w + x) * 4
      data[i] = 128 + dx * 127
      data[i + 1] = 128 + dy * 127
      data[i + 2] = 128
      data[i + 3] = 255
    }
  }

  ctx.putImageData(image, 0, 0)
  const url = canvas.toDataURL()
  mapCache.set(key, url)
  return url
}

function channelMatrix(channel: 0 | 1 | 2) {
  const rows = [0, 1, 2].map((c) =>
    c === channel
      ? [c === 0 ? 1 : 0, c === 1 ? 1 : 0, c === 2 ? 1 : 0, 0, 0]
      : [0, 0, 0, 0, 0]
  )
  return [...rows.flat(), 0, 0, 0, 1, 0].join(' ')
}

function GlassFilter({id, width, height, map, blur, strength, aberration}: {
  id: string
  width: number
  height: number
  map: string
  blur: number
  strength: number
  aberration: number
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{position: 'absolute', width: 0, height: 0, pointerEvents: 'none'}}
    >
      <filter
        id={id}
        x="0"
        y="0"
        width={width}
        height={height}
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft"/>
        <feImage
          href={map}
          x="0"
          y="0"
          width={width}
          height={height}
          preserveAspectRatio="none"
          result="map"
        />
        {aberration > 0 ? (
          <>
            {([0, 1, 2] as const).map((channel) => (
              <React.Fragment key={channel}>
                <feDisplacementMap
                  in="soft"
                  in2="map"
                  scale={strength * (1 - aberration * channel)}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result={`d${channel}`}
                />
                <feColorMatrix
                  in={`d${channel}`}
                  type="matrix"
                  values={channelMatrix(channel)}
                  result={`c${channel}`}
                />
              </React.Fragment>
            ))}
            <feBlend in="c0" in2="c1" mode="screen" result="c01"/>
            <feBlend in="c01" in2="c2" mode="screen" result="refracted"/>
          </>
        ) : (
          <feDisplacementMap
            in="soft"
            in2="map"
            scale={strength}
            xChannelSelector="R"
            yChannelSelector="G"
            result="refracted"
          />
        )}
        <feColorMatrix in="refracted" type="saturate" values="1.45"/>
      </filter>
    </svg>
  )
}

/** Attributes passed through to the rendered element (links, buttons, forms, ARIA, data-*). */
type PassThroughProps = Omit<React.HTMLAttributes<HTMLElement>, 'className' | 'style' | 'children'> & {
  href?: string
  target?: string
  rel?: string
  type?: string
  download?: boolean | string
  disabled?: boolean
  [data: `data-${string}`]: unknown
}

type LiquidGlassProps = PassThroughProps & {
  /** Element to render. Pass 'link' for a Next.js link (server components cannot pass the component itself). */
  as?: React.ElementType | 'link'
  /** How much of the backdrop shows through: clear lenses, regular chrome, frosted panels. */
  variant?: GlassVariant
  tint?: GlassTint
  /** Corner radius in px; use 999 for capsules. */
  radius?: number
  /** Width of the refracting rim in px. */
  bezel?: number
  /** Maximum displacement in px (roughly double the visible shift). */
  strength?: number
  /** Chromatic split between colour channels at the rim, 0 to disable. */
  aberration?: number
  /**
   * Bend the backdrop at the rim. Defaults to on for clear and regular glass;
   * frosted panels blur so much that refraction is barely visible but costly.
   */
  refract?: boolean
  /** Adds a specular highlight that follows the pointer. */
  interactive?: boolean
  /**
   * Paint the material on the element itself instead of a backing layer.
   * Needed for elements that fade in, because opacity on an ancestor hides
   * the backdrop from nested layers.
   */
  self?: boolean
  className?: string
  style?: React.CSSProperties
  children?: React.ReactNode
}

export const LiquidGlass = React.forwardRef<HTMLElement, LiquidGlassProps>(function LiquidGlass({
  as = 'div',
  variant = 'regular',
  tint = 'default',
  radius = 28,
  bezel,
  strength,
  aberration = 0,
  refract,
  interactive = false,
  self = false,
  className,
  style,
  children,
  ...props
}, forwardedRef) {
  const Component: React.ElementType = as === 'link' ? Link : as
  const ref = useRef<HTMLElement | null>(null)
  const setRef = useCallback((element: HTMLElement | null) => {
    ref.current = element
    if (typeof forwardedRef === 'function') forwardedRef(element)
    else if (forwardedRef) forwardedRef.current = element
  }, [forwardedRef])
  const id = `lg-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const [shape, setShape] = useState<{ w: number; h: number; map: string; bezel: number } | null>(null)
  const refracts = refract ?? variant !== 'frosted'

  useEffect(() => {
    const element = ref.current
    if (!element || !refracts || !supportsRefraction()) return

    let frame = 0
    const measure = () => {
      const w = element.offsetWidth
      const h = element.offsetHeight
      if (!w || !h) return
      const r = Math.min(radius, w / 2, h / 2)
      const rim = bezel ?? Math.min(Math.max(r * 0.8, 12), 30)
      setShape((previous) =>
        previous && previous.w === w && previous.h === h && previous.bezel === rim
          ? previous
          : {w, h, bezel: rim, map: displacementMap(w, h, r, rim)}
      )
    }

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    })
    observer.observe(element)
    measure()

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [radius, bezel, refracts])

  const refraction = refracts && shape?.map
    ? {backdropFilter: `url(#${id})`, WebkitBackdropFilter: `url(#${id})`}
    : undefined

  const onPointerMove = interactive
    ? (event: React.PointerEvent<HTMLElement>) => {
        const rect = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
        event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
        props.onPointerMove?.(event)
      }
    : props.onPointerMove

  return (
    <Component
      ref={setRef}
      className={clsx(
        'glass',
        `glass-${variant}`,
        tint !== 'default' && `glass-tint-${tint}`,
        self && 'glass-self',
        interactive && 'glass-interactive',
        className,
      )}
      style={{
        '--lg-radius': `${radius}px`,
        ...(self ? refraction : undefined),
        ...style,
      } as React.CSSProperties}
      {...props}
      onPointerMove={onPointerMove}
    >
      {!self && <span aria-hidden="true" className="glass-layer" style={refraction}/>}
      {refracts && shape?.map && (
        <GlassFilter
          id={id}
          width={shape.w}
          height={shape.h}
          map={shape.map}
          blur={svgBlur[variant]}
          strength={strength ?? Math.round(shape.bezel * 1.6)}
          aberration={aberration}
        />
      )}
      {children}
    </Component>
  )
})
