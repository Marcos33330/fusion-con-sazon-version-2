import type { CollectionConfig } from 'payload'

import { revalidarColeccion } from '@/lib/revalidate'

/**
 * Sostiene los textos largos de Nosotros y Contacto, que la fase 3 consume
 * buscando por slug.
 */
export const Paginas: CollectionConfig = {
  slug: 'paginas',
  labels: { singular: 'Página', plural: 'Páginas' },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  admin: { useAsTitle: 'titulo', defaultColumns: ['titulo', 'slug'] },
  hooks: { afterChange: [revalidarColeccion('paginas')] },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Dirección web',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Debe coincidir con la ruta. Ej: nosotros, contacto' },
    },
    { name: 'contenido', label: 'Contenido', type: 'richText' },
    {
      name: 'seo',
      label: 'Buscadores',
      type: 'group',
      fields: [
        { name: 'titulo', label: 'Título en Google', type: 'text' },
        { name: 'descripcion', label: 'Descripción en Google', type: 'textarea' },
      ],
    },
  ],
}
