'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Pista de la carta: horizontal en escritorio, grilla vertical en movil.
 *
 * El cambio de disposicion es CSS, no JavaScript: una media query desde
 * 1100 px convierte la grilla en una pista con scroll-snap. Asi el gesto es
 * el nativo del sistema, las flechas del teclado funcionan sin codigo y un
 * lector de pantalla recorre la lista en orden de documento.
 *
 * Secuestrar el scroll vertical para mover la carta en horizontal —que es
 * lo que hace la referencia— se descarto: compite con el gesto natural de
 * la pagina y deja la carta fuera del alcance de quien no usa el raton.
 *
 * Lo unico que hace este componente es el contador de indice, que es
 * adorno: sin JavaScript la carta se ve entera igual.
 */
export function GaleriaPista({
  total,
  children,
}: {
  total: number
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [indice, setIndice] = useState(1)
  // El total inicial es el del servidor (sin filtro). Una vez el efecto
  // corre, se reemplaza por el conteo real del DOM: el filtro de
  // CartaFiltrable esconde tarjetas con el atributo hidden, y eso reduce
  // tanto el recorrido de scroll como la cantidad que hay que contar.
  const [totalVisible, setTotalVisible] = useState(total)

  useEffect(() => {
    const pista = ref.current
    if (!pista) return

    const contarVisibles = () => pista.querySelectorAll('[data-item]:not([hidden])').length

    const alScrollear = () => {
      const visibles = contarVisibles()
      setTotalVisible(visibles)

      if (visibles === 0) {
        setIndice(1)
        return
      }

      const recorrido = pista.scrollWidth - pista.clientWidth
      // Sin desborde no hay nada que contar: en movil la pista es una
      // grilla y scrollWidth iguala a clientWidth.
      if (recorrido <= 0) {
        setIndice(1)
        return
      }
      const avance = pista.scrollLeft / recorrido
      setIndice(Math.min(visibles, Math.max(1, Math.round(avance * (visibles - 1)) + 1)))
    }

    alScrollear()
    pista.addEventListener('scroll', alScrollear, { passive: true })

    // El filtro cambia el atributo hidden sin disparar scroll: sin este
    // observador el contador quedaria mostrando el recuento de antes del
    // filtro hasta el proximo gesto de scroll del usuario.
    const observador = new MutationObserver(alScrollear)
    observador.observe(pista, {
      attributes: true,
      attributeFilter: ['hidden'],
      subtree: true,
    })

    return () => {
      pista.removeEventListener('scroll', alScrollear)
      observador.disconnect()
    }
  }, [])

  const dosDigitos = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="galeria">
      {/* data-lenis-prevent: Lenis secuestra la rueda del documento y sin
          esto la pista no se puede recorrer con trackpad ni rueda. */}
      <div ref={ref} data-pista data-lenis-prevent="" className="carta-lista">
        {children}
      </div>

      {/* Sin nada que contar (por ejemplo /tortas-y-postres con la carta
          vacia) no hay contador que mostrar: "01 / 00" no comunica nada.
          aria-hidden: es informacion visual redundante. La lista ya se
          recorre en orden, y anunciar el indice en cada scroll seria ruido
          constante para un lector de pantalla. */}
      {total > 0 ? (
        <p data-contador aria-hidden="true" className="galeria-contador">
          {dosDigitos(indice)} / {dosDigitos(totalVisible)}
        </p>
      ) : null}
    </div>
  )
}
