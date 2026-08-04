/**
 * Carga en el CMS el contenido REAL extraido del WordPress actual.
 *
 *   node --env-file=.env --import tsx src/scripts/seed-contenido.ts
 *
 * Idempotente: busca por slug antes de crear.
 *
 * Solo carga texto que existe de verdad en el sitio actual. NO crea platos
 * ni tortas: el WordPress no les pone nombre —son fotos sueltas en una
 * galeria— y no corresponde inventarselos. Tampoco carga resenas: no hay
 * texto real de resenas disponible.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

/** Construye el formato Lexical minimo a partir de parrafos de texto plano. */
function lexical(parrafos: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: parrafos.map((texto) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        children: [
          {
            type: 'text',
            text: texto,
            format: 0,
            detail: 0,
            mode: 'normal' as const,
            style: '',
            version: 1,
          },
        ],
      })),
    },
  }
}

const NOSOTROS = [
  'Somos una pareja que comparte la misma pasión: cocinar, crear y celebrar con sabor.',
  'Desde que nos conocimos, supimos que la cocina era nuestro espacio de conexión, donde fusionábamos ingredientes, culturas y emociones para dar vida a platos inolvidables.',
  'Por más de 20 años, nos dedicamos a perfeccionar nuestras recetas, experimentando con sabores y texturas, siempre con el objetivo de llevar a la mesa ese toque casero y especial que se siente en cada bocado. Lo que comenzó como una pasión entre familia y amigos, poco a poco se convirtió en lo que hoy es Fusión con Sazón: un lugar donde cada plato es una experiencia y cada evento es un motivo para celebrar.',
  'Cuando decidimos emigrar a Uruguay, muchos nos preguntaban por qué no hacíamos de la gastronomía nuestra profesión. La respuesta era simple: era el momento de seguir nuestra pasión.',
  'Llegamos hace 7 años y, después de recorrer caminos y adaptarnos a nuevos desafíos, supimos que este era nuestro propósito: llevar el verdadero sabor de casa a cada celebración.',
  'Porque nuestro amor por la cocina no tiene fronteras. Fusionamos culturas, tradiciones y sabores para dar vida a platos que despiertan emociones. Desde un bocado dulce hasta una picada llena de sabor, todo lo que hacemos lleva nuestra esencia, dedicación y amor por la gastronomía.',
  'Si algo hemos aprendido en este camino es que la comida no solo alimenta el cuerpo, también une, emociona y crea recuerdos. Y eso es exactamente lo que queremos compartir contigo en cada plato.',
  'Bienvenidos a Fusión con Sazón. Aquí, cada celebración tiene sabor a hogar.',
]

const PAGINAS = [
  {
    slug: 'nosotros',
    titulo: 'Hola, somos Herminia y Oscar',
    contenido: NOSOTROS,
    seo: {
      titulo: 'Nosotros — Fusión con Sazón',
      descripcion:
        'Herminia y Oscar, una pareja con más de 20 años de oficio que lleva el sabor de casa a cada celebración en Montevideo.',
    },
  },
  {
    slug: 'contacto',
    titulo: 'Escribinos',
    contenido: [
      'Atendemos en Montevideo y alrededores, con base en La Unión.',
      'La forma más rápida de llegar a nosotros es por WhatsApp al 091 842 491.',
    ],
    seo: {
      titulo: 'Contacto — Fusión con Sazón',
      descripcion: 'Catering, tortas y postres y eventos en Montevideo. Escribinos por WhatsApp.',
    },
  },
]

async function main() {
  const payload = await getPayload({ config })

  for (const p of PAGINAS) {
    const existe = await payload.find({
      collection: 'paginas',
      where: { slug: { equals: p.slug } },
      limit: 1,
    })

    const data = {
      titulo: p.titulo,
      slug: p.slug,
      contenido: lexical(p.contenido) as never,
      seo: p.seo,
    }

    if (existe.docs.length > 0) {
      await payload.update({ collection: 'paginas', id: existe.docs[0].id, data })
      console.log(`  actualizada: ${p.slug}`)
    } else {
      await payload.create({ collection: 'paginas', data })
      console.log(`  creada: ${p.slug}`)
    }
  }

  const medios = await payload.count({ collection: 'media' })
  console.log(`\nImagenes disponibles en la coleccion: ${medios.totalDocs}`)
  console.log('No se crearon platos ni tortas: el WordPress actual no les pone nombre,')
  console.log('y no corresponde inventarlos. Se cargan desde el panel.')

  process.exit(0)
}

void main()
