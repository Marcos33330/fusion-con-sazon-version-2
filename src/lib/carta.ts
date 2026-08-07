import { foto, type FotoTarjeta } from '@/lib/media'
import type { Plato, Torta, Evento } from '@/payload-types'

export type Cocina = 'venezolana' | 'uruguaya' | 'internacional'

export const COCINAS: readonly Cocina[] = ['venezolana', 'uruguaya', 'internacional'] as const

export const ETIQUETA_COCINA: Record<Cocina, string> = {
  venezolana: 'Venezolana',
  uruguaya: 'Uruguaya',
  internacional: 'Internacional',
}

/**
 * Forma unica que consumen las tarjetas.
 *
 * Platos, tortas y eventos tienen campos distintos —nombre contra titulo,
 * foto contra portada, con categoria y sin ella— y una sola tarjeta los
 * muestra a los tres. La traduccion vive aca y no repartida por las rutas.
 */
export interface ItemCarta {
  slug: string
  titulo: string
  /** Ausente cuando la coleccion no tiene ruta de ficha propia. */
  href?: string
  foto?: FotoTarjeta
  cocina?: Cocina
  descripcion?: string
  /** ISO 8601, tal como lo guarda Payload. */
  fecha?: string
}

export function desdePlato(p: Plato): ItemCarta {
  return {
    slug: p.slug,
    titulo: p.nombre,
    href: `/catering/${p.slug}`,
    foto: foto(p.foto),
    cocina: p.categoria,
    descripcion: p.descripcion ?? undefined,
  }
}

export function desdeTorta(t: Torta): ItemCarta {
  return {
    slug: t.slug,
    titulo: t.nombre,
    href: `/tortas-y-postres/${t.slug}`,
    foto: foto(t.foto),
    descripcion: t.descripcion ?? undefined,
  }
}

export function desdeEvento(e: Evento): ItemCarta {
  return {
    slug: e.slug,
    titulo: e.titulo,
    foto: foto(e.portada),
    descripcion: e.descripcion ?? undefined,
    fecha: e.fecha ?? undefined,
  }
}

/**
 * Fecha legible en espanol rioplatense.
 *
 * Se fija timeZone UTC a proposito: Payload guarda la fecha en UTC y sin
 * fijarla el servidor y el navegador podrian resolver meses distintos,
 * que es un desajuste de hidratacion silencioso.
 */
export function fechaLegible(iso: string): string {
  return new Intl.DateTimeFormat('es-UY', {
    year: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(iso))
}
