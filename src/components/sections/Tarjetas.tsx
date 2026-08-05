import Link from 'next/link'
import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'
import { TarjetaSeccion } from '@/components/ui/TarjetaSeccion'
import type { FotoTarjeta } from '@/lib/media'

export interface PortadasTarjetas {
  catering?: FotoTarjeta
  tortas?: FotoTarjeta
  eventos?: FotoTarjeta
}

/**
 * La sección que define la Home: una puerta de entrada, no un muestrario.
 *
 * Columna en cacao a la izquierda con título, texto y el enlace de ver todo;
 * fila de tarjetas desfasadas a la derecha, cada una hacia su ruta. El
 * muestrario completo vive en /catering, que es donde alguien lo consulta
 * buscando un plato concreto.
 */
export function Tarjetas({ portadas }: { portadas: PortadasTarjetas }) {
  const items = [
    {
      href: '/catering',
      titulo: 'Catering',
      etiquetas: ['Venezolana', 'Uruguaya', 'Internacional'],
      foto: portadas.catering,
    },
    {
      href: '/tortas-y-postres',
      titulo: 'Tortas y Postres',
      etiquetas: ['Tortas', 'Mesa dulce'],
      foto: portadas.tortas,
    },
    {
      href: '/eventos',
      titulo: 'Eventos',
      etiquetas: ['Cumpleaños', 'Casamientos', 'Empresas'],
      foto: portadas.eventos,
    },
  ]

  return (
    <section data-seccion="tarjetas" data-theme="light" className="seccion-tarjetas">
      <div data-tarjetas-panel className="tarjetas-panel">
        <SplitReveal as="h2" className="tarjetas-titulo">
          Nuestra cocina
        </SplitReveal>
        <Reveal>
          <p className="entrada">
            Cocina venezolana, uruguaya e internacional, y una mesa dulce que se acuerda de
            cada celebración.
          </p>
        </Reveal>
        <Link href="/catering" className="tarjetas-todo">
          Ver toda la carta <span aria-hidden="true">◆</span>
        </Link>
      </div>

      <div className="tarjetas-fila">
        {items.map((it, i) => (
          <TarjetaSeccion key={it.href} {...it} indice={i} />
        ))}
      </div>
    </section>
  )
}
