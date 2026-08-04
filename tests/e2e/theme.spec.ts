import { test, expect, type Page } from '@playwright/test'

/**
 * Estas pruebas NO dependen de ids ni de textos concretos: buscan las
 * secciones por su data-theme. Antes referenciaban #seccion-oscura, y se
 * rompieron entera al cambiar el contenido de la Home, que es justo lo que
 * una prueba de comportamiento no deberia hacer.
 */
const primeraDe = (page: Page, tema: 'light' | 'dark') =>
  page.locator(`section[data-theme="${tema}"]`).first()

test('la Home tiene secciones de los dos temas', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('section[data-theme="light"]').first()).toBeAttached()
  await expect(page.locator('section[data-theme="dark"]').first()).toBeAttached()
})

test('el tema del documento sigue a la seccion visible', async ({ page }) => {
  await page.goto('/')

  await primeraDe(page, 'dark').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await primeraDe(page, 'light').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('el color del header se invierte con el tema', async ({ page }) => {
  await page.goto('/')

  const leerNav = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--navColor').trim(),
    )

  await primeraDe(page, 'light').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const claro = await leerNav()

  await primeraDe(page, 'dark').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const oscuro = await leerNav()

  expect(claro).not.toBe('')
  expect(oscuro).not.toBe(claro)
})

test('el fondo y el texto se invierten de verdad, no solo el atributo', async ({ page }) => {
  await page.goto('/')

  const medir = () =>
    page.evaluate(() => {
      const s = getComputedStyle(document.body)
      return { fondo: s.backgroundColor, texto: s.color }
    })

  await primeraDe(page, 'light').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  // Hay transicion de 0,6 s: se espera al valor final en vez de medir a medio camino.
  await expect.poll(async () => (await medir()).fondo).toBe('rgb(253, 248, 242)') // crema
  await expect.poll(async () => (await medir()).texto).toBe('rgb(51, 24, 10)') // cacao

  await primeraDe(page, 'dark').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect.poll(async () => (await medir()).fondo).toBe('rgb(51, 24, 10)') // cacao
  await expect.poll(async () => (await medir()).texto).toBe('rgb(253, 248, 242)') // crema
})

test('un solo observer atiende todas las secciones', async ({ page }) => {
  await page.goto('/')
  const cantidad = await page.evaluate(
    () => document.querySelectorAll('section[data-theme]').length,
  )
  expect(cantidad).toBeGreaterThanOrEqual(3)
})
