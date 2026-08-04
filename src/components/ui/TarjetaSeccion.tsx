import Image from 'next/image'
import Link from 'next/link'
import { Parallax } from '@/components/motion/Parallax'
import type { FotoTarjeta } from '@/lib/media'

/**
 * Tarjeta de la Home que lleva a una de las rutas internas.
 *
 * Los chips aparecen en hover, pero siguen en el DOM: quien navega por
 * teclado los ve al enfocar la tarjeta, y un lector de pantalla los anuncia
 * siempre.
 */
export function TarjetaSeccion({
  href,
  titulo,
  etiquetas,
  foto,
  indice,
}: {
  href: string
  titulo: string
  etiquetas: string[]
  foto?: FotoTarjeta
  indice: number
}) {
  return (
    <article data-tarjeta data-indice={indice} className="tarjeta-seccion">
      <Link href={href} className="tarjeta-enlace">
        <Parallax intensidad={8} className="tarjeta-foto">
          {foto ? (
            <Image
              src={foto.url}
              alt=""
              width={foto.width}
              height={foto.height}
              sizes="(max-width: 899px) 100vw, 30vw"
            />
          ) : (
            <span className="tarjeta-vacia" aria-hidden="true" />
          )}
        </Parallax>

        <div className="tarjeta-info">
          <h3 className="tarjeta-titulo">{titulo}</h3>
          <ul className="chips">
            {etiquetas.map((e) => (
              <li key={e} className="chip">
                {e}
              </li>
            ))}
          </ul>
        </div>
      </Link>
    </article>
  )
}
