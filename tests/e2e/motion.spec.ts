import { test, expect } from '@playwright/test'

test('los reveals aparecen recien al llegar a ellos', async ({ page }) => {
  await page.goto('/')
  const primero = page.locator('[data-reveal]').first()

  // Antes de scrollear debe seguir pendiente: si ya estuviera listo, el
  // reveal se estaria disparando sin que nadie lo haya visto y no serviria
  // de nada.
  await expect(primero).toHaveAttribute('data-reveal', 'pendiente')

  await primero.scrollIntoViewIfNeeded()
  await expect(primero).toHaveAttribute('data-reveal', 'listo')

  const opacidad = await primero.evaluate((e) => parseFloat(getComputedStyle(e).opacity))
  expect(opacidad).toBeGreaterThan(0.99)
})

test('los titulares se parten en lineas', async ({ page }) => {
  await page.goto('/')
  const titular = page.locator('[data-split]').first()

  await titular.scrollIntoViewIfNeeded()
  await expect(titular).toHaveAttribute('data-split', 'listo')

  const lineas = await page.locator('[data-split] .linea').count()
  expect(lineas, 'SplitText no partio el titular').toBeGreaterThan(0)
})

test('el parallax se activa en escritorio', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.locator('[data-parallax]').first()).toHaveAttribute('data-parallax', 'on')
})

test.describe('con reduced-motion', () => {
  test('nada queda invisible ni desplazado', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')

    // El riesgo real de animar por scroll: si el movimiento se apaga pero el
    // estado inicial queda puesto, el contenido se vuelve invisible.
    await expect(page.locator('[data-reveal]').first()).toHaveAttribute('data-reveal', 'listo')

    const invisibles = await page.evaluate(
      () =>
        [...document.querySelectorAll('[data-reveal], [data-split]')].filter((e) => {
          const s = getComputedStyle(e)
          return parseFloat(s.opacity) < 0.99 || s.visibility === 'hidden'
        }).length,
    )
    expect(invisibles, 'hay contenido invisible bajo reduced-motion').toBe(0)

    await expect(page.locator('[data-parallax]').first()).toHaveAttribute('data-parallax', 'off')
    await ctx.close()
  })
})
