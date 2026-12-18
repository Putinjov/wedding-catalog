'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import { useState, type CSSProperties } from 'react'

import { Button } from '@/components/ui/button'
import type { HeroSlide } from '@/lib/getHeroSlides'

export function HeroSlideshow({ slides }: { slides: HeroSlide[] }) {
  const [failed, setFailed] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const [loaded, setLoaded] = useState<string[]>([])
  const [lastShown, setLastShown] = useState('')
  const photos = slides.filter((slide) => !failed.includes(slide.src))
  const count = photos.length
  const current = index % (count || 1)
  const target = photos[current]
  const ready = target && loaded.includes(target.src)
  const active = ready ? target : (photos.find((slide) => slide.src === lastShown) ?? target)

  function move(direction: number) {
    if (count < 2) return
    if (active) setLastShown(active.src)
    setIndex((current + direction + count) % count)
  }

  return (
    <>
      {active && (
        <div className="relative aspect-[2/3] w-full overflow-hidden md:absolute md:inset-0 md:-z-10 md:aspect-auto">
          {photos.map((slide, i) => {
            if (i !== current && slide !== active && !loaded.includes(slide.src)) return null
            return (
              <div
                key={slide.src}
                className={`hero-slide-backdrop absolute inset-0 transition-opacity duration-[1200ms] ease-out motion-reduce:transition-none ${slide === active ? 'opacity-100' : 'opacity-0'} ${i === 0 && !lastShown ? 'motion-safe:animate-in motion-safe:fade-in motion-safe:duration-[1200ms]' : ''}`}
                style={
                  {
                    '--hero-backdrop-image': `url(${JSON.stringify(slide.src)})`,
                    '--hero-mobile-backdrop-image': `url(${JSON.stringify(slide.mobileSrc)})`,
                  } as CSSProperties
                }
              >
                <picture className="hero-slide-picture absolute inset-0">
                  <source media="(max-width: 767px)" srcSet={slide.mobileSrc} />
                  <Image
                    alt={slide === active ? slide.alt : ''}
                    aria-hidden={slide !== active}
                    fill
                    unoptimized
                    className="hero-slide-photo object-contain object-center md:object-right"
                    data-zoom={slide === active && loaded.includes(slide.src)}
                    src={slide.src}
                    loading="eager"
                    fetchPriority={i === 0 ? 'high' : 'auto'}
                    onLoad={() =>
                      setLoaded((previous) =>
                        previous.includes(slide.src) ? previous : [...previous, slide.src],
                      )
                    }
                    onError={() => {
                      if (i < current) setIndex(current - 1)
                      setFailed((previous) => [...previous, slide.src])
                    }}
                  />
                </picture>
              </div>
            )
          })}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/45 to-transparent"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-black/60 via-black/10 to-transparent md:block"
          />
        </div>
      )}
      {active && (
        <div className="container flex items-center justify-between gap-4 py-4 md:absolute md:bottom-5 md:left-1/2 md:z-10 md:-translate-x-1/2 md:justify-start md:py-0">
          <span aria-live="polite" className="min-w-0 truncate font-serif text-2xl italic">
            {active.name}
          </span>
          {count > 1 && (
            <div className="flex shrink-0 gap-2">
              <Button
                size="icon"
                variant="outline"
                className="size-11 rounded-full bg-black/30"
                aria-label="Previous dress"
                onClick={() => move(-1)}
              >
                <ArrowLeft aria-hidden />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="size-11 rounded-full bg-black/30"
                aria-label="Next dress"
                onClick={() => move(1)}
              >
                <ArrowRight aria-hidden />
              </Button>
            </div>
          )}
        </div>
      )}
    </>
  )
}
