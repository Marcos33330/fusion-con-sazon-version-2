import { test, expect } from '@playwright/test'

test('la ruta responde y tiene un solo h1', async ({ page }) => {
  const res = await page.goto('/contacto')
  expect(res?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveCount(1)
})

test('NO hay formularios de ningun tipo', async ({ page }) => {
  await page.goto('/contacto')
  // Decision explicita del cliente. Es la ruta donde mas tienta ponerlo.
  expect(await page.locator('form, input, textarea, select').count()).toBe(0)
})

test('el telefono se puede tocar desde el celular', async ({ page }) => {
  await page.goto('/contacto')
  await expect(page.locator('a[href="tel:+59891842491"]')).toBeVisible()
})

test('el enlace de WhatsApp va al numero correcto y sin texto precargado', async ({ page }) => {
  await page.goto('/contacto')
  const href = await page
    .locator('main a[href*="wa.me"]')
    .first()
    .getAttribute('href')

  expect(href).toBe('https://wa.me/59891842491')
  expect(href, 'el enlace lleva texto precargado').not.toContain('text=')
})

test('estan las dos redes del negocio', async ({ page }) => {
  await page.goto('/contacto')
  await expect(page.locator('main a[href*="instagram.com/fusionconsazon"]')).toBeVisible()
  await expect(page.locator('main a[href*="facebook.com/FusionconSazon"]')).toBeVisible()
})

test('la zona de cobertura esta declarada', async ({ page }) => {
  await page.goto('/contacto')
  await expect(page.locator('[data-cobertura]')).toContainText(/Montevideo/i)
})

test('el mapa es accesible y no bloquea la carga', async ({ page }) => {
  await page.goto('/contacto')
  const mapa = page.locator('[data-mapa] iframe')

  await expect(mapa).toHaveAttribute('loading', 'lazy')
  const titulo = await mapa.getAttribute('title')
  expect(titulo, 'el iframe del mapa no tiene title').toBeTruthy()
})

test('hay alternativa en texto si el mapa no carga', async ({ page }) => {
  await page.goto('/contacto')
  // El iframe es de terceros y puede estar bloqueado. La direccion tiene
  // que llegar igual.
  await expect(page.locator('[data-mapa] a')).toBeVisible()
})

test('se lee con JavaScript desactivado', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/contacto')

  await expect(page.locator('a[href="tel:+59891842491"]')).toBeVisible()
  await ctx.close()
})
