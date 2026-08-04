'use client'

import { useEffect } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

/**
 * Smooth scroll del sitio.
 *
 * Lenis y GSAP se importan DENTRO del efecto, no arriba del archivo. Asi el
 * empaquetador los separa en su propio archivo y no entran en el bundle
 * inicial: el texto pinta antes y el motor de animacion llega despues. Son
 * unos 48 KB comprimidos que dejan de competir con el primer render.
 *
 * Bajo prefers-reduced-motion no se descargan nunca.
 *
 * Marca <html> con data-lenis="on" | "off" para que el CSS y las pruebas
 * sepan el estado sin inspeccionar la instancia.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reducido = useReducedMotion()

  useEffect(() => {
    const root = document.documentElement

    if (reducido) {
      root.dataset.lenis = 'off'
      return
    }

    let cancelado = false
    let limpiar: (() => void) | undefined

    void (async () => {
      const [{ default: Lenis }, { registerGsap, gsap, ScrollTrigger }] = await Promise.all([
        import('lenis'),
        import('@/lib/gsap'),
      ])

      // El usuario pudo cambiar la preferencia o desmontar mientras cargaba.
      if (cancelado) return

      registerGsap()
      const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
      root.dataset.lenis = 'on'

      // Puente con ScrollTrigger: una sola fuente de tiempo, la de GSAP.
      // Sin esto corren en ticks distintos y las animaciones se
      // desincronizan del scroll.
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (t: number) => lenis.raf(t * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)

      limpiar = () => {
        gsap.ticker.remove(tick)
        lenis.destroy()
        root.dataset.lenis = 'off'
      }
    })()

    return () => {
      cancelado = true
      limpiar?.()
    }
  }, [reducido])

  return <>{children}</>
}
