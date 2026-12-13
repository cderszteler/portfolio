'use client'

import Image, {type StaticImageData} from "next/image";
import React, {useState} from "react";
import clsx from "clsx";

const tilt = [-5, 4, -2.5, 6, -7]

/** A pile of polaroids. Click the top one to send it to the back. */
export function PhotoStack({ photos, hint }: { photos: { src: StaticImageData, caption: string }[], hint: string }) {
  const [order, setOrder] = useState(() => photos.map((_, i) => i))
  const [leaving, setLeaving] = useState<number | null>(null)

  const next = () => {
    if (leaving !== null) return
    const top = order[0]
    setLeaving(top)
    window.setTimeout(() => {
      setOrder((current) => [...current.slice(1), current[0]])
      setLeaving(null)
    }, 420)
  }

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={next}
        aria-label={hint}
        className="relative aspect-[4/5] w-[min(78vw,22rem)] outline-offset-8"
      >
        {order.map((photo, depth) => {
          const isLeaving = leaving === photo
          return (
            <span
              key={photo}
              className={clsx(
                'absolute inset-0 rounded-[6px] bg-[#fffdf8] p-3 pb-14 shadow-[0_1px_2px_rgb(0_0_0/0.08),0_18px_40px_-14px_rgb(23_53_42/0.45)] transition-[transform,opacity] duration-[420ms] ease-out-expo',
                isLeaving && 'opacity-0',
              )}
              style={{
                zIndex: photos.length - depth,
                transform: isLeaving
                  ? 'translate(115%, -6%) rotate(22deg)'
                  : `translate(${depth * 7}px, ${depth * -5}px) rotate(${tilt[photo % tilt.length] + (depth === 0 ? 0 : depth * 1.5)}deg)`,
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
          )
        })}
      </button>
      <p className="mt-8 font-hand text-xl text-ink/55">↺ {hint}</p>
    </div>
  )
}
