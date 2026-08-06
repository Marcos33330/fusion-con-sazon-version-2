/**
 * Contenido de prueba para la suite e2e.
 *
 *   node --env-file=.env --import tsx src/scripts/fixtures-e2e.ts sembrar
 *   node --env-file=.env --import tsx src/scripts/fixtures-e2e.ts limpiar
 *
 * Las colecciones platos, tortas y eventos estan vacias en la base real:
 * la migracion desde WordPress no les invento nombres a proposito. Sin
 * documentos no hay forma honesta de probar la galeria, los filtros ni las
 * fichas, asi que la suite siembra los suyos y los borra al terminar.
 *
 * Cada documento creado aqui lleva slug con prefijo "e2e-" y una
 * descripcion que lo declara. Nada mas se toca.
 */
import { readFileSync } from 'node:fs'
import { getPayload } from 'payload'
import config from '@payload-config'

const PREFIJO = 'e2e-'
const AVISO = 'Contenido de prueba automática. Se borra solo al terminar la suite.'

/**
 * Playwright arranca su global-setup sin --env-file, asi que las variables
 * de .env no estan cargadas. Se leen a mano en vez de depender de
 * process.loadEnvFile, que no existe en todas las versiones de Node que
 * declara el package.json.
 */
function cargarEnv(): void {
  if (process.env.DATABASE_URI) return
  for (const linea of readFileSync('.env', 'utf8').split('\n')) {
    const m = linea.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (m) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, '')
  }
}

const PLATOS = [
  { nombre: 'Plato de prueba venezolano uno', slug: 'e2e-plato-ve-1', categoria: 'venezolana' },
  { nombre: 'Plato de prueba venezolano dos', slug: 'e2e-plato-ve-2', categoria: 'venezolana' },
  { nombre: 'Plato de prueba uruguayo uno', slug: 'e2e-plato-uy-1', categoria: 'uruguaya' },
  { nombre: 'Plato de prueba uruguayo dos', slug: 'e2e-plato-uy-2', categoria: 'uruguaya' },
] as const

const TORTAS = [
  { nombre: 'Torta de prueba uno', slug: 'e2e-torta-1' },
  { nombre: 'Torta de prueba dos', slug: 'e2e-torta-2' },
  { nombre: 'Torta de prueba tres', slug: 'e2e-torta-3' },
] as const

const EVENTOS = [
  { titulo: 'Evento de prueba uno', slug: 'e2e-evento-1', fecha: '2026-03-14T00:00:00.000Z' },
  { titulo: 'Evento de prueba dos', slug: 'e2e-evento-2', fecha: '2026-05-22T00:00:00.000Z' },
] as const

async function conectar() {
  cargarEnv()
  return getPayload({ config })
}

/**
 * Borra por prefijo comprobado en JavaScript, no con un where "like".
 * "like" en Postgres busca por contenido, no por comienzo, y un borrado
 * masivo sobre la base real del cliente no es lugar para aproximaciones.
 */
export async function limpiar(): Promise<void> {
  const payload = await conectar()

  for (const collection of ['platos', 'tortas', 'eventos'] as const) {
    const { docs } = await payload.find({ collection, limit: 500, depth: 0 })
    for (const doc of docs) {
      if (typeof doc.slug === 'string' && doc.slug.startsWith(PREFIJO)) {
        await payload.delete({ collection, id: doc.id })
      }
    }
  }
}

export async function sembrar(): Promise<void> {
  const payload = await conectar()

  // Idempotente: se parte siempre de cero para que un run interrumpido no
  // deje la suite con documentos a medias.
  await limpiar()

  const { docs: medios } = await payload.find({
    collection: 'media',
    limit: 1,
    depth: 0,
    where: { mimeType: { like: 'image/' } },
  })

  const foto = medios[0]?.id
  if (!foto) {
    throw new Error(
      'No hay ninguna imagen en la coleccion media: los fixtures no pueden crearse ' +
        'porque foto y portada son campos obligatorios. Corre "npm run migrate:wp" primero.',
    )
  }

  for (const [i, p] of PLATOS.entries()) {
    await payload.create({
      collection: 'platos',
      data: {
        ...p,
        foto,
        descripcion: AVISO,
        destacado: false,
        // Solo el primero lleva galeria: asi la ficha ejercita tanto el
        // camino con galeria como el camino sin ella, en vez de que los
        // cuatro platos prueben lo mismo.
        ...(i === 0 ? { galeria: [foto, foto] } : {}),
      },
    })
  }

  for (const t of TORTAS) {
    await payload.create({
      collection: 'tortas',
      data: { ...t, foto, descripcion: AVISO, destacado: false },
    })
  }

  for (const e of EVENTOS) {
    await payload.create({
      collection: 'eventos',
      data: { ...e, portada: foto, descripcion: AVISO },
    })
  }
}

// Ejecucion directa desde la linea de comandos.
if (process.argv[1]?.includes('fixtures-e2e')) {
  const accion = process.argv[2]
  const fn = accion === 'limpiar' ? limpiar : accion === 'sembrar' ? sembrar : undefined

  if (!fn) {
    console.error('Uso: fixtures-e2e.ts sembrar|limpiar')
    process.exit(1)
  }

  void fn().then(() => {
    console.log(`fixtures: ${accion} ok`)
    process.exit(0)
  })
}
