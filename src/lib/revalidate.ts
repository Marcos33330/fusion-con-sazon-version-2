import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook } from 'payload'

/**
 * Invalida la cache de una coleccion cuando alguien la edita desde el panel.
 * El sitio publico sigue siendo estatico entre ediciones: se regenera solo
 * lo que cambio, cuando cambio.
 *
 * Las rutas de la fase 2 leeran con next: { tags: [slug] } para engancharse
 * a esta invalidacion.
 *
 * Si revalidar falla, el guardado igual se completa: una cache
 * desactualizada es un problema mucho menor que un editor que pierde su
 * cambio y no entiende por que.
 */
export function revalidarColeccion(slug: string): CollectionAfterChangeHook {
  return ({ doc }) => {
    try {
      // Next 16 exige un perfil de cacheLife como segundo argumento; en
      // Next 15 revalidateTag recibia solo la etiqueta. "max" es el perfil
      // para purga bajo demanda.
      revalidateTag(slug, 'max')
    } catch (e) {
      console.error(`No se pudo revalidar la coleccion "${slug}":`, (e as Error).message)
    }
    return doc
  }
}
