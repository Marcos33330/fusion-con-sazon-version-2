import type { CollectionConfig } from 'payload'

import { revalidarColeccion } from '@/lib/revalidate'

export const Platos: CollectionConfig = {
  slug: 'platos',
  labels: { singular: 'Plato', plural: 'Platos' },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'categoria', 'destacado'],
    description: 'Los platos de catering. Marcá "Mostrar en la portada" para destacarlos.',
  },
  hooks: { afterChange: [revalidarColeccion('platos')] },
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
        description: 'Se usa en la URL. Sin espacios ni acentos. Ej: arepa-reina-pepiada',
      },
    },
    {
      name: 'categoria',
      label: 'Cocina',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Venezolana', value: 'venezolana' },
        { label: 'Uruguaya', value: 'uruguaya' },
        { label: 'Internacional', value: 'internacional' },
      ],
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
