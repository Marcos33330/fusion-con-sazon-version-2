import { test, expect } from '@playwright/test'

test('hay exactamente tres tarjetas y llevan a las tres rutas', async ({ page }) => {
  await page.goto('/')
  const tarjetas = page.locator('[data-tarjeta]')
  await expect(tarjetas).toHaveCount(3)

  const destinos = await tarjetas.evaluateAll((els) =>
    els.map((e) => e.querySelector('a')?.getAttribute('href')),
  )
  expect(destinos.sort()).toEqual(['/catering', '/eventos', '/tortas-y-postres'])
})

test('la columna de la izquierda tiene el enlace de ver todo', async ({ page }) => {
  await page.goto('/')
  const panel = page.locator('[data-tarjetas-panel]')
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('link', { name: /ver toda la carta/i })).toHaveAttribute(
    'href',
    '/catering',
  )
})

test('la Home NO es una galeria de fotos sueltas', async ({ page }) => {
  await page.goto('/')
  // La Home invita a entrar; el muestrario vive en las rutas internas.
  const imagenes = await page.locator('main img').count()
  expect(imagenes, 'demasiadas imagenes para una puerta de entrada').toBeLessThanOrEqual(6)
})

test('en escritorio las tarjetas van desfasadas entre si', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const tops = await page
    .locator('[data-tarjeta]')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)))
  expect(new Set(tops).size, 'las tarjetas estan todas a la misma altura').toBeGreaterThan(1)
})

test('en movil las tarjetas se apilan sin desfase', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const margenes = await page
    .locator('[data-tarjeta]')
    .evaluateAll((els) => els.map((e) => getComputedStyle(e).marginTop))
  // En una columna angosta el desfase se lee como error de maquetado.
  expect(new Set(margenes).size).toBe(1)
})

test('cada tarjeta anuncia su destino con texto propio', async ({ page }) => {
  await page.goto('/')
  for (const t of ['Catering', 'Tortas y Postres', 'Eventos']) {
    await expect(page.locator('[data-tarjeta]').filter({ hasText: t })).toHaveCount(1)
  }
})
