import Image from 'next/image'
import Link from 'next/link'
import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'
import { Parallax } from '@/components/motion/Parallax'
import type { FotoTarjeta } from '@/lib/media'

/**
 * Composición calcada del sitio actual: paisaje de fondo a sangre, el
 * retrato de Herminia y Oscar en primer plano, y la columna de texto a la
 * derecha con el enlace a la página completa.
 *
 * El retrato es el activo más fuerte de la marca: un catering se contrata
 * por confianza, y sus caras hacen eso mejor que cualquier plato.
 */
export function Nosotros({
  texto,
  retrato,
  fondo,
}: {
  texto: string[]
  retrato?: FotoTarjeta
  fondo?: FotoTarjeta
}) {
  return (
    <section data-seccion="nosotros" data-theme="light" className="seccion-nosotros">
      {fondo ? (
        <Parallax intensidad={5} className="nosotros-fondo">
          <Image
            data-nosotros-fondo
            src={fondo.url}
            alt=""
            width={fondo.width}
            height={fondo.height}
            sizes="100vw"
          />
        </Parallax>
      ) : null}

      {/* Capa de legibilidad: la foto de fondo la eligen desde el panel y no
          se puede saber si tendrá zonas claras detrás del texto. */}
      <div data-nosotros-velo className="nosotros-velo" aria-hidden="true" />

      <div className="nosotros-contenido">
        {retrato ? (
          <div className="nosotros-retrato">
            <Image
              data-nosotros-retrato
              src={retrato.url}
              alt="Herminia y Oscar, de Fusión con Sazón"
              width={retrato.width}
              height={retrato.height}
              sizes="(max-width: 899px) 70vw, 45vw"
            />
          </div>
        ) : null}

        <div className="nosotros-texto">
          {/* Los nombres van en el encabezado, como en el sitio actual. Es lo
              que convierte la seccion en una presentacion y no en un texto
              institucional: quien contrata catering contrata a personas. */}
          <SplitReveal as="h2">
            Hola, somos <em className="acento">Herminia y Oscar</em>
          </SplitReveal>

          {texto.map((p, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <p className="entrada">{p}</p>
            </Reveal>
          ))}

          <Link href="/nosotros" className="cta-boton">
            Leer más
          </Link>
        </div>
      </div>
    </section>
  )
}
