'use client'

import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState, type CSSProperties } from 'react'

import { Button } from '@/components/ui/button'
import type { HeroSlide } from '@/lib/getHeroSlides'

export function HeroSlideshow({ slides }: { slides: HeroSlide[] }) {
  const [failed, setFailed] = useState<string[]>([])
  const photos = slides.filter((slide) => !failed.includes(slide.src))
  const count = photos.length
  const [index, setIndex] = useState(0)
  const current = index % (count || 1)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(true)
  const [loaded, setLoaded] = useState<string[]>([])
  const [lastShown, setLastShown] = useState('')
  const target = photos[current]
  const ready = target && loaded.includes(target.src)
  const active = ready ? target : (photos.find((slide) => slide.src === lastShown) ?? target)
  const rotating = count > 1 && !paused && !reduced

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(motion.matches)
    update()
    motion.addEventListener('change', update)
    return () => motion.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!ready || !rotating) return
    const timer = window.setTimeout(() => {
      setLastShown(target.src)
      setIndex((current + 1) % count)
    }, 7000)
    return () => window.clearTimeout(timer)
  }, [rotating, ready, current, count, target])

  function move(direction: number) {
    setPaused(true)
    if (ready) setLastShown(target.src)
    setIndex((current + direction + count) % count)
  }

  return (
    <>
      {photos.map((slide, i) => {
        if (i !== current && !loaded.includes(slide.src) && !(ready && i === (current + 1) % count))
          return null
        return (
          <picture
            key={slide.src}
            className={`absolute inset-0 -z-20 transition-opacity duration-1000 motion-reduce:transition-none ${slide === active ? 'opacity-100' : 'opacity-0'}`}
          >
            <source media="(max-width: 639px)" srcSet={slide.mobileSrc} />
            <Image
              alt={slide === active ? slide.alt : ''}
              aria-hidden={slide !== active}
              fill
              unoptimized
              className="object-cover object-center sm:object-[center_var(--crop)]"
              style={{ '--crop': slide.position + '%' } as CSSProperties}
              src={slide.src}
              loading="eager"
              fetchPriority={i === current ? 'high' : 'low'}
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
        )
      })}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-b from-black/70 via-black/10 to-black/75"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-black/50 to-transparent sm:bg-linear-to-r sm:from-black/70 sm:to-70%"
      />
      {active && (
        <div className="absolute inset-x-0 bottom-5 container flex items-center justify-between gap-2">
          <span
            aria-live={rotating ? 'off' : 'polite'}
            className="truncate font-serif text-2xl italic"
          >
            {active.name}
          </span>
          {count > 1 && (
            <>
              <span className="absolute left-1/2 hidden -translate-x-1/2 text-sm tracking-widest sm:block">
                {current + 1} / {count}
              </span>
              <div className="flex gap-2">
                {!reduced && (
                  <Button
                    size="icon"
                    variant="outline"
                    className="size-11 rounded-full bg-black/30"
                    aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                    onClick={() => setPaused(!paused)}
                  >
                    {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
                  </Button>
                )}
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
            </>
          )}
        </div>
      )}
    </>
  )
}
