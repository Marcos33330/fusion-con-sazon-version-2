'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'
import { registerGsap, gsap, ScrollTrigger } from '@/lib/gsap'

/**
 * Smooth scroll del sitio.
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

    registerGsap()
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    root.dataset.lenis = 'on'

    // Puente con ScrollTrigger: una sola fuente de tiempo, la de GSAP.
    // Sin esto, Lenis y ScrollTrigger corren en ticks distintos y las
    // animaciones se desincronizan del scroll.
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      root.dataset.lenis = 'off'
    }
  }, [reducido])

  return <>{children}</>
}
