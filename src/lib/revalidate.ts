import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, GlobalAfterChangeHook } from 'payload'

/** Invalida la etiqueta sin dejar que un fallo de cache tumbe el guardado. */
function invalidar(slug: string): void {
  try {
    // Next 16 exige un perfil de cacheLife como segundo argumento; en
    // Next 15 revalidateTag recibia solo la etiqueta. "max" es el perfil
    // para purga bajo demanda.
    revalidateTag(slug, 'max')
  } catch (e) {
    console.error(`No se pudo revalidar "${slug}":`, (e as Error).message)
  }
}

/**
 * Igual que revalidarColeccion pero con la firma de hook que exigen los
 * globales. Payload tipa los dos hooks por separado: el de coleccion
 * recibe `collection` y `operation`, el de global recibe `global`, asi que
 * uno no se puede pasar donde va el otro.
 */
export function revalidarGlobal(slug: string): GlobalAfterChangeHook {
  return ({ doc }) => {
    invalidar(slug)
    return doc
  }
}

/**
 * Invalida la cache de una coleccion cuando alguien la edita desde el panel.
 * El sitio publico sigue siendo estatico entre ediciones: se regenera solo
 * lo que cambio, cuando cambio.
 *
 * Hoy ninguna ruta del sitio lee con `next: { tags: [slug] } }`: las seis
 * rutas publicas se generan estaticas sin revalidacion, asi que esta
 * invalidacion no tiene todavia ningun `fetch` etiquetado al que enganchar
 * — revalidateTag corre, pero no hay cache de datos suscrita a la etiqueta.
 * Ver docs/TRASPASO.md §11: mientras eso no se conecte, publicar contenido
 * desde el panel no cambia el sitio publicado hasta el proximo build.
 *
 * Si revalidar falla, el guardado igual se completa: una cache
 * desactualizada es un problema mucho menor que un editor que pierde su
 * cambio y no entiende por que.
 */
export function revalidarColeccion(slug: string): CollectionAfterChangeHook {
  return ({ doc }) => {
    invalidar(slug)
    return doc
  }
}
