import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { slideshowTag } from '@/HomepageSlideshow/config'
import { DRESSES_CACHE_TAG } from '@/lib/dress-cache'
import type { Media } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'

export type HeroSlide = {
  name: string
  alt: string
  src: string
  mobileSrc: string
}

const defaultSlides: HeroSlide[] = ['Hannah', 'Ciara', 'Laura', 'Eva', 'Katherine'].map((name) => ({
  name,
  alt: name + ' wedding gown',
  src: '/hero/' + name.toLowerCase() + '-desktop.webp',
  mobileSrc: '/hero/' + name.toLowerCase() + '-mobile.webp',
}))

function mediaID(value: string | Media | null | undefined): string | undefined {
  return typeof value === 'string' ? value : value?.id
}

function imageURL(media: Media | undefined, mobile = false): string {
  if (!media || !media.mimeType?.startsWith('image/')) return ''
  const url = mobile
    ? media.sizes?.large?.url || media.sizes?.medium?.url || media.url
    : media.url || media.sizes?.xlarge?.url || media.sizes?.large?.url
  return getMediaUrl(url, media.updatedAt)
}

async function queryHeroSlides(): Promise<HeroSlide[]> {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({
    slug: 'homepage-slideshow',
    depth: 0,
    overrideAccess: true,
  })
  // Resolve only publicly readable Media; never depend on dress catalogue entries.
  const rows = settings.heroSlides?.slice(0, 5) ?? []
  const ids = [
    ...new Set(rows.flatMap((row) => [mediaID(row.desktopImage), mediaID(row.mobileImage)])),
  ].filter((id): id is string => Boolean(id))
  if (!ids.length) return defaultSlides

  const { docs } = await payload.find({
    collection: 'media',
    depth: 0,
    overrideAccess: false,
    pagination: false,
    limit: ids.length,
    where: { id: { in: ids } },
  })
  const byID = new Map(docs.map((media) => [media.id, media]))
  const slides: HeroSlide[] = []
  for (const row of rows) {
    const desktop = byID.get(mediaID(row.desktopImage) ?? '')
    const mobile = byID.get(mediaID(row.mobileImage) ?? '')
    const src = imageURL(desktop)
    if (!src || slides.some((slide) => slide.src === src)) continue
    slides.push({
      name: row.name,
      alt: desktop?.alt || row.name,
      src,
      mobileSrc: imageURL(mobile, true) || imageURL(desktop, true) || src,
    })
  }
  return slides.length ? slides : defaultSlides
}

export const getHeroSlides = unstable_cache(queryHeroSlides, ['homepage-slides-v3'], {
  tags: [slideshowTag, DRESSES_CACHE_TAG],
  revalidate: 300,
})
