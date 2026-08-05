'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

/**
 * Cursor propio con el lazo infinito del logotipo.
 *
 * Hace además de "botón que sigue al puntero" de la referencia: al entrar en
 * una tarjeta muestra su etiqueta. Resolverlo desde el cursor es un elemento
 * menos que mantener y no exige medir posiciones por tarjeta.
 *
 * Sólo se activa con puntero fino: en táctil no hay cursor que reemplazar.
 * El cursor del sistema NO se oculta — hacerlo deja sin referencia a quien
 * tenga baja visión o dificultades de motricidad.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    const root = document.documentElement

    const punteroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    if (!el || reducido || !punteroFino) {
      root.dataset.cursor = 'off'
      return
    }

    root.dataset.cursor = 'on'

    const etiqueta = el.querySelector<HTMLElement>('.cursor-etiqueta')
    let x = 0
    let y = 0
    let cx = 0
    let cy = 0
    let raf = 0

    /**
     * La etiqueta se calcula en pointermove y no en pointerover porque
     * pointerover solo dispara al ENTRAR a un elemento: si el puntero ya
     * estaba sobre la tarjeta cuando se monta el listener, no dispara nunca.
     * pointermove ya se escucha para la posicion, asi que no cuesta nada.
     */
    const mover = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY

      const sobreTarjeta = Boolean((e.target as HTMLElement)?.closest?.('[data-tarjeta]'))
      const texto = sobreTarjeta ? 'Ver más' : ''
      if (el.dataset.etiqueta !== texto) {
        el.dataset.etiqueta = texto
        // El texto se escribe desde acá: attr() en CSS no puede leer el
        // atributo del elemento padre.
        if (etiqueta) etiqueta.textContent = texto
      }
    }

    const bucle = () => {
      // Interpolación: el cursor persigue al puntero con retraso, que es lo
      // que le da el peso.
      cx += (x - cx) * 0.18
      cy += (y - cy) * 0.18
      el.style.translate = `${cx}px ${cy}px`
      raf = requestAnimationFrame(bucle)
    }

    window.addEventListener('pointermove', mover, { passive: true })
    raf = requestAnimationFrame(bucle)

    return () => {
      window.removeEventListener('pointermove', mover)
      cancelAnimationFrame(raf)
      root.dataset.cursor = 'off'
    }
  }, [reducido])

  return (
    <div ref={ref} className="cursor" data-etiqueta="" aria-hidden="true">
      <svg viewBox="0 0 40 24" width="40" height="24" fill="none" stroke="currentColor">
        {/* El lazo infinito del logotipo: la unión de lo salado y lo dulce. */}
        <path
          d="M10 12c0-4 3-7 6-7s5 3 8 7 5 7 8 7 6-3 6-7-3-7-6-7-5 3-8 7-5 7-8 7-6-3-6-7Z"
          strokeWidth="2"
        />
      </svg>
      <span className="cursor-etiqueta" />
    </div>
  )
}
