import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'

import { EncabezadoRuta } from '@/components/ui/EncabezadoRuta'
import { SinContenido } from '@/components/ui/SinContenido'
import { TarjetaCarta } from '@/components/ui/TarjetaCarta'
import { GaleriaPista } from '@/components/motion/GaleriaPista'
import { desdeTorta } from '@/lib/carta'

export const metadata: Metadata = {
  title: 'Tortas y Postres — Fusión con Sazón',
  description: 'Tortas y mesa dulce para celebraciones en Montevideo y alrededores.',
}

export default async function TortasPage() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'tortas',
    limit: 200,
    depth: 1,
    sort: 'nombre',
  })

  const items = docs.map(desdeTorta)

  return (
    <main id="contenido" tabIndex={-1}>
      <EncabezadoRuta
        titulo="Tortas y postres con"
        acento="memoria"
        entrada="La mesa dulce que se acuerda de cada celebración."
      />

      <section data-seccion="carta" data-theme="light" className="ruta-carta">
        {items.length === 0 ? (
          <SinContenido mensaje="Todavía no hay tortas ni postres publicados. Escribinos por WhatsApp y te mostramos lo que hacemos." />
        ) : (
          <GaleriaPista total={items.length}>
            {items.map((item, i) => (
              <TarjetaCarta key={item.slug} item={item} indice={i} />
            ))}
          </GaleriaPista>
        )}
      </section>
    </main>
  )
}
