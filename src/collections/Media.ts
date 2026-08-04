import type { CollectionConfig } from 'payload'

import { revalidarColeccion } from '@/lib/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Imagen', plural: 'Imágenes' },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  upload: {
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'thumb', width: 400, position: 'centre' },
      { name: 'card', width: 768, position: 'centre' },
      { name: 'hero', width: 1920, position: 'centre' },
    ],
  },
  hooks: { afterChange: [revalidarColeccion('media')] },
  fields: [
    {
      name: 'alt',
      label: 'Texto alternativo',
      type: 'text',
      required: true,
      admin: {
        description:
          'Describe la foto para quien no puede verla. Ej: "Torta de tres leches decorada con frutillas". Obligatorio.',
      },
    },
  ],
}
