/**
 * Crea la cuenta de administrador del sitio. De un solo uso.
 *
 *   npm run crear:admin
 *
 * POR QUE EXISTE ESTE SCRIPT
 *
 * Payload permite el alta del PRIMER administrador aunque `create` este
 * restringido a usuarios autenticados: sin esa excepcion nadie podria
 * entrar nunca. El precio es que /admin muestra una pantalla de "crear
 * primer usuario" abierta a cualquiera que conozca la URL, hasta que
 * alguien la use. Desplegar el sitio con esa pantalla viva significa que
 * la cuenta se la lleva quien llegue primero.
 *
 * Este script cierra esa ventana antes de que exista: se corre una vez, al
 * desplegar, y desde entonces /admin pide login como cualquier panel.
 *
 * POR QUE LAS CREDENCIALES VAN EN .env Y NO EN EL CODIGO
 *
 * El repositorio esta en GitHub. Una contrasena escrita en un archivo
 * versionado queda en el historial de git para siempre, aunque despues se
 * borre del archivo: cualquiera con acceso al repo entra al panel. .env ya
 * esta en .gitignore y es donde viven DATABASE_URI y PAYLOAD_SECRET.
 *
 * En Vercel las mismas dos variables van en el panel de entorno del
 * proyecto, no en el codigo.
 */
import { readFileSync } from 'node:fs'
import { getPayload } from 'payload'
import config from '@payload-config'

/** Longitud minima. No es una politica de seguridad, es un piso. */
const MINIMO_CONTRASENA = 12

/**
 * Lee .env a mano por si el script se invoca sin --env-file. El comando de
 * package.json ya lo pasa, pero un script que crea al administrador del
 * sitio no deberia depender de como lo llamaron.
 */
function cargarEnv(): void {
  if (process.env.DATABASE_URI) return
  for (const linea of readFileSync('.env', 'utf8').split('\n')) {
    const m = linea.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (m) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, '')
  }
}

function salirCon(mensaje: string): never {
  console.error(`\n  ${mensaje}\n`)
  process.exit(1)
}

async function main() {
  cargarEnv()

  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  const nombre = process.env.ADMIN_NOMBRE

  if (!email || !password) {
    salirCon(
      'Faltan ADMIN_EMAIL y/o ADMIN_PASSWORD en .env.\n\n' +
        '  Agregalas ahi, no en el codigo:\n\n' +
        '    ADMIN_EMAIL=alguien@ejemplo.com\n' +
        '    ADMIN_PASSWORD=una-contrasena-larga-y-propia\n' +
        '    ADMIN_NOMBRE=Herminia            # opcional\n\n' +
        '  .env esta en .gitignore, asi que no sube al repositorio.',
    )
  }

  if (!email.includes('@')) {
    salirCon(`ADMIN_EMAIL no parece un correo: "${email}"`)
  }

  if (password.length < MINIMO_CONTRASENA) {
    salirCon(
      `ADMIN_PASSWORD tiene ${password.length} caracteres y el minimo es ${MINIMO_CONTRASENA}.\n\n` +
        '  Esta cuenta es la unica llave del panel donde viven las fotos y\n' +
        '  los textos del negocio. No hay recuperacion por correo configurada.',
    )
  }

  const payload = await getPayload({ config })

  // Si ya hay un administrador, este script NO toca nada. Crear un segundo
  // seria dar acceso de mas; pisar el existente seria dejar afuera a quien
  // ya lo estaba usando. Las dos cosas se resuelven desde el panel, por
  // alguien que ya entro.
  const { totalDocs } = await payload.count({ collection: 'users' })
  if (totalDocs > 0) {
    salirCon(
      `Ya existe ${totalDocs === 1 ? 'una cuenta' : `${totalDocs} cuentas`} de administrador.\n\n` +
        '  Este script solo crea la primera. Para agregar o cambiar cuentas,\n' +
        '  entra al panel en /admin y hacelo desde "Administradores".\n\n' +
        '  Si perdiste el acceso, hay que borrar el usuario en la base de\n' +
        '  datos a mano; no hay recuperacion por correo configurada.',
    )
  }

  await payload.create({
    collection: 'users',
    data: { email, password, ...(nombre ? { nombre } : {}) },
  })

  console.log(`\n  Cuenta de administrador creada para ${email}.`)
  console.log('  /admin ya no muestra la pantalla de alta: ahora pide login.')
  console.log('\n  Borra ADMIN_PASSWORD de .env: ya cumplio su funcion y no')
  console.log('  hace falta que siga escrita en ningun lado.\n')

  process.exit(0)
}

void main()
