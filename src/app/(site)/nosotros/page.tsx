import type { Metadata } from 'next'
import Image from 'next/image'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

import { EncabezadoRuta } from '@/components/ui/EncabezadoRuta'
import { Reveal } from '@/components/motion/Reveal'
import { Parallax } from '@/components/motion/Parallax'
import { RichTexto } from '@/lib/lexical'
import { foto } from '@/lib/media'

// cache() memoiza por request: generateMetadata y el componente de pagina
// piden la misma pagina, y sin esto seria un viaje de mas a la base en cada
// carga.
const traerPagina = cache(async () => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'paginas',
    where: { slug: { equals: 'nosotros' } },
    limit: 1,
    depth: 0,
  })
  return docs[0]
})

export async function generateMetadata(): Promise<Metadata> {
  const pagina = await traerPagina()
  return {
    title: pagina?.seo?.titulo ?? 'Nosotros — Fusión con Sazón',
    // La descripcion NO puede quedar en undefined: sin ella Next no emite
    // la etiqueta meta y hay una prueba que la exige en las seis rutas.
    description:
      pagina?.seo?.descripcion ??
      'Herminia y Oscar, una pareja con más de 20 años de oficio que lleva el sabor de casa a cada celebración en Montevideo.',
  }
}

export default async function NosotrosPage() {
  const payload = await getPayload({ config })
  const pagina = await traerPagina()
  const portadas = await payload.findGlobal({ slug: 'portadas', depth: 1 })
  const retrato = foto(portadas.nosotrosRetrato)

  return (
    <main id="contenido" tabIndex={-1}>
      <EncabezadoRuta
        titulo={pagina?.titulo ?? 'Nosotros'}
        entrada="Veinte años de oficio entre dos cocinas, en Montevideo desde hace siete."
      />

      <section data-seccion="historia" data-theme="light" className="ruta-historia">
        {retrato ? (
          <Parallax intensidad={6} className="historia-retrato">
            <Image
              src={retrato.url}
              alt="Herminia y Oscar, de Fusión con Sazón"
              width={retrato.width}
              height={retrato.height}
              sizes="(max-width: 900px) 100vw, 40vw"
              priority
            />
          </Parallax>
        ) : null}

        <Reveal className="historia-texto prosa">
          <RichTexto contenido={pagina?.contenido} />
        </Reveal>
      </section>
    </main>
  )
}
