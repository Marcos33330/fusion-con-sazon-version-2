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

  useEffect(() => {
    const pista = ref.current
    if (!pista || total === 0) return

    const alScrollear = () => {
      const recorrido = pista.scrollWidth - pista.clientWidth
      // Sin desborde no hay nada que contar: en movil la pista es una
      // grilla y scrollWidth iguala a clientWidth.
      if (recorrido <= 0) {
        setIndice(1)
        return
      }
      const avance = pista.scrollLeft / recorrido
      setIndice(Math.min(total, Math.max(1, Math.round(avance * (total - 1)) + 1)))
    }

    alScrollear()
    pista.addEventListener('scroll', alScrollear, { passive: true })
    return () => pista.removeEventListener('scroll', alScrollear)
  }, [total])

  const dosDigitos = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="galeria">
      {/* data-lenis-prevent: Lenis secuestra la rueda del documento y sin
          esto la pista no se puede recorrer con trackpad ni rueda. */}
      <div ref={ref} data-pista data-lenis-prevent="" className="carta-lista">
        {children}
      </div>

      {/* aria-hidden: es informacion visual redundante. La lista ya se
          recorre en orden, y anunciar el indice en cada scroll seria
          ruido constante para un lector de pantalla. */}
      <p data-contador aria-hidden="true" className="galeria-contador">
        {dosDigitos(indice)} / {dosDigitos(total)}
      </p>
    </div>
  )
}
