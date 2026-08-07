import { test, expect } from '@playwright/test'

test('la ruta responde y tiene un solo h1', async ({ page }) => {
  const res = await page.goto('/tortas-y-postres')
  expect(res?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveCount(1)
})

test('lista las tortas publicadas', async ({ page }) => {
  await page.goto('/tortas-y-postres')
  const res = await page.request.get('/api/tortas?limit=200&depth=0')
  const { totalDocs } = await res.json()
  await expect(page.locator('[data-item]')).toHaveCount(totalDocs)
})

test('cada tarjeta lleva a su ficha', async ({ page }) => {
  await page.goto('/tortas-y-postres')
  const hrefs = await page
    .locator('[data-item] a')
    .evaluateAll((els) => els.map((e) => e.getAttribute('href')))

  expect(hrefs.length).toBeGreaterThan(0)
  for (const h of hrefs) expect(h).toMatch(/^\/tortas-y-postres\/[^/]+$/)
})

test('NO hay filtros por cocina', async ({ page }) => {
  await page.goto('/tortas-y-postres')
  // Las tortas no se clasifican por cocina y la coleccion no tiene el
  // campo. Un filtro aca seria copiar /catering sin leerlo.
  await expect(page.getByRole('group', { name: /cocina/i })).toHaveCount(0)
})

test('las tarjetas no declaran cocina', async ({ page }) => {
  await page.goto('/tortas-y-postres')
  expect(await page.locator('[data-item][data-cocina]').count()).toBe(0)
})

test('tambien es una grilla vertical en escritorio', async ({ page }) => {
  // La pista horizontal se retiro el 2026-08-06 (ver galeria.spec.ts): un
  // mouse comun no podia moverla. La carta es grilla vertical a cualquier
  // ancho, aca tambien.
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/tortas-y-postres')
  const desborde = await page
    .locator('.carta-lista')
    .evaluate((e) => getComputedStyle(e).overflowX)
  expect(desborde).toBe('visible')
})

test('se lee con JavaScript desactivado y sin formularios', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/tortas-y-postres')

  expect(await page.locator('[data-item]').count()).toBeGreaterThan(0)
  expect(await page.locator('form, input, textarea').count()).toBe(0)
  await ctx.close()
})
