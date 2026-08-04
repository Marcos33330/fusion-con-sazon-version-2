import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('la home no tiene violaciones de accesibilidad detectables', async ({ page }) => {
  await page.goto('/')
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()

  // Se listan los ids para que el fallo diga QUE se rompio, no solo cuantas.
  expect(violations.map((v) => `${v.id} (${v.nodes.length})`)).toEqual([])
})

test('el contenido se lee con JavaScript desactivado', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/')

  await expect(page.locator('h1')).toContainText('Fusión con Sazón')
  await expect(page.locator('main')).toContainText('Quiénes somos')
  await expect(page.locator('main')).toContainText('Eventos')

  await ctx.close()
})

test('la navegacion por teclado alcanza el contenido', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')

  const enfocado = await page.evaluate(() => ({
    tag: document.activeElement?.tagName,
    texto: document.activeElement?.textContent?.trim(),
  }))

  expect(enfocado.tag, 'el primer Tab no llego a ningun elemento').not.toBe('BODY')
})

test('el enlace de salto lleva al contenido principal', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')

  await expect(page.locator('main')).toBeFocused()
})

test('el idioma del documento esta declarado como espanol', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
})
