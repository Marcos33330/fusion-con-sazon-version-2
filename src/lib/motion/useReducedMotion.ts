'use client'

import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

/**
 * Unica fuente de verdad sobre si el movimiento esta activo.
 *
 * Ningun otro modulo debe llamar a matchMedia para esto: si la deteccion
 * vive en un solo lugar, apagar el movimiento del sitio entero es un
 * cambio de una linea y no quedan rincones que se olviden de respetarla.
 */
export function useReducedMotion(): boolean {
  const [reducido, setReducido] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(QUERY)
    setReducido(mql.matches)

    const onChange = (e: MediaQueryListEvent) => setReducido(e.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return reducido
}
