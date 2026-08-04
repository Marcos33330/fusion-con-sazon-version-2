export interface FotoTarjeta {
  url: string
  alt: string
  width: number
  height: number
}

/**
 * Normaliza un campo de subida de Payload al formato que consumen las
 * secciones.
 *
 * Devuelve undefined si el campo está vacío o si viene sin poblar: con
 * `depth: 0` Payload entrega sólo el id, y dejarlo pasar haría que
 * next/image reciba un id donde espera una url.
 */
export function foto(campo: unknown): FotoTarjeta | undefined {
  if (!campo || typeof campo !== 'object') return undefined
  const d = campo as Record<string, unknown>
  if (typeof d.url !== 'string') return undefined

  return {
    url: d.url,
    alt: typeof d.alt === 'string' ? d.alt : '',
    // Proporciones por defecto para no romper el CLS si el documento
    // llegara sin dimensiones.
    width: typeof d.width === 'number' ? d.width : 1200,
    height: typeof d.height === 'number' ? d.height : 900,
  }
}
