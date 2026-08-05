'use client'

import Link from 'next/link'
import { useEffect } from 'react'

const RUTAS = [
  { href: '/catering', texto: 'Catering' },
  { href: '/tortas-y-postres', texto: 'Tortas y Postres' },
  { href: '/eventos', texto: 'Eventos' },
  { href: '/nosotros', texto: 'Nosotros' },
  { href: '/contacto', texto: 'Contacto' },
]

/**
 * Header en píldoras segmentadas: logotipo · navegación · WhatsApp.
 *
 * Al hacer scroll colapsa y deja sólo el logotipo y el botón. El estado se
 * escribe en <html data-header> en vez de en el estado de React, para que
 * el CSS lo resuelva sin re-renderizar en cada evento de scroll.
 */
export function Header() {
  useEffect(() => {
    const UMBRAL = 400
    const root = document.documentElement

    const alEscrolear = () => {
      root.dataset.header = window.scrollY < UMBRAL ? 'abierto' : 'colapsado'
    }

    alEscrolear()
    window.addEventListener('scroll', alEscrolear, { passive: true })
    return () => window.removeEventListener('scroll', alEscrolear)
  }, [])

  return (
    <header className="cabecera">
      <Link href="/" className="pildora marca">
        Fusión con Sazón
      </Link>

      {/* Los enlaces NO se desmontan al colapsar: se ocultan visualmente pero
          siguen en el árbol de accesibilidad y alcanzables por teclado. */}
      <nav className="pildora navegacion" aria-label="Principal">
        {RUTAS.map((r) => (
          <Link key={r.href} href={r.href} className="enlace">
            <span className="enlace-texto">{r.texto}</span>
            <span className="enlace-texto enlace-copia" aria-hidden="true">
              {r.texto}
            </span>
          </Link>
        ))}
      </nav>

      <a
        href="https://wa.me/59891842491"
        target="_blank"
        rel="noopener noreferrer"
        className="pildora menu"
        aria-label="Escribinos por WhatsApp"
      >
        <span aria-hidden="true">•••</span>
      </a>
    </header>
  )
}
