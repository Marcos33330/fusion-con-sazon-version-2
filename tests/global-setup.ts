import type { FullConfig } from '@playwright/test'
import { execFileSync } from 'node:child_process'

/**
 * Precalienta TODAS las rutas publicas antes de que arranquen los workers.
 *
 * En modo desarrollo Next compila bajo demanda. Sin esto, los tres workers
 * piden la misma ruta en frio a la vez y todos esperan la misma compilacion,
 * desbordando el timeout. Una sola peticion secuencial previa lo evita.
 *
 * La fase 3 sumo cinco rutas y llevo la suite de 354 a 747 pruebas. Con solo
 * "/" y "/admin" precalentados, 24 pruebas fallaban por timeout en una
 * corrida completa y pasaban aisladas: lo que se agotaba era la primera
 * compilacion de las rutas nuevas, no el codigo.
 */
export default async function globalSetup(config: FullConfig) {
  const base = (config.projects[0]?.use?.baseURL as string) ?? 'http://localhost:3000'

  // Se dispara como proceso aparte (el mismo comando que "npm run
  // fixtures:sembrar") en vez de importar sembrar() directo: el cargador
  // TS de Playwright, a diferencia de tsx, no resuelve subrutas de paquete
  // sin extension como "next/cache" (las usa src/lib/revalidate.ts, que
  // los hooks de las colecciones importan en cadena). El binario node con
  // --env-file tambien evita la carrera con cargarEnv(): el .env ya esta
  // cargado antes de que se evalue @payload-config.
  // shell:true es necesario en Windows (npm es un .cmd; spawnSync directo
  // da EINVAL). El comando va entero como "file" y sin args, asi Node no
  // interpola argumentos sin escapar y no emite el aviso DEP0190.
  execFileSync('npm run fixtures:sembrar', [], { stdio: 'inherit', shell: true })
  console.log('  fixtures sembrados')

  const RUTAS_A_PRECALENTAR = [
    '/',
    '/nosotros',
    '/catering',
    '/tortas-y-postres',
    '/eventos',
    '/contacto',
    '/admin',
  ]

  for (const ruta of RUTAS_A_PRECALENTAR) {
    const inicio = Date.now()
    try {
      await fetch(`${base}${ruta}`, { signal: AbortSignal.timeout(180_000) })
      console.log(`  precalentado ${ruta} en ${((Date.now() - inicio) / 1000).toFixed(1)}s`)
    } catch (e) {
      console.warn(`  no se pudo precalentar ${ruta}:`, (e as Error).message)
    }
  }
}
