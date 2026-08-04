import { test, expect } from '@playwright/test'

test('el smooth scroll esta activo por defecto', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-lenis', 'on')
})

// Nota: test.use({ reducedMotion }) no aplica la emulacion en Playwright
// 1.62.1 con esta configuracion de proyectos. Se crea el contexto a mano,
// que si la aplica y ademas deja explicito que se esta emulando.
test.describe('con reduced-motion', () => {
  test('la preferencia llega al navegador', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')
    const matches = await page.evaluate(
      () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    )
    expect(matches, 'la emulacion de reduced-motion no se aplico').toBe(true)
    await ctx.close()
  })

  test('el smooth scroll queda apagado', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-lenis', 'off')
    await ctx.close()
  })

  test('el scroll nativo sigue funcionando', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')
    await page.evaluate(() => {
      document.body.style.minHeight = '4000px'
      window.scrollTo(0, 1200)
    })
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
    await ctx.close()
  })
})
