import { getPayload } from 'payload'
import config from '@payload-config'
import { Hero } from '@/components/sections/Hero'
import { Tarjetas } from '@/components/sections/Tarjetas'
import { Servicios } from '@/components/sections/Servicios'
import { Nosotros } from '@/components/sections/Nosotros'
import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'
import { foto } from '@/lib/media'

/**
 * Texto literal del sitio actual. Es la voz de Herminia y Oscar: no se
 * reescribe ni se adorna.
 */
const TEXTO_NOSOTROS = [
  'Somos una pareja que desde que nos conocimos hemos tenido pasión por la comida y los postres, los sabores que se pueden fusionar y lograr un producto con ese sabor a hogar.',
  'Desde hace 20 años cada uno se especializó de manera empírica a desarrollar alimentos tanto salados como dulces, comercializándolo solo hacia la familia y amigos.',
]

/**
 * Home de Fusión con Sazón.
 *
 * Es una puerta de entrada: lleva a las rutas internas en vez de mostrar
 * un muestrario. Componente de servidor; sólo los envoltorios de movimiento
 * son cliente.
 */
export default async function Home() {
  const payload = await getPayload({ config })

  const portadas = await payload.findGlobal({ slug: 'portadas', depth: 1 })

  // Reserva mientras nadie haya elegido las portadas desde el panel.
  const { docs: reserva } = await payload.find({
    collection: 'media',
    limit: 4,
    depth: 0,
    where: {
      and: [
        { filename: { not_like: 'play-icon' } },
        { filename: { not_like: 'LOGO' } },
        { mimeType: { like: 'image/' } },
      ],
    },
    sort: '-createdAt',
  })

  const elegida = (campo: unknown, i: number) => foto(campo) ?? foto(reserva[i])

  return (
    <main id="contenido" tabIndex={-1}>
      <Hero foto={elegida(portadas.catering, 0)} />

      <Tarjetas
        portadas={{
          catering: elegida(portadas.catering, 1),
          tortas: elegida(portadas.tortas, 2),
          eventos: elegida(portadas.eventos, 3),
        }}
      />

      <Servicios />

      <Nosotros
        texto={TEXTO_NOSOTROS}
        retrato={elegida(portadas.nosotrosRetrato, 0)}
        fondo={elegida(portadas.nosotrosFondo, 1)}
      />

      <section data-seccion="cierre" data-theme="dark" className="seccion">
        <SplitReveal as="h2">
          Cada celebración tiene <em className="acento">sabor a hogar</em>
        </SplitReveal>
        <Reveal>
          <p className="entrada">Montevideo · La Unión · 091 842 491</p>
        </Reveal>
      </section>
    </main>
  )
}
