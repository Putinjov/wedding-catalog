import Link from 'next/link'

import { HeroSlideshow } from '@/components/boutique/hero-slideshow'
import { Button } from '@/components/ui/button'
import { publicBusinessAddress } from '@/config/business'
import type { HeroSlide } from '@/lib/getHeroSlides'

export function HeroSection({ slides }: { slides: HeroSlide[] }) {
  return (
    <section
      aria-label="Bridal collection"
      className="relative isolate overflow-hidden bg-brand-charcoal text-white md:flex md:aspect-video md:max-h-[calc(100svh-2.3rem)] md:min-h-[25rem] md:items-center"
    >
      <HeroSlideshow key={slides.map(({ src }) => src).join('|')} slides={slides} />
      <div className="container relative py-12 md:py-20 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-[1200ms]">
        <p className="text-xs uppercase tracking-[0.2em]">
          {publicBusinessAddress.addressLocality} · {publicBusinessAddress.addressRegion}
        </p>
        <h1 className="mt-5 mb-9 font-serif text-[clamp(2.6rem,5.6vw,7.5rem)] leading-[0.98]">
          Luxury <em className="block">you can afford</em>
        </h1>
        <div className="flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="rounded-none bg-background text-foreground hover:bg-secondary"
          >
            <Link href="/buy">Shop dresses</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="rounded-none border-white bg-black/30 text-white hover:bg-background hover:text-foreground"
          >
            <Link href="/rent">Rent a dress</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
