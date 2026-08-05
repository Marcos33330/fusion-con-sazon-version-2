import { test, expect } from '@playwright/test'

const RUTAS = ['Catering', 'Tortas y Postres', 'Eventos', 'Nosotros', 'Contacto']

test('el header muestra las cinco rutas', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const nav = page.locator('header nav')
  for (const t of RUTAS) {
    await expect(nav.getByRole('link', { name: t, exact: true })).toBeVisible()
  }
})

test('el header colapsa al hacer scroll y vuelve al subir', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-header', 'abierto')

  await page.evaluate(() => window.scrollTo(0, 1200))
  await expect(page.locator('html')).toHaveAttribute('data-header', 'colapsado')

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.locator('html')).toHaveAttribute('data-header', 'abierto')
})

test('el logotipo lleva al inicio', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.locator('header').getByRole('link', { name: /Fusión con Sazón/i }),
  ).toHaveAttribute('href', '/')
})

test('colapsar NO saca los enlaces del arbol de accesibilidad', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.evaluate(() => window.scrollTo(0, 1200))
  await expect(page.locator('html')).toHaveAttribute('data-header', 'colapsado')

  // Si al colapsar se desmontaran los enlaces, quien navega por teclado
  // quedaria sin poder moverse por el sitio.
  expect(await page.locator('header nav a').count()).toBe(RUTAS.length)
})

test('el header toma su color del tema de la seccion', async ({ page }) => {
  await page.goto('/')
  const color = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--navColor').trim(),
  )
  expect(color).not.toBe('')
})
