import { execFileSync } from 'node:child_process'

/**
 * Deja la base como estaba. Si esto no corre —por ejemplo si se interrumpe
 * la suite a mano— la siembra de la proxima ejecucion limpia primero, asi
 * que los fixtures nunca se acumulan.
 *
 * Igual que global-setup.ts: se dispara como proceso aparte ("npm run
 * fixtures:limpiar") en vez de importar limpiar() directo, porque el
 * cargador TS de Playwright no resuelve la subruta sin extension
 * "next/cache" que arrastra @payload-config en cadena.
 */
export default async function globalTeardown() {
  // shell:true es necesario en Windows (npm es un .cmd; spawnSync directo
  // da EINVAL). El comando va entero como "file" y sin args, asi Node no
  // interpola argumentos sin escapar y no emite el aviso DEP0190.
  execFileSync('npm run fixtures:limpiar', [], { stdio: 'inherit', shell: true })
  console.log('  fixtures borrados')
}
