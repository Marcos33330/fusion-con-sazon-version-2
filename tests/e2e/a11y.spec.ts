import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('la home no tiene violaciones de accesibilidad detectables', async ({ page }) => {
  await page.goto('/')

  // Analizar a mitad de una animacion da falsos positivos de contraste: un
  // texto en opacidad 0,4 sobre su fondo no cumple, aunque su estado final
  // si. Se espera a que no quede ningun reveal en curso.
  await page.evaluate(() =>
    document.querySelectorAll('[data-reveal]').forEach((e) => e.scrollIntoView()),
  )
  await expect
    .poll(() => page.locator('[data-reveal="pendiente"]').count(), { timeout: 15_000 })
    .toBe(0)

  // NO se vuelve al tope antes de escanear. El hero esta fijado sin
  // espaciado, asi que arriba de todo queda superpuesto sobre las secciones
  // siguientes —ese es el efecto buscado—, y axe entonces calcula el
  // contraste de esas secciones contra el hero en lugar de contra su propio
  // fondo. Escanear con la pagina abajo mide cada seccion donde el usuario
  // realmente la ve.

  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()

  // Se lista el selector y el detalle de cada nodo para que el fallo diga
  // QUE elemento se rompio, no solo cuantos. Sin esto hay que salir a
  // buscarlo a mano.
  const detalle = violations.flatMap((v) =>
    v.nodes.map((n) => `${v.id} → ${n.target.join(' ')} :: ${n.failureSummary?.split('\n')[1] ?? ''}`),
  )
  expect(detalle).toEqual([])
})

test('el contenido se lee con JavaScript desactivado', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/')

  // Se comprueba que llegue contenido real renderizado en el servidor, sin
  // atarse a frases concretas: la prueba no debe romperse cada vez que
  // cambia una linea de copy.
  await expect(page.locator('h1')).toContainText('Fusión con')

  const encabezados = await page.locator('h1, h2').count()
  expect(encabezados, 'la pagina llego sin encabezados').toBeGreaterThanOrEqual(3)

  const texto = (await page.locator('main').innerText()).trim()
  expect(texto.length, 'el contenido no se renderizo en el servidor').toBeGreaterThan(200)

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
