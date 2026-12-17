import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { slideshowTag } from '@/HomepageSlideshow/config'
import { getCatalogueDressSort } from '@/lib/catalogue'
import { DRESSES_CACHE_TAG } from '@/lib/dress-cache'
import { attachDressMedia } from '@/lib/dress-media'
import { buildPublicDressWhere } from '@/lib/public-dress-filters'
import { getMediaUrl } from '@/utilities/getMediaUrl'

export type HeroSlide = {
  name: string
  alt: string
  src: string
  mobileSrc: string
  position: number
}

async function queryHeroSlides(): Promise<HeroSlide[]> {
  const payload = await getPayload({ config })
  // Only the server reads the private ordering. Resolve every ID again as a public visitor.
  const settings = await payload.findGlobal({
    slug: 'homepage-slideshow',
    depth: 0,
    overrideAccess: true,
  })
  const positions = new Map<string, number>()
  for (const row of settings.slides ?? []) {
    const id = typeof row.dress === 'string' ? row.dress : row.dress?.id
    if (id && !positions.has(id)) positions.set(id, row.position ?? 50)
  }
  const ids = [...positions.keys()]
  const { docs } = await payload.find({
    collection: 'dresses',
    depth: 0,
    draft: false,
    overrideAccess: false,
    limit: ids.length || 5,
    select: { name: true, mainImage: true },
    sort: getCatalogueDressSort('buy', 'curated'),
    where: buildPublicDressWhere({}, ids.length ? [{ id: { in: ids } }] : []),
  })
  const dresses = await attachDressMedia(docs, payload)
  const ordered = ids.length ? ids.map((id) => dresses.find((doc) => doc.id === id)) : dresses
  const slides: HeroSlide[] = []
  for (const dress of ordered) {
    if (!dress) continue
    const image = dress.media.main
    if (!image?.full.url) continue
    const src = getMediaUrl(image.full.url, image.full.updatedAt)
    if (slides.some((slide) => slide.src === src)) continue
    slides.push({
      name: dress.name,
      alt: image.alt,
      src,
      mobileSrc: getMediaUrl(image.card.url || image.full.url, image.full.updatedAt),
      position: positions.get(dress.id) ?? 50,
    })
  }
  return slides.slice(0, ids.length || 3)
}

export const getHeroSlides = unstable_cache(queryHeroSlides, ['homepage-slides-v2'], {
  tags: [slideshowTag, DRESSES_CACHE_TAG],
  revalidate: 300,
})
