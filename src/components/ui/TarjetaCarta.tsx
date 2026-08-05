import Image from 'next/image'
import Link from 'next/link'

import { ETIQUETA_COCINA, fechaLegible, type ItemCarta } from '@/lib/carta'

/**
 * Tarjeta de un item de carta. La misma para platos, tortas y eventos.
 *
 * data-cocina y data-indice los lee CartaFiltrable para filtrar con Flip;
 * data-item es el ancla comun de las tres rutas y de las pruebas.
 *
 * Las alturas desiguales de la referencia se resuelven en CSS con
 * data-indice, no aca: la tarjeta no sabe donde la ponen.
 */
export function TarjetaCarta({ item, indice }: { item: ItemCarta; indice: number }) {
  const cuerpo = (
    <>
      <div className="carta-foto">
        {item.foto ? (
          <Image
            src={item.foto.url}
            alt={item.foto.alt}
            width={item.foto.width}
            height={item.foto.height}
            sizes="(max-width: 900px) 90vw, 24rem"
          />
        ) : (
          <span className="carta-vacia" aria-hidden="true" />
        )}
      </div>

      <div className="carta-info">
        <h2 className="carta-titulo">{item.titulo}</h2>

        {item.cocina ? <p className="chip">{ETIQUETA_COCINA[item.cocina]}</p> : null}
        {item.fecha ? <p className="pie">{fechaLegible(item.fecha)}</p> : null}
        {item.descripcion ? <p className="carta-descripcion">{item.descripcion}</p> : null}
      </div>
    </>
  )

  return (
    <article
      data-item
      data-indice={indice}
      {...(item.cocina ? { 'data-cocina': item.cocina } : {})}
      className="carta-item"
    >
      {item.href ? (
        <Link href={item.href} className="carta-enlace">
          {cuerpo}
        </Link>
      ) : (
        cuerpo
      )}
    </article>
  )
}
