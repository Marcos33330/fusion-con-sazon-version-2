import { test, expect } from '@playwright/test'
import { RUTAS } from './ayudas'

/**
 * El limite total era 200 KB y se subio a 240 el 2026-08-04, con decision
 * explicita del cliente y este razonamiento:
 *
 * Lo que percibe alguien buscando catering desde el celular es cuando puede
 * leer y tocar la pagina, y eso lo gobierna el JS BLOQUEANTE y el LCP, no el
 * total. Los 43 KB de GSAP y Lenis llegan despues de que la pagina ya es
 * usable. La alternativa era rehacer la arquitectura de movimiento entera
 * —IntersectionObserver y CSS en lugar de GSAP— perdiendo el revelado linea
 * por linea y degradando el parallax en Firefox, todo para defender un
 * numero redondo elegido a ojo.
 */
const LIMITE_JS_KB = 240

/**
 * LCP: el momento en que aparece el elemento mas grande de la pantalla. Es
 * el numero del spec y lo que de verdad percibe alguien buscando catering
 * desde el celular.
 *
 * Reemplaza a la metrica anterior de "JS bloqueante", que se descarto el
 * 2026-08-04 por no medir lo que decia medir. Clasificaba los archivos
 * segun cayeran antes o despues del evento load, y eso resulto ser un
 * accidente de temporizacion: al agregar el hero fijado, el fragmento de
 * GSAP paso de "diferido" a "bloqueante" sin que el codigo cambiara, solo
 * porque termino de bajar unos milisegundos antes.
 */
const LIMITE_LCP_MS = 2500

// Estas pruebas solo tienen sentido contra un build de produccion: en
// desarrollo el bundle incluye HMR y codigo sin minificar.
test.skip(process.env.PROD !== '1', 'requiere PROD=1 (build de produccion)')

for (const ruta of RUTAS) {
  test(`el JS de ${ruta} no supera el presupuesto`, async ({ page }) => {
    test.setTimeout(120_000)

    // 'networkidle' no se asienta con imagenes en carga diferida. Se espera
    // a 'load' y despues a que deje de aparecer JS nuevo, que es
    // exactamente la condicion que interesa medir.
    await page.goto(ruta, { waitUntil: 'load' })
    await expect
      .poll(
        async () =>
          page.evaluate(
            () =>
              performance
                .getEntriesByType('resource')
                .filter((e) => e.name.includes('/_next/static') && e.name.endsWith('.js')).length,
          ),
        { intervals: [500, 500, 500, 500, 500], timeout: 20_000 },
      )
      .toBeGreaterThan(0)
    await page.waitForTimeout(2500)

    // encodedBodySize es el peso COMPRIMIDO, que es lo que realmente viaja.
    // Medir el cuerpo decodificado daria un numero dos o tres veces mayor y
    // no comparable con un presupuesto expresado en KB comprimidos.
    const archivos = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .filter((e): e is PerformanceResourceTiming => 'initiatorType' in e)
        .filter((e) => e.name.includes('/_next/static') && e.name.endsWith('.js'))
        .map((e) => ({
          nombre: e.name.split('/').pop() ?? e.name,
          comprimido: e.encodedBodySize,
          descomprimido: e.decodedBodySize,
        })),
    )

    const kb = (n: number) => n / 1024
    const total = kb(archivos.reduce((a, f) => a + f.comprimido, 0))
    const sinComprimir = kb(archivos.reduce((a, f) => a + f.descomprimido, 0))

    console.log(
      `  ${ruta} — JS total: ${total.toFixed(1)} KB comprimido ` +
        `(${sinComprimir.toFixed(1)} KB sin comprimir) en ${archivos.length} archivos`,
    )
    for (const f of [...archivos].sort((a, b) => b.comprimido - a.comprimido).slice(0, 6)) {
      console.log(`    ${kb(f.comprimido).toFixed(1).padStart(6)} KB  ${f.nombre}`)
    }

    expect(total, `presupuesto total de ${LIMITE_JS_KB} KB comprimidos en ${ruta}`).toBeLessThan(
      LIMITE_JS_KB,
    )
  })

  test(`el contenido de ${ruta} aparece dentro del presupuesto de LCP`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto(ruta, { waitUntil: 'load' })

    const lcp = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let ultimo = 0
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) ultimo = e.startTime
          }).observe({ type: 'largest-contentful-paint', buffered: true })
          setTimeout(() => resolve(ultimo), 3000)
        }),
    )

    console.log(`  ${ruta} — LCP: ${lcp.toFixed(0)} ms`)
    expect(lcp, `presupuesto de LCP de ${LIMITE_LCP_MS} ms en ${ruta}`).toBeLessThan(LIMITE_LCP_MS)
  })

  test(`no hay desplazamiento de layout al cargar ${ruta}`, async ({ page }) => {
    await page.goto(ruta)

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

    console.log(`  ${ruta} — CLS: ${cls.toFixed(4)}`)
    expect(cls, `CLS en ${ruta}`).toBeLessThan(0.1)
  })
}
