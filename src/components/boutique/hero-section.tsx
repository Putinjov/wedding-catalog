import Link from 'next/link'

import { HeroSlideshow } from '@/components/boutique/hero-slideshow'
import { Button } from '@/components/ui/button'
import { publicBusinessAddress } from '@/config/business'
import type { HeroSlide } from '@/lib/getHeroSlides'

export function HeroSection({ slides }: { slides: HeroSlide[] }) {
  return (
    <section
      aria-label="Bridal collection"
      className="relative isolate flex min-h-[max(34rem,calc(100svh-2.3rem))] items-end overflow-hidden bg-brand-charcoal text-white sm:items-center"
    >
      <HeroSlideshow key={slides.map(({ src }) => src).join('|')} slides={slides} />
      <div className="container pt-28 pb-32 sm:py-28">
        <p className="text-xs uppercase tracking-[0.2em]">
          {publicBusinessAddress.addressLocality} · {publicBusinessAddress.addressRegion}
        </p>
        <h1 className="mt-5 mb-9 font-serif text-[clamp(2.6rem,6.6vw,7.5rem)] leading-[0.98]">
          Luxury, <em className="block">you can afford</em>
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
