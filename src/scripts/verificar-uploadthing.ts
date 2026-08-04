/**
 * Verificacion de un solo uso: sube una imagen real a UploadThing a traves
 * de Payload, comprueba que la sirve publicamente y la borra.
 *
 * Se ejecuta a mano; no forma parte de la suite.
 *   node --env-file=.env --import tsx src/scripts/verificar-uploadthing.ts
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import sharp from 'sharp'

async function main() {
  const payload = await getPayload({ config })

  console.log('Generando imagen de prueba...')
  const data = await sharp({
    create: { width: 2400, height: 1600, channels: 3, background: '#33180A' },
  })
    .jpeg()
    .toBuffer()

  console.log('Subiendo a UploadThing...')
  const doc = await payload.create({
    collection: 'media',
    data: { alt: 'Imagen de prueba de la verificacion de almacenamiento' },
    file: {
      data,
      name: `prueba-almacenamiento-${Date.now()}.jpg`,
      mimetype: 'image/jpeg',
      size: data.byteLength,
    },
  })

  const d = doc as unknown as Record<string, unknown>
  const url = String(d.url ?? '')
  const tamanos = Object.keys((d.sizes as Record<string, unknown>) ?? {}).sort()

  console.log('\nResultado:')
  console.log('  url:', url)
  console.log('  filename:', d.filename)
  console.log('  tamanos derivados:', tamanos.join(', ') || '(ninguno)')
  console.log(
    '  campos del documento:',
    Object.keys(d)
      .filter((k) => !['alt', 'id', 'createdAt', 'updatedAt'].includes(k))
      .join(', '),
  )

  // Payload puede servir a traves de su propia ruta y redirigir al almacen.
  // Se sigue la redireccion para ver donde termina el archivo.
  const absoluta = url.startsWith('http') ? url : `http://localhost:3000${url}`
  let publica = false
  let destino = ''
  try {
    const res = await fetch(absoluta, { redirect: 'follow' })
    publica = res.ok
    destino = res.url
    console.log(`  lectura publica: ${res.status} ${res.ok ? 'OK' : 'FALLA'}`)
    console.log('  servida finalmente desde:', destino)
    console.log('  content-type:', res.headers.get('content-type'))
  } catch (e) {
    console.log('  no se pudo leer:', (e as Error).message)
  }

  // Payload sirve por su propia ruta y hace de intermediario, asi que el
  // dominio de UploadThing NO aparece en la url. La prueba de que el archivo
  // vive alla es el campo _key, que solo escribe el adaptador de almacenamiento.
  const key = String(d._key ?? '')
  const enUploadthing = key.length > 0
  console.log('  _key de UploadThing:', key || '(ausente — quedo en disco local)')

  // Comprobacion directa contra el CDN, sin pasar por Payload.
  let directaOk = false
  if (key) {
    const appId = JSON.parse(
      Buffer.from(process.env.UPLOADTHING_TOKEN ?? '', 'base64').toString('utf8'),
    ).appId
    const directa = `https://${appId}.ufs.sh/f/${key}`
    const res = await fetch(directa)
    directaOk = res.ok
    console.log(`  lectura directa del CDN: ${res.status} ${res.ok ? 'OK' : 'FALLA'}`)
    if (!res.ok) console.log('    (si da 403 falta acl: public-read en la config)')
  }

  console.log('\nLimpiando...')
  await payload.delete({ collection: 'media', id: doc.id })

  const ok = enUploadthing && publica && directaOk && tamanos.length === 3
  console.log(ok ? '\nVERIFICACION OK' : '\nVERIFICACION FALLIDA')
  process.exit(ok ? 0 : 1)
}

void main()
