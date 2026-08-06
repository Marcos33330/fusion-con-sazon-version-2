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

  // h1 no sirve como senal de hidratacion: el SSR ya lo pinta antes de que
  // el JS del cliente corra, asi que "visible" no dice nada sobre si el
  // efecto de la cortina ya se ejecuto (se probo y seguia fallando). En vez
  // de eso se espera a que `data-transicion` tenga CUALQUIER valor -la
  // primera escritura sincrona del efecto, sea 'lista' o 'corriendo'-, que
  // es la unica senal real de que el mount ya corrio.
  await page.waitForFunction(() => document.documentElement.dataset.transicion !== undefined)

  // Instantanea de un solo tiro, sin reintento: toHaveCount/toHaveAttribute
  // reintentan hasta 5s, tiempo de sobra para que un `primeraCarga`
  // inicializado en false dejara correr la cortina entera (0.7s de tween o
  // 1.5s de red de seguridad) y terminara igual en 'lista' sin cortina. Solo
  // esta lectura, tomada en la primera escritura posible, distingue "nunca
  // corrio" (escribe 'lista' de una) de "corrio y ya termino" (escribe
  // 'corriendo' primero, y eso es lo que se atrapa aca).
  const primerEstado = await page.evaluate(() => ({
    transicion: document.documentElement.dataset.transicion,
    cortinaExiste: document.querySelector('[data-cortina]') !== null,
  }))
  expect(primerEstado.transicion, 'la cortina no llego a lista en la primera carga').toBe('lista')
  expect(
    primerEstado.cortinaExiste,
    'la cortina corrio en la primera carga de la sesion',
  ).toBe(false)

  // Navegacion dentro de la sesion: el remontaje de template.tsx es el
  // gancho, y por eso ahora si debe pasar por 'corriendo'. Este tramo si
  // puede reintentar: 'corriendo' se sostiene los 0.7s+ que dura el tween,
  // de sobra para que el polling de expect lo atrape sin ambiguedad -a
  // diferencia del tramo anterior, aca no hay un estado final compartido
  // que pueda enmascarar el bug.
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

    // Un snapshot tomado despues de esperar la URL llega demasiado tarde:
    // esperar la navegacion (fetch del RSC, compilacion en dev) puede tardar
    // mas que el propio tween (0.7s), asi que para cuando se lee el estado
    // la cortina ya pudo haber corrido entera y asentado sola en 'lista' -
    // el mismo problema de fondo, solo que via la espera en si en vez de
    // via una asercion con reintento. Por eso se instala un observer ANTES
    // del click que graba, con marca de tiempo, cada valor que toma
    // data-transicion: no importa cuando se lea despues, el historial
    // completo ya quedo grabado.
    //
    // useReducedMotion() arranca en `false` y se autocorrige recien despues
    // de su propio efecto (comportamiento ya conocido, documentado y
    // diferido a la fase 4 -no se toca useReducedMotion.ts aca-). Eso puede
    // producir un 'corriendo' de vida MUY corta incluso con la
    // implementacion correcta, mientras React re-renderiza con el valor
    // corregido. Lo que distingue el bug real -la rama `if (reducido)`
    // borrada o invertida- no es que 'corriendo' aparezca alguna vez, sino
    // que se QUEDE: ahi si corre el tween entero (0.7s) o la red de
    // seguridad (1.5s) antes de asentar. Por eso se mide cuanto tarda en
    // volver a 'lista' DESDE que aparece 'corriendo', no si aparecio.
    await page.evaluate(() => {
      const historial: { valor: string; t: number }[] = [
        { valor: document.documentElement.dataset.transicion ?? '', t: performance.now() },
      ]
      ;(
        window as unknown as { __historialTransicion: typeof historial }
      ).__historialTransicion = historial
      new MutationObserver(() => {
        historial.push({
          valor: document.documentElement.dataset.transicion ?? '',
          t: performance.now(),
        })
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-transicion'] })
    })

    // Navegacion real, no goto(): un goto() siempre toma la rama de
    // primera carga y nunca llega a consultar `reducido`.
    await page.locator('header nav').getByRole('link', { name: 'Catering' }).click()
    await expect(page).toHaveURL(/\/catering$/)
    await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')

    const historial = await page.evaluate(
      () =>
        (
          window as unknown as {
            __historialTransicion: { valor: string; t: number }[]
          }
        ).__historialTransicion,
    )
    const idxCorriendo = historial.findIndex((h) => h.valor === 'corriendo')
    if (idxCorriendo !== -1) {
      const asentada = historial.slice(idxCorriendo + 1).find((h) => h.valor === 'lista')
      const duracion = asentada ? asentada.t - historial[idxCorriendo].t : Infinity
      // 400ms: comoda holgura sobre el reajuste de un tick de
      // useReducedMotion (unos pocos ms) y comodamente por debajo de los
      // 700ms que dura el tween real o los 1500ms de la red de seguridad.
      expect(
        duracion,
        `la cortina tardo ${duracion}ms en asentar despues de 'corriendo': parece haber corrido el tween entero bajo reduced-motion`,
      ).toBeLessThan(400)
    }

    await expect(page.locator('[data-cortina]')).toHaveCount(0)
    await expect(page.locator('h1')).toBeVisible()
    await ctx.close()
  })
})
