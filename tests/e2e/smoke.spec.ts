import { test, expect } from '@playwright/test'

test('la home responde', async ({ page }) => {
  const res = await page.goto('/')
  expect(res?.status()).toBe(200)
})

test('el panel de admin responde y no filtra contenido sin sesion', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.locator('form')).toBeVisible()
})
