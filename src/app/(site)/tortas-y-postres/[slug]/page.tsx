import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

import { FichaProducto } from '@/components/sections/FichaProducto'
import { desdeTorta } from '@/lib/carta'
import { foto, type FotoTarjeta } from '@/lib/media'

/** Memoizada por peticion, igual que en la ficha de plato. */
const traerTorta = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'tortas',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return docs[0]
})

export async function generateStaticParams() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'tortas', limit: 200, depth: 0 })
  return docs.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const torta = await traerTorta(slug)
  if (!torta) return { title: 'No encontrado — Fusión con Sazón' }

  return {
    title: `${torta.nombre} — Fusión con Sazón`,
    description: torta.descripcion ?? undefined,
  }
}

export default async function TortaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const torta = await traerTorta(slug)
  if (!torta) notFound()

  const galeria = (torta.galeria ?? [])
    .map((g) => foto(g))
    .filter((f): f is FotoTarjeta => Boolean(f))

  return (
    <main id="contenido" tabIndex={-1}>
      <FichaProducto
        item={desdeTorta(torta)}
        galeria={galeria}
        volver={{ href: '/tortas-y-postres', texto: 'Tortas y Postres' }}
      />
    </main>
  )
}
