import type { CollectionConfig } from 'payload'

import { revalidarColeccion } from '@/lib/revalidate'

/**
 * Reseñas reales de clientes. Reemplaza al acordeon de preguntas frecuentes
 * de la referencia: para un catering la prueba social pesa mas que un FAQ,
 * porque se contrata por confianza.
 *
 * Se cargan a mano y no por la API de Google Places, que exige facturacion
 * con tarjeta, devuelve como maximo cinco resenas elegidas por Google y
 * prohibe cachearlas mas de 30 dias.
 */
export const Resenas: CollectionConfig = {
  slug: 'resenas',
  labels: { singular: 'Reseña', plural: 'Reseñas' },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: 'autor',
    defaultColumns: ['autor', 'estrellas', 'fecha', 'destacada'],
    description:
      'Copiá el texto tal cual aparece en Google. No lo edites, no lo resumas y no inventes reseñas. Si no hay suficientes, se muestran menos.',
  },
  defaultSort: 'orden',
  hooks: { afterChange: [revalidarColeccion('resenas')] },
  fields: [
    {
      name: 'texto',
      label: 'Texto de la reseña',
      type: 'textarea',
      required: true,
      admin: { description: 'Literal, tal como lo escribió la persona.' },
    },
    { name: 'autor', label: 'Quién la escribió', type: 'text', required: true },
    { name: 'fecha', label: 'Fecha de la reseña', type: 'date' },
    {
      name: 'estrellas',
      label: 'Estrellas',
      type: 'number',
      min: 1,
      max: 5,
      defaultValue: 5,
      required: true,
    },
    {
      name: 'fuente',
      label: 'Dónde se publicó',
      type: 'select',
      required: true,
      defaultValue: 'google',
      options: [
        { label: 'Google', value: 'google' },
        { label: 'Facebook', value: 'facebook' },
        { label: 'Instagram', value: 'instagram' },
        { label: 'Directa al negocio', value: 'directa' },
      ],
    },
    {
      name: 'destacada',
      label: 'Mostrar en la portada',
      type: 'checkbox',
      defaultValue: false,
      index: true,
    },
    { name: 'orden', label: 'Orden', type: 'number', defaultValue: 0 },
  ],
}
