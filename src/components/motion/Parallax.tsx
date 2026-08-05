'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

/**
 * Desplazamiento diferencial del contenido respecto del scroll.
 *
 * El envoltorio recorta el desbordamiento para que el desplazamiento del
 * hijo no deje huecos en los bordes.
 */
export function Parallax({
  children,
  intensidad = 12,
  className,
}: {
  children: React.ReactNode
  intensidad?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (reducido) {
      el.dataset.parallax = 'off'
      return
    }

    let cancelado = false
    let limpiar: (() => void) | undefined

    void (async () => {
      const { registerGsap, gsap } = await import('@/lib/gsap')
      if (cancelado) return
      registerGsap()

      const hijo = el.firstElementChild
      if (!hijo) return

      el.dataset.parallax = 'on'

      const tw = gsap.fromTo(
        hijo,
        { yPercent: -intensidad },
        {
          yPercent: intensidad,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )

      limpiar = () => {
        tw.scrollTrigger?.kill()
        tw.kill()
        el.dataset.parallax = 'off'
      }
    })()

    return () => {
      cancelado = true
      limpiar?.()
    }
  }, [reducido, intensidad])

  return (
    <div ref={ref} data-parallax="off" className={className} style={{ overflow: 'hidden' }}>
      {children}
    </div>
  )
}
