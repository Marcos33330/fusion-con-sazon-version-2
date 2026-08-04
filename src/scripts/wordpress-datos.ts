/**
 * Transformaciones puras de los datos del WordPress.
 *
 * Vive aparte del script de migracion a proposito: sin dependencias de
 * Payload ni de la red, se puede probar sin levantar nada.
 */

export interface WpMedia {
  source_url: string
  alt_text?: string
  title?: { rendered?: string }
  mime_type?: string
}

export function slugificar(texto: string): string {
  // Quita los diacriticos combinables que deja normalize('NFD').
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function limpiarHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&#8217;|&#039;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * El campo alt es obligatorio y solo 2 de 283 imagenes del WordPress lo
 * traen. El titulo suele ser el nombre del archivo, y "CATERING-17" como
 * texto alternativo es ruido para un lector de pantalla: es peor que
 * admitir que falta la descripcion. Por eso se marca explicitamente lo que
 * hay que revisar en vez de disimularlo.
 */
export function textoAlternativo(m: WpMedia): { alt: string; revisar: boolean } {
  const real = (m.alt_text ?? '').trim()
  if (real) return { alt: real, revisar: false }

  const titulo = limpiarHtml(m.title?.rendered ?? '')
  const pareceNombreDeArchivo = /^[\w-]+[-_]\d+$|^(img|dsc|foto|image)[-_\d]*$/i.test(titulo)

  if (titulo && !pareceNombreDeArchivo) return { alt: titulo, revisar: true }
  return { alt: 'PENDIENTE DE DESCRIPCION', revisar: true }
}

export function nombreDeArchivo(url: string): string {
  return decodeURIComponent(url.split('/').pop() ?? '')
}
