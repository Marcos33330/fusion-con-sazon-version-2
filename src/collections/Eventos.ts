import type { CollectionConfig } from 'payload'

import { revalidarColeccion } from '@/lib/revalidate'

export const Eventos: CollectionConfig = {
  slug: 'eventos',
  labels: { singular: 'Evento', plural: 'Eventos' },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'fecha'],
    description: 'Eventos que ya atendieron, para mostrar el trabajo hecho.',
  },
  defaultSort: '-fecha',
  hooks: { afterChange: [revalidarColeccion('eventos')] },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Dirección web',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Se usa en la URL. Sin espacios ni acentos.' },
    },
    {
      name: 'portada',
      label: 'Foto de portada',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    { name: 'galeria', label: 'Galería', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    { name: 'fecha', label: 'Fecha', type: 'date' },
  ],
}
