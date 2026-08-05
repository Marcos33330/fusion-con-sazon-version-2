import { test, expect } from '@playwright/test'

test('el hero abre en cacao', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('section[data-seccion="hero"]')).toHaveAttribute('data-theme', 'dark')
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
    .toBe('rgb(51, 24, 10)')
})

test('el titular esta partido en dos bloques', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-hero-izq]')).toContainText('Fusión')
  await expect(page.locator('[data-hero-der]')).toContainText('Sazón')
})

test('la palabra acentuada lleva el degradado de marca', async ({ page }) => {
  await page.goto('/')
  const fondo = await page
    .locator('section[data-seccion="hero"] .acento')
    .first()
    .evaluate((e) => getComputedStyle(e).backgroundImage)
  expect(fondo).toContain('gradient')
  expect(fondo, 'falta el ambar').toContain('248, 160, 16')
  expect(fondo, 'falta la frambuesa').toContain('232, 5, 65')
})

test('el hero se fija en escritorio', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.locator('[data-pin]')).toHaveAttribute('data-pin', 'on')
})

test.describe('con reduced-motion', () => {
  test('el hero no se fija', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')
    await expect(page.locator('[data-pin]')).toHaveAttribute('data-pin', 'off')
    await ctx.close()
  })
})
