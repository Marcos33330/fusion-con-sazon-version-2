'use client'

import { useEffect, useRef, useState } from 'react'

import { useReducedMotion } from '@/lib/motion/useReducedMotion'

/**
 * Modulo, no estado de React: sobrevive al remontaje de template.tsx, que
 * es exactamente lo que hace falta para distinguir "primera carga" de
 * "navegacion". En la primera carga la cortina no corre.
 */
let primeraCarga = true

/**
 * Cortina de transicion entre paginas.
 *
 * Barba.js no sirve: asume que controla el DOM y choca con React. Next
 * vuelve a montar template.tsx en cada navegacion del grupo (site), asi
 * que ese remontaje es el gancho.
 *
 * La cortina se DESCUBRE al llegar, no se corre antes de salir: en el App
 * Router no hay un gancho fiable de "voy a navegar" sin interceptar cada
 * clic. Descubrir al llegar da la misma lectura con una fraccion de la
 * maquinaria.
 *
 * Si algo falla, la cortina se quita igual: quedarse puesta dejaria el
 * sitio inutilizable, y ese es el peor final posible de esta pieza.
 */
export function Transicion() {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useReducedMotion()
  const [visible, setVisible] = useState(false)

  // Ref por instancia: en desarrollo, Strict Mode monta, limpia y vuelve a
  // montar cada efecto para exponer los que no toleran repetirse. Sin este
  // ref, la segunda invocacion encontraria `primeraCarga` ya en false -la
  // dejo asi la primera- y la cortina correria de arranque en la carga real
  // de la sesion. El ref recuerda, para ESTA instancia, la respuesta que le
  // toco la primera vez que el efecto corrio, asi la repeticion de Strict
  // Mode no puede cambiar el resultado.
  const esPrimeraCargaRef = useRef<boolean | null>(null)

  useEffect(() => {
    const root = document.documentElement

    if (esPrimeraCargaRef.current === null) {
      esPrimeraCargaRef.current = primeraCarga
      primeraCarga = false
    }

    // Primera carga de la sesion: no hay cortina. Correrla aqui taparia el
    // hero justo mientras se mide el LCP, que es la metrica que gobierna el
    // presupuesto de rendimiento del sitio. La llegada se siente igual
    // porque el contenido ya viene renderizado del servidor.
    //
    // Hasta el 2026-08-06 este hueco lo ocupaba la entrada con el trazo del
    // lazo; el cliente la cancelo. El hueco se conserva por el motivo de
    // arriba, que es independiente de aquella.
    if (esPrimeraCargaRef.current) {
      root.dataset.transicion = 'lista'
      return
    }

    if (reducido) {
      root.dataset.transicion = 'lista'
      return
    }

    setVisible(true)
    root.dataset.transicion = 'corriendo'

    let cancelado = false
    // El tween vive en el ticker de GSAP, independiente del ciclo de React:
    // si no se guarda una referencia aca, la limpieza del efecto no tiene
    // como pararlo y queda animando un nodo ya desmontado.
    let limpiar: (() => void) | undefined
    const terminar = () => {
      limpiar?.()
      setVisible(false)
      root.dataset.transicion = 'lista'
    }

    // Red de seguridad: si GSAP no llega a cargar, la cortina se va igual.
    const seguro = window.setTimeout(terminar, 1500)

    void (async () => {
      const { registerGsap, gsap, EASE_MARCA } = await import('@/lib/gsap')
      if (cancelado) return
      registerGsap()

      const el = ref.current
      if (!el) return

      const tw = gsap.fromTo(
        el,
        { scaleY: 1 },
        {
          scaleY: 0,
          duration: 0.7,
          ease: EASE_MARCA,
          transformOrigin: 'top center',
          onComplete: () => {
            window.clearTimeout(seguro)
            terminar()
          },
        },
      )

      limpiar = () => tw.kill()
    })()

    return () => {
      cancelado = true
      window.clearTimeout(seguro)
      terminar()
    }
  }, [reducido])

  if (!visible) return null

  return <div ref={ref} data-cortina aria-hidden="true" className="cortina" />
}
