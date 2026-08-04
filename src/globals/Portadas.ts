import type { GlobalConfig } from 'payload'

import { revalidarGlobal } from '@/lib/revalidate'

/**
 * Las fotos de la página de inicio, elegibles desde el panel.
 *
 * Es un global y no una colección porque hay exactamente una Home.
 */
export const Portadas: GlobalConfig = {
  slug: 'portadas',
  label: 'Portadas de la página de inicio',
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  admin: {
    description:
      'Las fotos que se ven en la página de inicio. Elegí las mejores: son lo primero que ve alguien que entra.',
  },
  hooks: { afterChange: [revalidarGlobal('portadas')] },
  fields: [
    { name: 'catering', label: 'Foto de Catering', type: 'upload', relationTo: 'media' },
    { name: 'tortas', label: 'Foto de Tortas y Postres', type: 'upload', relationTo: 'media' },
    { name: 'eventos', label: 'Foto de Eventos', type: 'upload', relationTo: 'media' },
    {
      name: 'nosotrosRetrato',
      label: 'Foto de Herminia y Oscar',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'La foto de ustedes dos. Es el activo más fuerte de la marca: un catering se contrata por confianza, y sus caras hacen eso mejor que cualquier plato.',
      },
    },
    {
      name: 'nosotrosFondo',
      label: 'Foto de fondo de la sección Nosotros',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Paisaje o textura de fondo. Va detrás del retrato y del texto.' },
    },
  ],
}
