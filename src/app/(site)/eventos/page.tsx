import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'

import { EncabezadoRuta } from '@/components/ui/EncabezadoRuta'
import { SinContenido } from '@/components/ui/SinContenido'
import { TarjetaCarta } from '@/components/ui/TarjetaCarta'
import { desdeEvento } from '@/lib/carta'

export const metadata: Metadata = {
  title: 'Eventos — Fusión con Sazón',
  description:
    'Cumpleaños, casamientos y eventos de empresa que atendimos en Montevideo y alrededores.',
}

export default async function EventosPage() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'eventos',
    limit: 200,
    depth: 1,
    sort: '-fecha',
  })

  const items = docs.map(desdeEvento)

  return (
    <main id="contenido" tabIndex={-1}>
      <EncabezadoRuta
        titulo="Eventos con"
        acento="sabor a hogar"
        entrada="Cumpleaños, casamientos y celebraciones de empresa. Esto es lo que hicimos."
      />

      <section data-seccion="carta" data-theme="light" className="ruta-carta">
        {items.length === 0 ? (
          <SinContenido mensaje="Todavía no hay eventos publicados. Escribinos por WhatsApp y te contamos qué venimos haciendo." />
        ) : (
          <div className="carta-lista eventos-lista">
            {items.map((item, i) => (
              <TarjetaCarta key={item.slug} item={item} indice={i} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
