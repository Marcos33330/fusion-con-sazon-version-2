import { test, expect } from '@playwright/test'

test('hay un filtro por cocina mas el de todo', async ({ page }) => {
  await page.goto('/catering')
  const grupo = page.getByRole('group', { name: /cocina/i })
  await expect(grupo.getByRole('button')).toHaveCount(4)
  for (const t of ['Todo', 'Venezolana', 'Uruguaya', 'Internacional']) {
    await expect(grupo.getByRole('button', { name: t })).toBeVisible()
  }
})

test('el filtro arranca en todo y lo declara', async ({ page }) => {
  await page.goto('/catering')
  await expect(page.locator('[data-filtro]')).toHaveAttribute('data-filtro', 'todo')
  await expect(page.getByRole('button', { name: 'Todo' })).toHaveAttribute('aria-pressed', 'true')
})

test('filtrar por una cocina deja solo esos platos', async ({ page }) => {
  await page.goto('/catering')
  await page.getByRole('button', { name: 'Venezolana' }).click()

  await expect(page.locator('[data-filtro]')).toHaveAttribute('data-filtro', 'venezolana')

  const visibles = page.locator('[data-item]:not([hidden])')
  await expect(visibles).toHaveCount(2)

  const cocinas = await visibles.evaluateAll((els) =>
    els.map((e) => e.getAttribute('data-cocina')),
  )
  expect(new Set(cocinas)).toEqual(new Set(['venezolana']))
})

test('lo filtrado sale del arbol de accesibilidad, no solo de la vista', async ({ page }) => {
  await page.goto('/catering')
  await page.getByRole('button', { name: 'Uruguaya' }).click()

  // Ocultar con opacidad dejaria los platos anunciables por un lector de
  // pantalla aunque no se vean: el filtro mentiria.
  const ocultos = page.locator('[data-item][hidden]')
  await expect(ocultos.first()).toBeHidden()
})

test('una cocina sin platos muestra el estado vacio', async ({ page }) => {
  await page.goto('/catering')
  await page.getByRole('button', { name: 'Internacional' }).click()

  await expect(page.locator('[data-item]:not([hidden])')).toHaveCount(0)
  await expect(page.locator('[data-vacio]')).toBeVisible()
})

test('volver a todo devuelve el catalogo entero', async ({ page }) => {
  await page.goto('/catering')
  const total = await page.locator('[data-item]').count()

  await page.getByRole('button', { name: 'Uruguaya' }).click()
  await expect(page.locator('[data-item]:not([hidden])')).toHaveCount(2)

  await page.getByRole('button', { name: 'Todo' }).click()
  await expect(page.locator('[data-item]:not([hidden])')).toHaveCount(total)
})

test('los filtros se manejan por teclado', async ({ page }) => {
  await page.goto('/catering')
  await page.getByRole('button', { name: 'Venezolana' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-filtro]')).toHaveAttribute('data-filtro', 'venezolana')
})

test.describe('con reduced-motion', () => {
  test('el filtro funciona igual, sin animar', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/catering')

    // Comprobacion de que la emulacion llego: test.use({ reducedMotion })
    // NO la aplica en Playwright 1.62 con esta configuracion, y sin esto
    // un fallo silencioso pasaria por verde.
    const reducido = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    )
    expect(reducido, 'la emulacion de reduced-motion no llego').toBe(true)

    await page.getByRole('button', { name: 'Venezolana' }).click()
    await expect(page.locator('[data-item]:not([hidden])')).toHaveCount(2)
    await ctx.close()
  })
})
