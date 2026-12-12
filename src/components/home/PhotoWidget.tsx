'use client'

import React, {useEffect, useState} from "react";
import Image from "next/image";
import clsx from "clsx";
import {LiquidGlass} from "@/components/glass/LiquidGlass";
import image1 from '@/images/photos/image-1.jpg'
import image2 from '@/images/photos/image-2.jpg'
import image3 from '@/images/photos/image-3.jpg'
import image4 from '@/images/photos/image-4.jpg'
import image5 from '@/images/photos/image-5.jpg'

const photos = [image5, image2, image4, image3, image1]

export function PhotoWidget({ label, className }: { label: string, className?: string }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setTimeout(() => setIndex((i) => (i + 1) % photos.length), 5000)
    return () => clearTimeout(id)
  }, [index])

  return (
    <LiquidGlass variant="regular" refract={false} radius={34} className={clsx('p-2', className)}>
      <div className="relative h-full min-h-[24rem] overflow-hidden rounded-[27px] bg-ink/20">
        {photos.map((photo, i) => (
          <Image
            key={photo.src}
            src={photo}
            alt=""
            fill
            placeholder="blur"
            sizes="(min-width: 768px) 36rem, 100vw"
            className={clsx(
              'object-cover transition-[opacity,scale] ease-out-expo',
              i === index
                ? 'z-10 scale-100 opacity-100 duration-[700ms,1800ms]'
                : 'z-0 scale-[1.08] opacity-0 delay-[700ms] duration-0',
            )}
          />
        ))}
        {/* A thick glass rim laid over the photo, bending its edges */}
        <LiquidGlass
          aria-hidden="true"
          variant="clear"
          radius={27}
          bezel={30}
          strength={56}
          className="pointer-events-none absolute inset-0"
        />
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3">
          <LiquidGlass variant="regular" radius={999} className="px-3.5 py-2 text-[13px] font-semibold">
            {label} <span className="tabular-nums opacity-60">{index + 1}/{photos.length}</span>
          </LiquidGlass>
          <LiquidGlass variant="regular" radius={999} className="flex items-center gap-1.5 px-3 py-3">
            {photos.map((photo, i) => (
              <button
                key={photo.src}
                type="button"
                aria-label={`${label} ${i + 1}`}
                onClick={() => setIndex(i)}
                className={clsx(
                  'h-1.5 rounded-full transition-all duration-500 ease-spring',
                  i === index ? 'w-5 bg-ink dark:bg-white' : 'w-1.5 bg-ink/30 hover:bg-ink/60 dark:bg-white/35 dark:hover:bg-white/70',
                )}
              />
            ))}
          </LiquidGlass>
        </div>
      </div>
    </LiquidGlass>
  )
}
