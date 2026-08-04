/**
 * Migracion de un solo uso: trae las imagenes del WordPress actual a Payload.
 *
 *   node --env-file=.env --import tsx src/scripts/migrate-wordpress.ts
 *
 * Es idempotente: busca por nombre de archivo antes de crear, asi que
 * re-ejecutarlo no duplica nada y sirve para retomar una corrida cortada.
 *
 * NO migra platos ni tortas como documentos: el WordPress actual no los
 * tiene como entradas estructuradas, solo como imagenes sueltas dentro de
 * paginas. Esos se cargan desde el panel a partir de estas imagenes.
 *
 * La logica de transformacion vive en wordpress-datos.ts, sin dependencias.
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import { textoAlternativo, nombreDeArchivo, type WpMedia } from './wordpress-datos'

const WP = 'https://fusionconsazon.uy/wp-json/wp/v2'

async function traerTodo(recurso: string): Promise<WpMedia[]> {
  const out: WpMedia[] = []
  for (let p = 1; p <= 20; p++) {
    const r = await fetch(`${WP}/${recurso}?per_page=100&page=${p}`)
    if (!r.ok) break
    const lote = (await r.json()) as WpMedia[]
    if (lote.length === 0) break
    out.push(...lote)
    if (lote.length < 100) break
  }
  return out
}

async function main() {
  const payload = await getPayload({ config })

  console.log('Consultando el WordPress...')
  const todos = await traerTodo('media')
  const imagenes = todos.filter((m) => (m.mime_type ?? '').startsWith('image/'))
  const otros = todos.filter((m) => !(m.mime_type ?? '').startsWith('image/'))

  console.log(`  ${todos.length} archivos, de los cuales ${imagenes.length} son imagenes`)
  if (otros.length > 0) {
    console.log(`  ${otros.length} se saltan por no ser imagen (la coleccion solo acepta image/*):`)
    const tipos: Record<string, number> = {}
    for (const o of otros) tipos[o.mime_type ?? '?'] = (tipos[o.mime_type ?? '?'] ?? 0) + 1
    for (const [t, n] of Object.entries(tipos)) console.log(`    ${n}  ${t}`)
  }

  let subidas = 0
  let saltadas = 0
  let fallidas = 0
  const aRevisar: string[] = []

  for (const [i, m] of imagenes.entries()) {
    const nombre = nombreDeArchivo(m.source_url)
    const prefijo = `[${i + 1}/${imagenes.length}]`

    const existente = await payload.find({
      collection: 'media',
      where: { filename: { equals: nombre } },
      limit: 1,
    })
    if (existente.docs.length > 0) {
      saltadas++
      continue
    }

    try {
      const res = await fetch(m.source_url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = Buffer.from(await res.arrayBuffer())

      const { alt, revisar } = textoAlternativo(m)
      if (revisar) aRevisar.push(nombre)

      await payload.create({
        collection: 'media',
        data: { alt },
        file: { data, name: nombre, mimetype: m.mime_type ?? 'image/jpeg', size: data.byteLength },
      })
      subidas++
      if (subidas % 10 === 0) console.log(`  ${prefijo} ${subidas} subidas...`)
    } catch (e) {
      fallidas++
      console.error(`  ${prefijo} FALLO ${nombre}: ${(e as Error).message}`)
    }
  }

  console.log('\nResumen:')
  console.log(`  subidas:     ${subidas}`)
  console.log(`  ya estaban:  ${saltadas}`)
  console.log(`  fallidas:    ${fallidas}`)
  console.log(`  sin descripcion real: ${aRevisar.length}`)

  if (aRevisar.length > 0) {
    console.log('\nEsas imagenes quedaron con descripcion provisoria. Hay que corregirlas')
    console.log('desde el panel para que el sitio sea accesible: buscá el texto')
    console.log('"PENDIENTE DE DESCRIPCION" en la coleccion Imagenes.')
  }

  process.exit(fallidas > 0 ? 1 : 0)
}

void main()
