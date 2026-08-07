'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { COCINAS, ETIQUETA_COCINA, type Cocina } from '@/lib/carta'
import { SinContenido } from '@/components/ui/SinContenido'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

type Filtro = 'todo' | Cocina

/**
 * Filtros por cocina de /catering.
 *
 * Es cliente, pero los children llegan ya renderizados por el servidor: la
 * lista de platos sigue siendo HTML de servidor, y este componente solo le
 * pone y le saca el atributo hidden. Es lo que permite tener filtros
 * animados sin convertir el catalogo entero en JavaScript.
 *
 * Sin JavaScript no hay filtros, y el catalogo se ve completo. Es la
 * degradacion correcta: filtrar es una comodidad, ver los platos no.
 */
export function CartaFiltrable({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [filtro, setFiltro] = useState<Filtro>('todo')
  const [vacio, setVacio] = useState(false)
  const reducido = useReducedMotion()

  // Espejo en vivo de "reducido": el import de abajo puede tardar, y para
  // cuando resuelve el closure de aplicar() quedo con el valor viejo. Sin
  // esto no hay forma de saber, ya del otro lado del await, si la
  // preferencia cambio mientras tanto.
  const reducidoRef = useRef(reducido)
  useEffect(() => {
    reducidoRef.current = reducido
  }, [reducido])

  const aplicar = useCallback(
    (nuevo: Filtro) => {
      const raiz = ref.current
      if (!raiz) return () => {}

      const items = [...raiz.querySelectorAll<HTMLElement>('[data-item]')]
      const coincide = (el: HTMLElement) => nuevo === 'todo' || el.dataset.cocina === nuevo

      const mostrar = () => {
        for (const el of items) el.hidden = !coincide(el)
        setVacio(items.every((el) => !coincide(el)))
      }

      if (reducido) {
        mostrar()
        return () => {}
      }

      // Dos clics seguidos de filtro pueden resolver el import fuera de
      // orden: sin esta bandera, el que responde ultimo pisa el DOM del que
      // el usuario realmente eligio y data-filtro queda desincronizado de
      // lo que se ve.
      let cancelado = false

      void (async () => {
        const mod = await import('@/lib/gsap')
        const Flip = await mod.cargarFlip()
        if (cancelado) return

        // La preferencia de movimiento pudo pasar a reducida mientras el
        // import estaba en vuelo: si paso, se aplica el filtro sin animar
        // en vez de seguir con Flip.
        if (reducidoRef.current) {
          mostrar()
          return
        }

        const { registerGsap, gsap, EASE_MARCA } = mod
        registerGsap()

        // Flip mide antes, se aplica el cambio, y Flip interpola entre los
        // dos estados. Los que entran y salen los detecta por display:none,
        // que es lo que produce el atributo hidden.
        const estado = Flip.getState(items)
        if (cancelado) return
        mostrar()
        if (cancelado) return

        Flip.from(estado, {
          duration: 0.6,
          ease: EASE_MARCA,
          absolute: true,
          scale: true,
          onEnter: (els) =>
            gsap.fromTo(
              els,
              { opacity: 0, scale: 0.94 },
              { opacity: 1, scale: 1, duration: 0.45, ease: EASE_MARCA },
            ),
          onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.25, ease: EASE_MARCA }),
        })
      })()

      return () => {
        cancelado = true
      }
    },
    [reducido],
  )

  // Si la preferencia de movimiento cambia a mitad de sesion, el estado
  // visible no debe quedar a medio camino. La funcion que devuelve aplicar()
  // cancela el trabajo en vuelo de la corrida anterior antes de arrancar la
  // siguiente.
  useEffect(() => {
    return aplicar(filtro)
  }, [aplicar, filtro])

  return (
    <div ref={ref} data-filtro={filtro} className="carta-filtrable">
      <div className="filtros" role="group" aria-label="Filtrar por cocina">
        {(['todo', ...COCINAS] as Filtro[]).map((f) => (
          <button
            key={f}
            type="button"
            className="filtro"
            aria-pressed={filtro === f}
            onClick={() => setFiltro(f)}
          >
            {f === 'todo' ? 'Todo' : ETIQUETA_COCINA[f]}
          </button>
        ))}
      </div>

      {children}

      {vacio ? <SinContenido mensaje="No hay platos de esa cocina publicados todavía." /> : null}
    </div>
  )
}
