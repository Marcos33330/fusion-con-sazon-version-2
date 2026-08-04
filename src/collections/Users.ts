import type { CollectionConfig } from 'payload'

const soloAutenticados = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)

/**
 * Administradores del sitio. Un solo rol.
 *
 * Las reglas de acceso se declaran explicitamente en lugar de confiar en
 * los valores por defecto: si una version futura de Payload cambia esos
 * defaults, el panel no se abre solo.
 *
 * El alta del PRIMER administrador la permite Payload aunque create este
 * restringido, porque sin eso nadie podria entrar nunca. Eso implica que
 * la pantalla de alta queda abierta hasta que alguien la use: hay que
 * crear esa cuenta apenas se despliegue, antes de que el sitio sea
 * publico.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  labels: { singular: 'Administrador', plural: 'Administradores' },
  admin: { useAsTitle: 'email' },
  access: {
    create: soloAutenticados,
    read: soloAutenticados,
    update: soloAutenticados,
    delete: soloAutenticados,
  },
  fields: [{ name: 'nombre', label: 'Nombre', type: 'text' }],
  versions: false,
}
