import { test, expect } from '@playwright/test'

test('la home responde', async ({ page }) => {
  const res = await page.goto('/')
  expect(res?.status()).toBe(200)
})

test('el panel de admin responde y no filtra contenido sin sesion', async ({ page }) => {
  await page.goto('/admin')
  // El panel de Payload es pesado y en modo desarrollo se compila bajo demanda.
  // Con varios workers en paralelo esa primera compilacion supera holgadamente
  // el timeout por defecto de 5 s, asi que se le da margen real.
  await expect(page.locator('form')).toBeVisible({ timeout: 60_000 })
})
