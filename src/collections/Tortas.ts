import type { CollectionConfig } from 'payload'

import { revalidarColeccion } from '@/lib/revalidate'

/**
 * Las tortas y postres NO se clasifican por cocina: a diferencia de los
 * platos, no tiene sentido separarlas en venezolana, uruguaya e
 * internacional. Por eso esta coleccion no lleva el campo categoria.
 */
export const Tortas: CollectionConfig = {
  slug: 'tortas',
  labels: { singular: 'Torta o postre', plural: 'Tortas y postres' },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'destacado'],
    description: 'Tortas y postres. Marcá "Mostrar en la portada" para destacarlos.',
  },
  hooks: { afterChange: [revalidarColeccion('tortas')] },
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Dirección web',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: 'Se usa en la URL. Sin espacios ni acentos. Ej: torta-tres-leches',
      },
    },
    { name: 'foto', label: 'Foto principal', type: 'upload', relationTo: 'media', required: true },
    { name: 'galeria', label: 'Galería', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    {
      name: 'destacado',
      label: 'Mostrar en la portada',
      type: 'checkbox',
      defaultValue: false,
      index: true,
    },
  ],
}
