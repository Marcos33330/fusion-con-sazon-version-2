import Image from 'next/image'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Reveal } from '@/components/motion/Reveal'
import { SplitReveal } from '@/components/motion/SplitReveal'
import { Parallax } from '@/components/motion/Parallax'

/**
 * Vista previa de las fundaciones con contenido real.
 *
 * Las secciones definitivas de la Home llegan en la fase 2. Esto existe
 * para ver el sistema de marca —color, tipografia, cambio de tema, scroll—
 * aplicado sobre las fotos y los textos verdaderos del negocio.
 */
export default async function Home() {
  const payload = await getPayload({ config })

  // Se excluyen logos e iconos de interfaz: solo fotografia.
  const { docs: fotos } = await payload.find({
    collection: 'media',
    limit: 12,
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

  const { docs: paginas } = await payload.find({
    collection: 'paginas',
    where: { slug: { equals: 'nosotros' } },
    limit: 1,
  })
  const nosotros = paginas[0]

  return (
    <main id="contenido" tabIndex={-1}>
      <section data-theme="dark" className="seccion hero">
        <h1>
          Fusión con <em className="acento">Sazón</em>
        </h1>
        <p className="entrada grande">
          Cada plato es una experiencia y cada evento un motivo para celebrar.
        </p>
        <p className="pie">Montevideo · La Unión</p>
      </section>

      <section data-theme="light" className="seccion">
        <SplitReveal as="h2">Nuestra cocina</SplitReveal>
        <Reveal>
          <p className="entrada">
            Cocina venezolana, uruguaya e internacional, y una mesa dulce que se acuerda de
            cada celebración.
          </p>
        </Reveal>
        <div className="grilla">
          {fotos.slice(0, 4).map((f) => (
            <Parallax key={f.id} intensidad={8} className="tarjeta">
              <Image
                src={f.url ?? ''}
                alt={f.alt ?? ''}
                width={f.width ?? 768}
                height={f.height ?? 768}
                sizes="(max-width: 768px) 50vw, 25vw"
              />
            </Parallax>
          ))}
        </div>
      </section>

      <section data-theme="dark" className="seccion">
        <h2>{nosotros?.titulo ?? 'Quiénes somos'}</h2>
        <p className="entrada">
          Somos una pareja que comparte la misma pasión: cocinar, crear y celebrar con sabor.
          Por más de 20 años perfeccionamos nuestras recetas, siempre con ese toque casero
          que se siente en cada bocado.
        </p>
        <p className="entrada">
          Llegamos a Uruguay hace 7 años y supimos que este era nuestro propósito: llevar el
          verdadero sabor de casa a cada celebración.
        </p>
      </section>

      <section data-theme="light" className="seccion">
        <h2>
          Cada celebración tiene <em className="acento">sabor a hogar</em>
        </h2>
        <p className="entrada">
          Catering · Tortas y postres · Eventos
        </p>
      </section>
    </main>
  )
}
