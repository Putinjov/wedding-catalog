import Image from 'next/image'
import Link from 'next/link'

import { HeroVideo } from '@/components/boutique/hero-video'
import { Button } from '@/components/ui/button'
import { siteConfig } from '@/config/site'

export function HeroSection() {
  return (
    <section className="bg-background">
      <div className="container grid gap-10 py-14 md:py-20 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-16">
        <div className="max-w-xl">
          <p className="text-xs uppercase tracking-[0.28em] text-brand-deep-lavender">
            {siteConfig.name.toUpperCase()}
          </p>
          <h1 className="mt-5 font-serif text-5xl leading-[0.95] tracking-normal text-foreground sm:text-6xl lg:text-7xl">
            Luxury, you can afford
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">
            Discover wedding dresses to buy or rent, with private fittings tailored to you.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="rounded-sm px-6" size="lg">
              <Link href="/buy">Shop dresses</Link>
            </Button>
            <Button asChild className="rounded-sm px-6" size="lg" variant="outline">
              <Link href="/rent">Rent a dress</Link>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto aspect-[9/16] w-full max-w-[25rem] overflow-hidden bg-secondary">
          <Image
            alt="Lace wedding gown with a sheer cape"
            className="object-cover"
            fill
            preload
            src="/brand/hero-v1/gown.webp"
          />
          <HeroVideo />
        </div>
      </div>
    </section>
  )
}
