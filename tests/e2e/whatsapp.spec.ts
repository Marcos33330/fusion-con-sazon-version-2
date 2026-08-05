import { test, expect } from '@playwright/test'

test('el boton flotante abre el chat sin texto precargado', async ({ page }) => {
  await page.goto('/')
  const boton = page.locator('[data-whatsapp]')
  await expect(boton).toBeVisible()

  const href = await boton.getAttribute('href')
  expect(href).toContain('wa.me/59891842491')
  // Sin mensaje precargado: fue una decision explicita del cliente.
  expect(href).not.toContain('text=')
})

test('el sitio no tiene formularios', async ({ page }) => {
  await page.goto('/')
  expect(await page.locator('form').count()).toBe(0)
  expect(await page.locator('input, textarea, select').count()).toBe(0)
})

test('el boton tiene nombre accesible', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-whatsapp]')).toHaveAttribute('aria-label', /whatsapp/i)
})

test('el boton sigue visible despues de scrollear', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => window.scrollTo(0, 3000))
  await expect(page.locator('[data-whatsapp]')).toBeVisible()
})
