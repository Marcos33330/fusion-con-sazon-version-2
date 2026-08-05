import { test, expect } from '@playwright/test'

test('la ruta responde', async ({ page }) => {
  const res = await page.goto('/nosotros')
  expect(res?.status()).toBe(200)
})

test('hay exactamente un h1 y nombra a la pareja', async ({ page }) => {
  await page.goto('/nosotros')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('main')).toContainText('Herminia')
  await expect(page.locator('main')).toContainText('Oscar')
})

test('el texto sale de la coleccion paginas, no del codigo', async ({ page, request }) => {
  const res = await request.get('/api/paginas?where[slug][equals]=nosotros&depth=0')
  const { docs } = await res.json()
  expect(docs.length, 'falta la pagina "nosotros" en la base').toBe(1)

  await page.goto('/nosotros')
  // Se compara con el titulo del documento, no con una frase escrita a
  // mano: si alguien edita el texto desde el panel, la prueba lo sigue.
  await expect(page.locator('h1')).toContainText(docs[0].titulo.split(',')[0])
})

test('el contenido llega renderizado en el servidor', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/nosotros')

  const texto = (await page.locator('main').innerText()).trim()
  expect(texto.length, 'el contenido no se renderizo en el servidor').toBeGreaterThan(400)
  await ctx.close()
})

test('la ruta declara su titulo para buscadores', async ({ page }) => {
  await page.goto('/nosotros')
  await expect(page).toHaveTitle(/Nosotros/i)
})

test('no hay formularios', async ({ page }) => {
  await page.goto('/nosotros')
  expect(await page.locator('form, input, textarea').count()).toBe(0)
})
