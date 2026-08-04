import Link from 'next/link'
import { SplitReveal } from '@/components/motion/SplitReveal'

const SERVICIOS = [
  { numero: '01', titulo: 'Catering', href: '/catering' },
  { numero: '02', titulo: 'Tortas y Postres', href: '/tortas-y-postres' },
  { numero: '03', titulo: 'Eventos', href: '/eventos' },
]

/**
 * Filas apiladas, numeradas, cada una con su tono. Al scrollear se van
 * quedando fijas una debajo de la otra.
 */
export function Servicios() {
  return (
    <section data-seccion="servicios" data-theme="light" className="seccion-servicios">
      <SplitReveal as="h2" className="servicios-titulo">
        Qué hacemos
      </SplitReveal>

      <ol className="servicios-lista">
        {SERVICIOS.map((s, i) => (
          <li key={s.href} data-servicio data-tono={i} className="servicio">
            <Link href={s.href} className="servicio-enlace">
              <span className="servicio-titulo">{s.titulo}</span>
              <span className="servicio-numero">{s.numero}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
