import { revalidateTag } from 'next/cache'
import type { GlobalConfig } from 'payload'

import { ownerOrManager } from '@/access/roles'

export const slideshowTag = 'homepage-slideshow'

export const HomepageSlideshow: GlobalConfig = {
  slug: 'homepage-slideshow',
  label: 'Homepage slideshow',
  access: { read: ownerOrManager, update: ownerOrManager },
  admin: {
    group: 'Content',
    description:
      'Upload your own Hero images and drag to reorder. Leave empty to use the five built-in editorial photographs (Hannah, Ciara, Laura, Eva and Katherine). Visitors change photos manually.',
  },
  fields: [
    {
      name: 'heroSlides',
      label: 'Slides',
      type: 'array',
      maxRows: 5,
      fields: [
        {
          name: 'name',
          label: 'Slide name',
          type: 'text',
          required: true,
        },
        {
          name: 'desktopImage',
          label: 'Desktop photograph',
          type: 'upload',
          relationTo: 'media',
          required: true,
          filterOptions: { mimeType: { contains: 'image/' } },
          admin: {
            description: 'Upload a landscape 16:9 photograph with the subject on the right.',
          },
        },
        {
          name: 'mobileImage',
          label: 'Mobile photograph (optional)',
          type: 'upload',
          relationTo: 'media',
          filterOptions: { mimeType: { contains: 'image/' } },
          admin: {
            description: 'Upload a portrait photograph. If empty, the desktop image is used.',
          },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      ({ doc, req }) => {
        if (!req.context.disableRevalidate) revalidateTag(slideshowTag, { expire: 0 })
        return doc
      },
    ],
  },
}
