import Image from 'next/image'
import Link from 'next/link'

import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'
import { Parallax } from '@/components/motion/Parallax'
import { ETIQUETA_COCINA, type ItemCarta } from '@/lib/carta'
import type { FotoTarjeta } from '@/lib/media'

/**
 * Cuerpo compartido de las fichas de plato y de torta.
 *
 * Termina en foto, descripcion y categoria, SIN llamada a la accion propia:
 * lo dice el spec. El boton flotante de WhatsApp ya esta en todas las rutas
 * y duplicarlo aca compite consigo mismo.
 */
export function FichaProducto({
  item,
  galeria,
  volver,
}: {
  item: ItemCarta
  galeria: FotoTarjeta[]
  volver: { href: string; texto: string }
}) {
  return (
    <>
      <section data-seccion="ficha" data-theme="dark" className="ficha-cabecera">
        <Link href={volver.href} className="ficha-volver">
          <span aria-hidden="true">←</span> Volver a {volver.texto}
        </Link>

        <SplitReveal as="h1" className="ficha-titulo">
          {item.titulo}
        </SplitReveal>

        {item.cocina ? (
          <p data-ficha-cocina className="chip">
            {ETIQUETA_COCINA[item.cocina]}
          </p>
        ) : null}
      </section>

      <section data-seccion="ficha-cuerpo" data-theme="light" className="ficha-cuerpo">
        {item.foto ? (
          // El data-* va en un div propio y NO en el Parallax: Parallax
          // acepta children, intensidad y className, y pasarle un atributo
          // suelto es error de tipos, no una propiedad que se reenvie sola.
          <div data-ficha-foto className="ficha-foto">
            <Parallax intensidad={5}>
              <Image
                src={item.foto.url}
                alt={item.foto.alt}
                width={item.foto.width}
                height={item.foto.height}
                sizes="(max-width: 900px) 100vw, 55vw"
                priority
              />
            </Parallax>
          </div>
        ) : null}

        {item.descripcion ? (
          <Reveal className="ficha-texto">
            <p data-ficha-descripcion className="entrada grande">
              {item.descripcion}
            </p>
          </Reveal>
        ) : null}
      </section>

      {galeria.length > 0 ? (
        <section data-seccion="ficha-galeria" data-theme="light" className="ficha-galeria">
          <ul className="ficha-galeria-lista">
            {galeria.map((f, i) => (
              <li key={`${f.url}-${i}`}>
                <Image
                  src={f.url}
                  alt={f.alt}
                  width={f.width}
                  height={f.height}
                  sizes="(max-width: 900px) 45vw, 30vw"
                  loading="lazy"
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  )
}
