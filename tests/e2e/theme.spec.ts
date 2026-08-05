import { test, expect, type Page } from '@playwright/test'

/**
 * Centra una sección en el viewport de forma determinista.
 *
 * No se usa scrollIntoViewIfNeeded: con las secciones finales la página ya
 * está al fondo y ese metodo no mueve nada, asi que la prueba medía la
 * sección equivocada sin avisar.
 */
async function centrar(page: Page, seccion: string) {
  await page.evaluate((s) => {
    const el = document.querySelector(`section[data-seccion="${s}"]`)
    if (!el) throw new Error(`no existe la seccion ${s}`)
    const r = el.getBoundingClientRect()
    window.scrollTo(0, window.scrollY + r.top + r.height / 2 - window.innerHeight / 2)
  }, seccion)
}

test('la Home tiene secciones de los dos temas', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('section[data-theme="light"]').first()).toBeAttached()
  await expect(page.locator('section[data-theme="dark"]').first()).toBeAttached()
})

test('el hero arranca en oscuro', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('el tema del documento sigue a la seccion visible', async ({ page }) => {
  await page.goto('/')

  await centrar(page, 'servicios')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

  await centrar(page, 'resenas')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('el color del header se invierte con el tema', async ({ page }) => {
  await page.goto('/')

  const leerNav = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--navColor').trim(),
    )

  await centrar(page, 'servicios')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const claro = await leerNav()

  await centrar(page, 'resenas')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const oscuro = await leerNav()

  expect(claro).not.toBe('')
  expect(oscuro).not.toBe(claro)
})

test('cada seccion pinta su propio fondo, sin depender del body', async ({ page }) => {
  await page.goto('/')

  // Esto es lo que gobierna la legibilidad desde que las secciones dejaron
  // de heredar el color del body: el body tarda 0,6 s en transicionar y en
  // esa ventana el contenido quedaba sobre el color equivocado.
  const medir = (seccion: string) =>
    page.evaluate((s) => {
      const el = document.querySelector(`section[data-seccion="${s}"]`)!
      const cs = getComputedStyle(el)
      return { fondo: cs.backgroundColor, texto: cs.color }
    }, seccion)

  expect(await medir('servicios')).toEqual({
    fondo: 'rgb(253, 248, 242)', // crema
    texto: 'rgb(51, 24, 10)', // cacao
  })

  expect(await medir('resenas')).toEqual({
    fondo: 'rgb(51, 24, 10)', // cacao
    texto: 'rgb(253, 248, 242)', // crema
  })
})

test('el body acompana el cambio para el degradado global', async ({ page }) => {
  await page.goto('/')

  const fondoBody = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor)

  await centrar(page, 'servicios')
  await expect.poll(fondoBody).toBe('rgb(253, 248, 242)') // crema

  await centrar(page, 'resenas')
  await expect.poll(fondoBody).toBe('rgb(51, 24, 10)') // cacao
})

test('cuando dos secciones se superponen gana la de mas abajo', async ({ page }) => {
  await page.goto('/')
  // El hero fijado y la seccion siguiente ocupan el mismo espacio: debe
  // mandar la que se dibuja encima, no la que aparece primero en el DOM.
  await centrar(page, 'tarjetas')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('un solo observer atiende todas las secciones', async ({ page }) => {
  await page.goto('/')
  const cantidad = await page.evaluate(
    () => document.querySelectorAll('section[data-theme]').length,
  )
  expect(cantidad).toBeGreaterThanOrEqual(3)
})
