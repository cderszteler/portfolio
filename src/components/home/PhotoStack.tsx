'use client'

import Image, {type StaticImageData} from "next/image";
import React, {useLayoutEffect, useRef, useState} from "react";

const tilt = [-5, 4, -2.5, 6, -7]

const place = (photo: number, depth: number) =>
  `translate(${depth * 7}px, ${depth * -5}px) rotate(${tilt[photo % tilt.length] + (depth === 0 ? 0 : depth * 1.5)}deg)`

/**
 * A pile of polaroids. Click the top one to toss it to the back. The pile
 * reorders at once, so you can flick through as fast as you like while the
 * tossed photos are still on their way round.
 */
export function PhotoStack({ photos, hint }: { photos: { src: StaticImageData, caption: string }[], hint: string }) {
  const [stack, setStack] = useState(() => ({ order: photos.map((_, i) => i), tossed: -1, turn: 0 }))
  const cards = useRef(new Map<number, HTMLSpanElement>())

  const next = () => setStack(({ order, turn }) => ({ order: [...order.slice(1), order[0]], tossed: order[0], turn: turn + 1 }))

  useLayoutEffect(() => {
    const card = cards.current.get(stack.tossed)
    if (!card || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    card.getAnimations().forEach((animation) => animation.cancel())
    const top = stack.order.length + 1
    card.animate([
      { transform: place(stack.tossed, 0), zIndex: top },
      { transform: 'translate(62%, -9%) rotate(15deg)', zIndex: top, offset: .38 },
      { transform: place(stack.tossed, stack.order.length - 1), zIndex: 0 },
    ], { duration: 480, easing: 'cubic-bezier(.3, .75, .35, 1)' })
  }, [stack])

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={next}
        aria-label={hint}
        className="relative aspect-[4/5] w-[min(78vw,22rem)] outline-offset-8"
      >
        {stack.order.map((photo, depth) => (
          <span
            key={photo}
            ref={(node) => {
              if (node) cards.current.set(photo, node)
              else cards.current.delete(photo)
            }}
            className="absolute inset-0 rounded-[6px] bg-[#fffdf8] p-3 pb-14 shadow-[0_1px_2px_rgb(0_0_0/0.08),0_18px_40px_-14px_rgb(23_53_42/0.45)] transition-transform duration-300 ease-out-expo"
            style={{
              zIndex: photos.length - depth,
              transform: place(photo, depth),
              // The tossed photo flies its own path; a transition would override it.
              transition: photo === stack.tossed ? 'none' : undefined,
            }}
          >
            <span className="relative block h-full w-full overflow-hidden rounded-[3px] bg-[#e8e2d4]">
              <Image
                src={photos[photo].src}
                alt=""
                fill
                placeholder="blur"
                sizes="22rem"
                className="object-cover"
              />
            </span>
            <span className="absolute inset-x-0 bottom-3 text-center font-hand text-2xl text-[#33302a]">
              {photos[photo].caption}
            </span>
          </span>
        ))}
      </button>
      <p className="mt-8 font-hand text-xl text-ink/55">↺ {hint}</p>
    </div>
  )
}
