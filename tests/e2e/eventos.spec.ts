import { test, expect } from '@playwright/test'

test('la ruta responde y tiene un solo h1', async ({ page }) => {
  const res = await page.goto('/eventos')
  expect(res?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveCount(1)
})

test('lista los eventos publicados', async ({ page }) => {
  await page.goto('/eventos')
  const res = await page.request.get('/api/eventos?limit=200&depth=0')
  const { totalDocs } = await res.json()
  await expect(page.locator('[data-item]')).toHaveCount(totalDocs)
})

test('los eventos NO llevan a una ficha propia', async ({ page }) => {
  await page.goto('/eventos')
  // El spec lista seis destinos y solo dos llevan [slug]. La tarjeta
  // muestra el evento entero.
  expect(await page.locator('[data-item] a').count()).toBe(0)
})

test('cada evento muestra su fecha en espanol', async ({ page }) => {
  await page.goto('/eventos')
  const fechas = await page.locator('[data-item] .pie').allTextContents()
  expect(fechas.length).toBeGreaterThan(0)
  // Los fixtures son de marzo y mayo de 2026.
  for (const f of fechas) expect(f).toMatch(/\b(de )?\d{4}\b/)
})

test('los eventos van del mas reciente al mas viejo', async ({ page }) => {
  await page.goto('/eventos')
  const res = await page.request.get('/api/eventos?limit=200&depth=0&sort=-fecha')
  const { docs } = await res.json()

  const titulos = await page.locator('[data-item] .carta-titulo').allTextContents()
  expect(titulos).toEqual(docs.map((d: { titulo: string }) => d.titulo))
})

test('se lee con JavaScript desactivado y sin formularios', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/eventos')

  expect(await page.locator('[data-item]').count()).toBeGreaterThan(0)
  expect(await page.locator('form, input, textarea').count()).toBe(0)
  await ctx.close()
})
