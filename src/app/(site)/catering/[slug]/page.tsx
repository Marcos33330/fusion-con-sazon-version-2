import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

import { FichaProducto } from '@/components/sections/FichaProducto'
import { desdePlato } from '@/lib/carta'
import { foto, type FotoTarjeta } from '@/lib/media'

/**
 * cache() de React memoiza por peticion: generateMetadata y el componente
 * piden el mismo plato, y sin esto serian dos viajes a la base por render.
 * No es unstable_cache de Next: no queremos que sobreviva a la peticion.
 */
const traerPlato = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'platos',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return docs[0]
})

export async function generateStaticParams() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'platos', limit: 200, depth: 0 })
  return docs.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const plato = await traerPlato(slug)
  if (!plato) return { title: 'No encontrado — Fusión con Sazón' }

  return {
    title: `${plato.nombre} — Fusión con Sazón`,
    description: plato.descripcion ?? undefined,
  }
}

export default async function PlatoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const plato = await traerPlato(slug)
  if (!plato) notFound()

  const galeria = (plato.galeria ?? [])
    .map((g) => foto(g))
    .filter((f): f is FotoTarjeta => Boolean(f))

  return (
    <main id="contenido" tabIndex={-1}>
      <FichaProducto
        item={desdePlato(plato)}
        galeria={galeria}
        volver={{ href: '/catering', texto: 'Catering' }}
      />
    </main>
  )
}
