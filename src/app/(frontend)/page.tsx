import type { Metadata } from 'next'

import { FeaturedDresses } from '@/components/boutique/featured-dresses'
import { FittingCallout } from '@/components/boutique/fitting-callout'
import { HeroSection } from '@/components/boutique/hero-section'
import { JourneySplit } from '@/components/boutique/journey-split'
import { NewsletterSection } from '@/components/boutique/newsletter-section'
import { ServiceHighlights } from '@/components/boutique/service-highlights'
import { LocalBusinessJsonLd } from '@/components/seo/local-business-json-ld'
import { siteConfig } from '@/config/site'
import { getBookingSettings } from '@/lib/booking/settings'
import { getFeaturedDresses } from '@/lib/getFeaturedDresses'
import { getHeroSlides } from '@/lib/getHeroSlides'

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
  description: siteConfig.tagline,
  title: {
    absolute: siteConfig.name,
  },
}

export default async function HomePage() {
  const [featuredDresses, settings, slides] = await Promise.all([
    getFeaturedDresses(),
    getBookingSettings(),
    getHeroSlides(),
  ])

  return (
    <>
      <LocalBusinessJsonLd settings={settings} />
      <main>
        <HeroSection slides={slides} />
        <JourneySplit />
        <ServiceHighlights />
        <FeaturedDresses dresses={featuredDresses} />
        <FittingCallout settings={settings} />
        <NewsletterSection />
      </main>
    </>
  )
}
