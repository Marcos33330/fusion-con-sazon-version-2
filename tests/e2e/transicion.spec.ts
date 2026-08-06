import { test, expect } from '@playwright/test'

// El nav de header solo existe desde 1100px (home.css): no hay menu movil
// todavia. Mismo ajuste que usa header.spec.ts para poder hacer click.
const DESKTOP = { width: 1440, height: 900 }

test('la cortina termina abierta y no tapa el contenido', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  await page.locator('header nav').getByRole('link', { name: 'Catering' }).click()

  // Se comprueba mientras esta genuinamente corriendo: es el unico momento
  // en que el elemento existe de forma garantizada (no una carrera contra
  // el desmontaje de React), asi que es el unico punto desde el que borrar
  // la regla .cortina realmente haria fallar esta prueba. Que este opaca
  // en ese instante es correcto -es la cortina cubriendo-; lo que no puede
  // pasar nunca es que intercepte clics.
  await expect(page.locator('html')).toHaveAttribute('data-transicion', 'corriendo')
  const tapandoMientrasCorre = await page.evaluate(() => {
    const el = document.querySelector('[data-cortina]')
    if (!el) return false
    return getComputedStyle(el).pointerEvents !== 'none'
  })
  expect(tapandoMientrasCorre, 'la cortina intercepta clics mientras corre').toBe(false)

  await expect(page).toHaveURL(/\/catering$/)
  await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')

  // Una cortina que se queda puesta deja el sitio inutilizable: es el
  // fallo mas caro posible de esta tarea. Si para este punto React todavia
  // no la desmonto, que siga sin bloquear.
  const tapandoAlAsentar = await page.evaluate(() => {
    const el = document.querySelector('[data-cortina]')
    if (!el) return false
    return getComputedStyle(el).pointerEvents !== 'none'
  })
  expect(tapandoAlAsentar, 'la cortina quedo tapando la pagina').toBe(false)
})

test('navegar entre rutas la ejecuta y la termina', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  await page.locator('header nav').getByRole('link', { name: 'Catering' }).click()

  await expect(page).toHaveURL(/\/catering$/)
  await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')
  await expect(page.locator('h1')).toBeVisible()
})

test('la cortina no roba el foco ni se anuncia', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  await page.locator('header nav').getByRole('link', { name: 'Catering' }).click()

  // Igual que arriba: hace falta una navegacion real para que la cortina
  // exista en el momento de comprobarla. Contra un goto() directo el
  // locator siempre da cero coincidencias y la asercion nunca corre.
  const cortina = page.locator('[data-cortina]')
  await expect(cortina).toHaveCount(1)
  await expect(cortina).toHaveAttribute('aria-hidden', 'true')
})

test('el contenido queda utilizable despues de navegar', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await page.goto('/')
  await page.locator('header nav').getByRole('link', { name: 'Eventos' }).click()
  await expect(page).toHaveURL(/\/eventos$/)

  // Si la cortina siguiera capturando clics, esto no llegaria.
  await page.locator('header nav').getByRole('link', { name: 'Nosotros' }).click()
  await expect(page).toHaveURL(/\/nosotros$/)
})

test('la cortina no corre en la primera carga pero si en una navegacion', async ({ page }) => {
  // primeraCarga es un modulo, no estado de React: sobrevive al remontaje
  // de template.tsx justamente para poder distinguir estos dos casos. Sin
  // esta prueba, un flag siempre-true o siempre-false pasaria inadvertido.
  await page.setViewportSize(DESKTOP)
  await page.goto('/')

  // Carga inicial de la sesion: la cortina no debe existir en absoluto,
  // la entrada del lazo (tarea 12) se ocupa de recibir.
  await expect(page.locator('[data-cortina]')).toHaveCount(0)
  await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')

  // Navegacion dentro de la sesion: el remontaje de template.tsx es el
  // gancho, y por eso ahora si debe pasar por 'corriendo'. Se usa el
  // atributo como senal en vez de correr detras del elemento porque es
  // observable de forma confiable con el polling de expect, mientras que
  // el elemento puede montarse y desmontarse entre dos lecturas.
  await page.locator('header nav').getByRole('link', { name: 'Catering' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-transicion', 'corriendo')
  await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')
})

test.describe('con reduced-motion', () => {
  test('no hay transicion en absoluto', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: DESKTOP })
    const page = await ctx.newPage()
    await page.goto('/')

    const reducido = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    )
    expect(reducido, 'la emulacion de reduced-motion no llego').toBe(true)

    // Navegacion real, no goto(): un goto() siempre toma la rama de
    // primera carga y nunca llega a consultar `reducido`, asi que la
    // prueba pasaria identica aunque esa rama estuviera invertida.
    await page.locator('header nav').getByRole('link', { name: 'Catering' }).click()
    await expect(page).toHaveURL(/\/catering$/)

    await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')
    await expect(page.locator('[data-cortina]')).toHaveCount(0)
    await expect(page.locator('h1')).toBeVisible()
    await ctx.close()
  })
})
