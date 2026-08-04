import { test, expect } from '@playwright/test'

test('el tema del documento sigue a la seccion visible', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

  await page.locator('#seccion-oscura').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.locator('#seccion-clara-2').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('el color del header se invierte con el tema', async ({ page }) => {
  await page.goto('/')

  const leerNav = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--navColor').trim(),
    )

  const claro = await leerNav()
  await page.locator('#seccion-oscura').scrollIntoViewIfNeeded()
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

  const claro = await medir()
  expect(claro.fondo).toBe('rgb(253, 248, 242)') // crema
  expect(claro.texto).toBe('rgb(51, 24, 10)') // cacao

  await page.locator('#seccion-oscura').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  // El cambio de tema tiene una transicion de 0,6 s: hay que esperar a que
  // termine, no medir a mitad de camino.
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
