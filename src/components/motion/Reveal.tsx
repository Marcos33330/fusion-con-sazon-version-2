'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

/**
 * Aparición por opacidad y desplazamiento al entrar en viewport.
 *
 * Las secciones no saben animar: reciben este comportamiento envolviéndose.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Bajo reduced-motion se marca listo sin tocar estilos: el contenido ya
    // está en su estado final porque nunca se le puso el inicial.
    if (reducido) {
      el.dataset.reveal = 'listo'
      return
    }

    let cancelado = false
    let limpiar: (() => void) | undefined

    void (async () => {
      const { registerGsap, gsap, ScrollTrigger, EASE_MARCA } = await import('@/lib/gsap')
      if (cancelado) return
      registerGsap()

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              delay,
              ease: EASE_MARCA,
              onComplete: () => {
                el.dataset.reveal = 'listo'
              },
            },
          )
        },
      })

      limpiar = () => st.kill()
    })()

    return () => {
      cancelado = true
      limpiar?.()
    }
  }, [reducido, delay])

  return (
    <div ref={ref} data-reveal="pendiente" className={className}>
      {children}
    </div>
  )
}
