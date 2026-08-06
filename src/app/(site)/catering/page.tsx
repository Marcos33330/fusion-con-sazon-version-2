import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'

import { GaleriaPista } from '@/components/motion/GaleriaPista'
import { CartaFiltrable } from '@/components/ui/CartaFiltrable'
import { EncabezadoRuta } from '@/components/ui/EncabezadoRuta'
import { SinContenido } from '@/components/ui/SinContenido'
import { TarjetaCarta } from '@/components/ui/TarjetaCarta'
import { desdePlato } from '@/lib/carta'

export const metadata: Metadata = {
  title: 'Catering — Fusión con Sazón',
  description:
    'Cocina venezolana, uruguaya e internacional para eventos en Montevideo y alrededores.',
}

export default async function CateringPage() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'platos',
    limit: 200,
    depth: 1,
    sort: 'nombre',
  })

  const items = docs.map(desdePlato)

  return (
    <main id="contenido" tabIndex={-1}>
      <EncabezadoRuta
        titulo="Catering con"
        acento="sazón"
        entrada="Cocina venezolana, uruguaya e internacional. Lo que sale de nuestra cocina para tu mesa."
      />

      <section data-seccion="carta" data-theme="light" className="ruta-carta">
        {items.length === 0 ? (
          <SinContenido mensaje="Todavía no hay platos publicados. Escribinos por WhatsApp y te contamos qué estamos cocinando." />
        ) : (
          <CartaFiltrable>
            <GaleriaPista total={items.length}>
              {items.map((item, i) => (
                <TarjetaCarta key={item.slug} item={item} indice={i} />
              ))}
            </GaleriaPista>
          </CartaFiltrable>
        )}
      </section>
    </main>
  )
}
