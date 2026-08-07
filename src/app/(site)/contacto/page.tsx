import type { Metadata } from 'next'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

import { EncabezadoRuta } from '@/components/ui/EncabezadoRuta'
import { Reveal } from '@/components/motion/Reveal'
import { RichTexto } from '@/lib/lexical'

const WHATSAPP = 'https://wa.me/59891842491'
const MAPA_CONSULTA = 'La Unión, Montevideo, Uruguay'

/**
 * cache() de React memoiza por peticion: generateMetadata y el componente
 * piden la misma pagina, y sin esto serian dos viajes a la base por render.
 * No es unstable_cache de Next: no queremos que sobreviva a la peticion.
 */
const traerPagina = cache(async () => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'paginas',
    where: { slug: { equals: 'contacto' } },
    limit: 1,
    depth: 0,
  })
  return docs[0]
})

export async function generateMetadata(): Promise<Metadata> {
  const pagina = await traerPagina()
  return {
    title: pagina?.seo?.titulo ?? 'Contacto — Fusión con Sazón',
    // La descripcion NO puede quedar en undefined: sin ella Next no emite
    // la etiqueta meta y hay una prueba que la exige en las seis rutas.
    description:
      pagina?.seo?.descripcion ??
      'Catering, tortas y postres y eventos en Montevideo. Escribinos por WhatsApp.',
  }
}

/**
 * Contacto.
 *
 * No hay formularios en todo el sitio: es decision explicita del cliente, y
 * esta es la ruta donde mas tienta ponerlo. Todo pasa por WhatsApp, sin
 * texto precargado, para que quien escribe diga lo suyo y no lo nuestro.
 *
 * El mapa apunta al barrio —La Union, Montevideo—, que es dato real del
 * negocio. Nadie facilito una direccion de calle y no se inventa.
 */
export default async function ContactoPage() {
  const pagina = await traerPagina()

  return (
    <main id="contenido" tabIndex={-1}>
      <EncabezadoRuta
        titulo={pagina?.titulo ?? 'Escribinos'}
        entrada="La forma más rápida de llegar a nosotros es por WhatsApp."
      />

      <section data-seccion="contacto" data-theme="light" className="ruta-contacto">
        <div className="contacto-datos">
          <Reveal className="prosa">
            <RichTexto contenido={pagina?.contenido} />
          </Reveal>

          <ul className="contacto-lista">
            <li>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="cta-boton">
                Escribinos por WhatsApp
              </a>
            </li>
            <li>
              <a href="tel:+59891842491">091 842 491</a>
            </li>
            <li data-cobertura>Montevideo y alrededores · base en La Unión</li>
            <li>
              <a
                href="https://www.instagram.com/fusionconsazon/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>{' '}
              ·{' '}
              <a
                href="https://www.facebook.com/FusionconSazonUruguay"
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
            </li>
          </ul>
        </div>

        <div data-mapa className="contacto-mapa">
          <iframe
            title="Mapa de la zona de cobertura: La Unión, Montevideo"
            src={`https://www.google.com/maps?q=${encodeURIComponent(MAPA_CONSULTA)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          {/* El iframe es de terceros y puede estar bloqueado. La zona
              tiene que llegar igual. */}
          <a
            href={`https://www.google.com/maps/search/${encodeURIComponent(MAPA_CONSULTA)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver La Unión, Montevideo en Google Maps
          </a>
        </div>
      </section>
    </main>
  )
}
