import { unstable_cache } from 'next/cache'

/**
 * Envuelve una consulta a Payload para que el sitio estatico se regenere
 * cuando alguien edita desde el panel.
 *
 * EL PROBLEMA QUE RESUELVE
 *
 * Las rutas publicas consultan Payload por su API local —`payload.find()`—,
 * no por `fetch`. Next cachea `fetch` y sabe etiquetarlo; una llamada a la
 * API local le es invisible. Resultado: las seis rutas se construian como
 * estaticas sin ninguna etiqueta, y los `revalidateTag(slug, 'max')` que los
 * hooks de las colecciones disparan al guardar no encontraban nada que
 * invalidar. Herminia y Oscar podian cargar un plato, guardar, recargar el
 * sitio y no ver ningun cambio nunca.
 *
 * `unstable_cache` es el puente: memoiza el resultado y lo asocia a una
 * etiqueta, que es exactamente la que `revalidarColeccion` ya invalida. Con
 * eso, guardar en el panel actualiza el sitio en la siguiente visita.
 *
 * POR QUE `unstable_cache` Y NO `use cache`
 *
 * Next 16 exporta `cacheTag`, que es el reemplazo moderno, pero exige la
 * directiva `use cache` y con ella el flag experimental `cacheComponents`.
 * Activarlo cambia el modelo de renderizado de la aplicacion entera, y este
 * proyecto esta a punto de desplegarse para un cliente real. `unstable_cache`
 * es estable en la practica pese al nombre, y el cambio queda acotado a este
 * archivo el dia que convenga migrar.
 */

/**
 * @param consulta  La funcion que va a Payload. Debe ser pura respecto de
 *                  sus argumentos: su resultado se guarda en cache.
 * @param clave     Identifica la entrada en la cache. Dos consultas
 *                  distintas sobre la misma coleccion necesitan claves
 *                  distintas, o la segunda devuelve el resultado de la
 *                  primera.
 * @param etiquetas Los slugs de las colecciones que, al editarse, deben
 *                  invalidar esta consulta. Tienen que coincidir con los
 *                  que usa `revalidarColeccion`.
 */
export function consultaCacheada<T>(
  consulta: () => Promise<T>,
  clave: string[],
  etiquetas: string[],
): () => Promise<T> {
  return unstable_cache(consulta, clave, { tags: etiquetas })
}
