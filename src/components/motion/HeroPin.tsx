'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

/**
 * Fija el hero y escala su fondo mientras la sección siguiente entra por
 * encima. Es el recurso 4 del spec.
 */
export function HeroPin({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (reducido) {
      el.dataset.pin = 'off'
      return
    }

    let cancelado = false
    let limpiar: (() => void) | undefined

    void (async () => {
      const { registerGsap, gsap, ScrollTrigger } = await import('@/lib/gsap')
      if (cancelado) return
      registerGsap()

      const fondo = el.querySelector('[data-hero-fondo]')
      el.dataset.pin = 'on'

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        pin: true,
        // Sin espaciado: la sección siguiente sube por encima del hero en
        // lugar de empujarlo, que es el efecto de la referencia.
        pinSpacing: false,
      })

      const tw = fondo
        ? gsap.to(fondo, {
            scale: 1.5,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
          })
        : null

      limpiar = () => {
        st.kill()
        tw?.scrollTrigger?.kill()
        tw?.kill()
        el.dataset.pin = 'off'
      }
    })()

    return () => {
      cancelado = true
      limpiar?.()
    }
  }, [reducido])

  return (
    <div ref={ref} data-pin="off">
      {children}
    </div>
  )
}
