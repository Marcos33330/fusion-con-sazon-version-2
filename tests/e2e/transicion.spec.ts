import { test, expect } from '@playwright/test'

test('la cortina termina abierta y no tapa el contenido', async ({ page }) => {
  await page.goto('/catering')
  await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')

  // Una cortina que se queda puesta deja el sitio inutilizable. Es el
  // fallo mas caro posible de esta tarea, asi que se comprueba solo.
  const tapando = await page.evaluate(() => {
    const el = document.querySelector('[data-cortina]')
    if (!el) return false
    const cs = getComputedStyle(el)
    return cs.pointerEvents !== 'none' || parseFloat(cs.opacity) > 0.01
  })
  expect(tapando, 'la cortina quedo tapando la pagina').toBe(false)
})

test('navegar entre rutas la ejecuta y la termina', async ({ page }) => {
  // La navegacion por header nav solo existe desde 1100px (home.css); no
  // hay menu movil todavia. Mismo ajuste que header.spec.ts.
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.locator('header nav').getByRole('link', { name: 'Catering' }).click()

  await expect(page).toHaveURL(/\/catering$/)
  await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')
  await expect(page.locator('h1')).toBeVisible()
})

test('la cortina no roba el foco ni se anuncia', async ({ page }) => {
  await page.goto('/catering')
  const cortina = page.locator('[data-cortina]')
  if ((await cortina.count()) > 0) {
    await expect(cortina).toHaveAttribute('aria-hidden', 'true')
  }
})

test('el contenido queda utilizable despues de navegar', async ({ page }) => {
  // Mismo ajuste que arriba: el nav de header solo existe desde 1100px.
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.locator('header nav').getByRole('link', { name: 'Eventos' }).click()
  await expect(page).toHaveURL(/\/eventos$/)

  // Si la cortina siguiera capturando clics, esto no llegaria.
  await page.locator('header nav').getByRole('link', { name: 'Nosotros' }).click()
  await expect(page).toHaveURL(/\/nosotros$/)
})

test.describe('con reduced-motion', () => {
  test('no hay transicion en absoluto', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/catering')

    const reducido = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    )
    expect(reducido, 'la emulacion de reduced-motion no llego').toBe(true)

    await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')
    await expect(page.locator('h1')).toBeVisible()
    await ctx.close()
  })
})
