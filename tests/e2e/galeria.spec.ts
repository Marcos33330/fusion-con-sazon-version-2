import { test, expect } from '@playwright/test'

test('en escritorio la carta se recorre en horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  const desborde = await page
    .locator('[data-pista]')
    .evaluate((e) => getComputedStyle(e).overflowX)
  expect(['auto', 'scroll']).toContain(desborde)
})

test('en movil la carta es una grilla vertical', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/catering')

  // El scroll horizontal en movil compite con el gesto natural de la
  // pagina y es hostil para lectores de pantalla.
  const desborde = await page
    .locator('[data-pista]')
    .evaluate((e) => getComputedStyle(e).overflowX)
  expect(desborde).toBe('visible')
})

test('el contador muestra la posicion y el total', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  const total = await page.locator('[data-item]').count()
  await expect(page.locator('[data-contador]')).toHaveText(
    `01 / ${String(total).padStart(2, '0')}`,
  )
})

test('el contador avanza al recorrer la pista', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  // Esperar a que la pista DESBORDE antes de scrollearla.
  //
  // Sin esto la prueba mide demasiado temprano: las fotos de las tarjetas
  // todavia no cargaron, los items flex no alcanzaron su ancho y scrollWidth
  // iguala a clientWidth. Asignar scrollLeft sobre un contenedor que no
  // desborda lo deja en 0, el listener no ve ningun cambio y el contador se
  // queda en 01 — y el fallo culpa al componente por una carrera de la
  // prueba. Medido: scrollWidth 1296 = clientWidth 1296 al llegar, y
  // recorrido 184 unos instantes despues.
  //
  // Esperar a data-lenis="on" no alcanza: Lenis monta mucho antes que las
  // imagenes. La condicion que hace falta es la del desborde, y es la que se
  // espera aca.
  await page.waitForFunction(() => {
    const pista = document.querySelector('[data-pista]')
    return !!pista && pista.scrollWidth > pista.clientWidth
  })

  await page.locator('[data-pista]').evaluate((e) => {
    e.scrollLeft = e.scrollWidth
  })

  const total = await page.locator('[data-item]').count()
  await expect(page.locator('[data-contador]')).toHaveText(
    `${String(total).padStart(2, '0')} / ${String(total).padStart(2, '0')}`,
  )
})

test('el contador refleja lo filtrado, no el total original', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  // Los fixtures siembran 4 platos, 2 venezolanos y 2 uruguayos: filtrar a
  // "Venezolana" deja 2 visibles. El contador debe mostrar ese numero, no
  // el de las 4 tarjetas originales que el filtro escondio con hidden.
  await page.getByRole('button', { name: 'Venezolana' }).click()

  await expect(page.locator('[data-item]:not([hidden])')).toHaveCount(2)
  await expect(page.locator('[data-contador]')).toHaveText('01 / 02')
})

test('el contador no se anuncia dos veces', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  // Es informacion visual redundante: la lista ya se recorre en orden.
  // Anunciarla en cada scroll seria ruido constante.
  await expect(page.locator('[data-contador]')).toHaveAttribute('aria-hidden', 'true')
})

test('la pista deja pasar el scroll nativo', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  // Lenis secuestra la rueda del documento. Sin data-lenis-prevent la
  // pista no se puede recorrer con trackpad ni con rueda horizontal.
  await expect(page.locator('[data-pista]')).toHaveAttribute('data-lenis-prevent', '')
})

test('el contador es prescindible sin JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 900 },
  })
  const page = await ctx.newPage()
  await page.goto('/catering')

  // Contar > 0 dejaria pasar una regresion que perdiera algunas tarjetas
  // (pero no todas) en el HTML de servidor. Los fixtures siembran 4
  // platos: sin JavaScript deben llegar los 4, sin filtro que los recorte.
  await expect(page.locator('[data-item]')).toHaveCount(4)
  await ctx.close()
})
