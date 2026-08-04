import { test, expect } from '@playwright/test'

test('Nosotros nombra a Herminia y Oscar', async ({ page }) => {
  await page.goto('/')
  const s = page.locator('section[data-seccion="nosotros"]')
  await expect(s).toContainText('Herminia')
  await expect(s).toContainText('Oscar')
})

test('Nosotros lleva foto de fondo y el retrato de la pareja', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-nosotros-fondo]')).toBeAttached()
  await expect(page.locator('[data-nosotros-retrato]')).toBeAttached()
})

test('Nosotros enlaza a su pagina completa', async ({ page }) => {
  await page.goto('/')
  const s = page.locator('section[data-seccion="nosotros"]')
  await expect(s.getByRole('link', { name: /leer más/i })).toHaveAttribute('href', '/nosotros')
})

test('el texto sobre la foto de fondo tiene una capa que garantiza contraste', async ({ page }) => {
  await page.goto('/')
  // Una foto de fondo detras de texto es la via mas facil de romper el
  // contraste, y la foto la eligen desde el panel: no se puede saber si
  // tendra zonas claras justo donde va el texto.
  await expect(page.locator('[data-nosotros-velo]')).toBeAttached()
})

test('el retrato tiene descripcion, el fondo no', async ({ page }) => {
  await page.goto('/')
  // El retrato es informacion: hay personas ahi. El fondo es decorativo, y
  // describirlo solo agrega ruido a un lector de pantalla.
  expect(await page.locator('[data-nosotros-retrato]').getAttribute('alt')).toMatch(/Herminia/i)
  expect(await page.locator('[data-nosotros-fondo]').getAttribute('alt')).toBe('')
})

test('Servicios lista las tres lineas numeradas', async ({ page }) => {
  await page.goto('/')
  const filas = page.locator('[data-servicio]')
  await expect(filas).toHaveCount(3)
  await expect(filas.nth(0)).toContainText('Catering')
  await expect(filas.nth(1)).toContainText('Tortas y Postres')
  await expect(filas.nth(2)).toContainText('Eventos')
})

test('cada fila de servicios tiene su propio tono de fondo', async ({ page }) => {
  await page.goto('/')
  const fondos = await page
    .locator('[data-servicio]')
    .evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor))
  expect(new Set(fondos).size, 'las tres filas tienen el mismo fondo').toBe(3)
})

test('los servicios estan numerados 01, 02 y 03', async ({ page }) => {
  await page.goto('/')
  expect(await page.locator('[data-servicio] .servicio-numero').allTextContents()).toEqual([
    '01',
    '02',
    '03',
  ])
})

test('cada servicio lleva a su ruta', async ({ page }) => {
  await page.goto('/')
  const destinos = await page
    .locator('[data-servicio] a')
    .evaluateAll((els) => els.map((e) => e.getAttribute('href')))
  expect(destinos).toEqual(['/catering', '/tortas-y-postres', '/eventos'])
})
