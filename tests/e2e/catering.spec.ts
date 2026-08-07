import { test, expect } from '@playwright/test'

test('la ruta responde y tiene un solo h1', async ({ page }) => {
  const res = await page.goto('/catering')
  expect(res?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveCount(1)
})

test('lista los platos publicados', async ({ page }) => {
  await page.goto('/catering')
  // Cuatro fixtures. La cuenta no se fija a un numero magico: se compara
  // contra lo que responde la API, asi la prueba sigue valiendo cuando
  // Herminia y Oscar carguen platos reales.
  const res = await page.request.get('/api/platos?limit=200&depth=0')
  const { totalDocs } = await res.json()
  await expect(page.locator('[data-item]')).toHaveCount(totalDocs)
})

test('cada tarjeta lleva a su ficha', async ({ page }) => {
  await page.goto('/catering')
  const hrefs = await page
    .locator('[data-item] a')
    .evaluateAll((els) => els.map((e) => e.getAttribute('href')))

  expect(hrefs.length).toBeGreaterThan(0)
  for (const h of hrefs) expect(h).toMatch(/^\/catering\/[^/]+$/)
})

test('cada tarjeta declara su cocina', async ({ page }) => {
  await page.goto('/catering')
  const cocinas = await page
    .locator('[data-item]')
    .evaluateAll((els) => els.map((e) => e.getAttribute('data-cocina')))

  // Sin esta guarda la prueba pasa sin ejecutar una sola asercion cuando no
  // se renderiza ninguna tarjeta: el bucle no entra y el fallo real —que no
  // hay carta— se lee como verde.
  expect(cocinas.length).toBeGreaterThan(0)

  for (const c of cocinas) {
    expect(['venezolana', 'uruguaya', 'internacional']).toContain(c)
  }
})

test('las fotos declaran proporcion, para no mover el layout', async ({ page }) => {
  await page.goto('/catering')
  const sinProporcion = await page.locator('[data-item] img').evaluateAll((els) =>
    els.filter((e) => {
      const img = e as HTMLImageElement
      return !img.getAttribute('width') || !img.getAttribute('height')
    }).length,
  )
  expect(sinProporcion, 'hay imagenes sin width/height').toBe(0)
})

test('el listado se lee con JavaScript desactivado', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/catering')

  // Sin JS no hay filtros funcionando, pero el catalogo entero tiene que
  // estar ahi: es lo que ve un buscador y quien navega con JS bloqueado.
  expect(await page.locator('[data-item]').count()).toBeGreaterThan(0)
  await ctx.close()
})

test('no hay formularios', async ({ page }) => {
  await page.goto('/catering')
  expect(await page.locator('form, input, textarea').count()).toBe(0)
})
