import type { FullConfig } from '@playwright/test'

/**
 * Precalienta las rutas pesadas antes de que arranquen los workers.
 *
 * En modo desarrollo Next compila bajo demanda. Sin esto, los tres workers
 * piden /admin simultaneamente en frio y todos esperan la misma compilacion,
 * desbordando el timeout. Una sola peticion secuencial previa lo evita.
 */
export default async function globalSetup(config: FullConfig) {
  const base = (config.projects[0]?.use?.baseURL as string) ?? 'http://localhost:3000'

  for (const ruta of ['/', '/admin']) {
    const inicio = Date.now()
    try {
      await fetch(`${base}${ruta}`, { signal: AbortSignal.timeout(180_000) })
      console.log(`  precalentado ${ruta} en ${((Date.now() - inicio) / 1000).toFixed(1)}s`)
    } catch (e) {
      console.warn(`  no se pudo precalentar ${ruta}:`, (e as Error).message)
    }
  }
}
