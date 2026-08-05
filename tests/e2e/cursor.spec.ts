import { test, expect } from '@playwright/test'

test('el cursor propio se activa en escritorio', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-cursor', 'on')
})

test('el cursor muestra una etiqueta al pasar sobre una tarjeta', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  await expect(page.locator('.cursor')).toHaveAttribute('data-etiqueta', '')

  // Se centra la seccion antes de posar el puntero: arriba de todo el hero
  // esta fijado por encima y taparia la tarjeta, asi que el pointerover
  // caeria sobre el hero y no sobre ella.
  await page.evaluate(() => {
    const el = document.querySelector('section[data-seccion="tarjetas"]')!
    const r = el.getBoundingClientRect()
    window.scrollTo(0, window.scrollY + r.top + r.height / 2 - window.innerHeight / 2)
  })

  const tarjeta = page.locator('[data-tarjeta]').first()
  await tarjeta.hover()
  await expect(page.locator('.cursor')).toHaveAttribute('data-etiqueta', 'Ver más', {
    timeout: 15_000,
  })
})

test('el cursor del sistema NO se oculta', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  // Ocultarlo deja sin referencia a quien tenga baja vision o dificultades
  // de motricidad, y no aporta nada que el cursor propio no de igual.
  const cursor = await page.evaluate(() => getComputedStyle(document.body).cursor)
  expect(cursor).not.toBe('none')
})

test('el cursor propio NO reemplaza el foco de teclado', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const contorno = await page.evaluate(() => {
    const a = document.activeElement as HTMLElement
    return a ? getComputedStyle(a).outlineStyle : 'none'
  })
  expect(contorno).not.toBe('none')
})

test('el cursor propio queda fuera del arbol de accesibilidad', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  // Es puramente decorativo: la tarjeta ya es un enlace con texto propio.
  await expect(page.locator('.cursor')).toHaveAttribute('aria-hidden', 'true')
})

test.describe('con reduced-motion', () => {
  test('el cursor propio queda apagado', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-cursor', 'off')
    await ctx.close()
  })
})
