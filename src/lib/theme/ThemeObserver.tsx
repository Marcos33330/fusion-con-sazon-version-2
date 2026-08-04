'use client'

import { useEffect } from 'react'

/**
 * Replica en <html> el data-theme de la sección que domina el viewport.
 *
 * Un único IntersectionObserver para todas las secciones: no se escucha el
 * evento de scroll ni se leen posiciones, así que no hay recálculo de layout
 * en cada frame.
 *
 * El rootMargin de -50% arriba y abajo reduce la zona de detección a una
 * línea en el centro de la pantalla: manda la sección que cruza esa línea,
 * que es la que el ojo percibe como "la actual".
 *
 * Cuando VARIAS secciones cruzan el centro a la vez —que es lo que pasa con
 * el hero fijado, porque la sección siguiente sube por encima sin empujarlo—
 * gana la que está más abajo en el documento, que es la que se dibuja arriba.
 * Confiar en el orden de las entradas del callback daba un resultado
 * arbitrario: el hero se quedaba con el tema aunque ya estuviera tapado.
 */
export function ThemeObserver() {
  useEffect(() => {
    const secciones = [...document.querySelectorAll<HTMLElement>('section[data-theme]')]
    if (secciones.length === 0) return

    const visibles = new Set<HTMLElement>()

    const aplicar = () => {
      let dominante: HTMLElement | undefined
      // Se recorre en orden de documento y se conserva la última visible.
      for (const s of secciones) if (visibles.has(s)) dominante = s

      const tema = dominante?.dataset.theme
      if (tema) document.documentElement.dataset.theme = tema
    }

    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          const el = e.target as HTMLElement
          if (e.isIntersecting) visibles.add(el)
          else visibles.delete(el)
        }
        aplicar()
      },
      { rootMargin: '-50% 0px -50% 0px', threshold: 0 },
    )

    secciones.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return null
}
