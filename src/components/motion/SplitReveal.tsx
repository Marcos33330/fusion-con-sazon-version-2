'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

type Etiqueta = 'h1' | 'h2' | 'h3' | 'p'

/**
 * Revelado de titulares línea por línea.
 *
 * SplitText se carga bajo demanda: pesa 16 KB sin comprimir y no todas las
 * rutas lo necesitan.
 */
export function SplitReveal({
  children,
  as = 'h2',
  className,
}: {
  children: React.ReactNode
  as?: Etiqueta
  className?: string
}) {
  const ref = useRef<HTMLHeadingElement>(null)
  const reducido = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (reducido) {
      el.dataset.split = 'listo'
      return
    }

    let cancelado = false
    let limpiar: (() => void) | undefined

    void (async () => {
      const mod = await import('@/lib/gsap')
      const SplitText = await mod.cargarSplitText()
      if (cancelado) return

      const { registerGsap, gsap, ScrollTrigger, EASE_MARCA } = mod
      registerGsap()

      const split = new SplitText(el, { type: 'lines', linesClass: 'linea' })

      const tl = gsap.fromTo(
        split.lines,
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.1,
          stagger: 0.08,
          ease: EASE_MARCA,
          paused: true,
          onComplete: () => {
            el.dataset.split = 'listo'
          },
        },
      )

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => tl.play(),
      })

      limpiar = () => {
        st.kill()
        tl.kill()
        split.revert()
      }
    })()

    return () => {
      cancelado = true
      limpiar?.()
    }
  }, [reducido])

  const Componente = as
  return (
    <Componente ref={ref} data-split="pendiente" className={className}>
      {children}
    </Componente>
  )
}
