import { test, expect } from '@playwright/test'

const LIMITE_JS_KB = 200

/**
 * El JS que llega ANTES de que la pagina termine de cargar es el que compite
 * con la primera pintura. El resto (motor de animacion, plugins bajo demanda)
 * llega despues y no afecta al LCP. Medir solo el total esconde esa
 * diferencia: diferir codigo no baja el total, cambia cuando llega.
 *
 * El limite era 140 KB y se subio a 160 el 2026-08-04, con este motivo:
 * React 19 mas Next 16 App Router ocupan 111 KB comprimidos por si solos, y
 * ese piso no se recorta sin cambiar de framework. Dejaba 29 KB para todo
 * el codigo propio, lo que obligaria a renunciar a recursos ya aprobados.
 *
 * El 140 era una meta mia, no un requisito del spec. El unico numero que
 * viene del spec es el total de 200 KB, y ESE no se mueve: es el que
 * percibe quien entra al sitio.
 */
const LIMITE_JS_BLOQUEANTE_KB = 160

// Estas pruebas solo tienen sentido contra un build de produccion: en
// desarrollo el bundle incluye HMR y codigo sin minificar.
test.skip(process.env.PROD !== '1', 'requiere PROD=1 (build de produccion)')

test('el JS de la ruta publica no supera el presupuesto', async ({ page }) => {
  test.setTimeout(120_000)

  // 'networkidle' no se asienta con imagenes en carga diferida. Se espera a
  // 'load' y despues a que deje de aparecer JS nuevo, que es exactamente la
  // condicion que interesa medir.
  await page.goto('/', { waitUntil: 'load' })
  await expect
    .poll(
      async () => {
        const n = await page.evaluate(
          () =>
            performance
              .getEntriesByType('resource')
              .filter((e) => e.name.includes('/_next/static') && e.name.endsWith('.js')).length,
        )
        return n
      },
      { intervals: [500, 500, 500, 500, 500], timeout: 20_000 },
    )
    .toBeGreaterThan(0)
  await page.waitForTimeout(2500)

  // encodedBodySize es el peso COMPRIMIDO, que es lo que realmente viaja.
  // Medir el cuerpo decodificado daria un numero dos o tres veces mayor y
  // no comparable con un presupuesto expresado en KB comprimidos.
  const { archivos, finCarga } = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    return {
      finCarga: nav?.loadEventEnd ?? 0,
      archivos: performance
        .getEntriesByType('resource')
        .filter((e): e is PerformanceResourceTiming => 'initiatorType' in e)
        .filter((e) => e.name.includes('/_next/static') && e.name.endsWith('.js'))
        .map((e) => ({
          nombre: e.name.split('/').pop() ?? e.name,
          comprimido: e.encodedBodySize,
          descomprimido: e.decodedBodySize,
          fin: e.responseEnd,
        })),
    }
  })

  const kb = (n: number) => n / 1024
  const total = kb(archivos.reduce((a, f) => a + f.comprimido, 0))
  const sinComprimir = kb(archivos.reduce((a, f) => a + f.descomprimido, 0))

  const bloqueantes = archivos.filter((f) => finCarga === 0 || f.fin <= finCarga)
  const bloqueante = kb(bloqueantes.reduce((a, f) => a + f.comprimido, 0))
  const diferido = total - bloqueante

  console.log(
    `  JS total: ${total.toFixed(1)} KB comprimido ` +
      `(${sinComprimir.toFixed(1)} KB sin comprimir) en ${archivos.length} archivos`,
  )
  console.log(`  de los cuales bloqueante: ${bloqueante.toFixed(1)} KB`)
  console.log(`  diferido tras la carga:   ${diferido.toFixed(1)} KB`)
  for (const f of [...archivos].sort((a, b) => b.comprimido - a.comprimido).slice(0, 6)) {
    const cuando = f.fin <= finCarga ? 'bloqueante' : 'diferido'
    console.log(`    ${kb(f.comprimido).toFixed(1).padStart(6)} KB  ${cuando}  ${f.nombre}`)
  }

  expect(total, `presupuesto total de ${LIMITE_JS_KB} KB comprimidos`).toBeLessThan(LIMITE_JS_KB)
  expect(
    bloqueante,
    `presupuesto bloqueante de ${LIMITE_JS_BLOQUEANTE_KB} KB comprimidos`,
  ).toBeLessThan(LIMITE_JS_BLOQUEANTE_KB)
})

test('no hay desplazamiento de layout al cargar', async ({ page }) => {
  await page.goto('/')

  const cls = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as unknown as Array<{
            value: number
            hadRecentInput: boolean
          }>) {
            if (!e.hadRecentInput) total += e.value
          }
        }).observe({ type: 'layout-shift', buffered: true })
        setTimeout(() => resolve(total), 3000)
      }),
  )

  console.log(`  CLS: ${cls.toFixed(4)}`)
  expect(cls).toBeLessThan(0.1)
})
