'use client'

import { useEffect } from 'react'

/**
 * Replica en <html> el data-theme de la seccion que domina el viewport.
 *
 * Un unico IntersectionObserver para todas las secciones: no se escucha el
 * evento de scroll ni se leen posiciones, asi que no hay recalculo de layout
 * en cada frame.
 *
 * El rootMargin de -50% arriba y abajo reduce la zona de deteccion a una
 * linea en el centro de la pantalla: manda la seccion que cruza esa linea,
 * que es la que el ojo percibe como "la actual".
 */
export function ThemeObserver() {
  useEffect(() => {
    const secciones = document.querySelectorAll<HTMLElement>('section[data-theme]')
    if (secciones.length === 0) return

    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue
          const tema = (e.target as HTMLElement).dataset.theme
          if (tema) document.documentElement.dataset.theme = tema
        }
      },
      { rootMargin: '-50% 0px -50% 0px', threshold: 0 },
    )

    secciones.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return null
}
