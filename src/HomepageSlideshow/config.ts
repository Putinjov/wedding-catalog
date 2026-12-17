import { revalidateTag } from 'next/cache'
import type { GlobalConfig } from 'payload'

import { ownerOrManager } from '@/access/roles'
import { buildPublicDressWhere } from '@/lib/public-dress-filters'

export const slideshowTag = 'homepage-slideshow'

export const HomepageSlideshow: GlobalConfig = {
  slug: 'homepage-slideshow',
  label: 'Homepage slideshow',
  access: { read: ownerOrManager, update: ownerOrManager },
  admin: {
    group: 'Content',
    description: 'Drag to reorder. Leave empty to show up to three public dresses in catalogue order.',
  },
  fields: [
    {
      name: 'slides',
      type: 'array',
      maxRows: 5,
      fields: [
        {
          name: 'dress',
          type: 'relationship',
          relationTo: 'dresses',
          required: true,
          filterOptions: buildPublicDressWhere(),
        },
        {
          name: 'position',
          label: 'Desktop vertical crop (%)',
          type: 'number',
          min: 0,
          max: 100,
          defaultValue: 50,
          admin: { description: '0 shows the top of the photo, 100 shows the bottom.' },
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
