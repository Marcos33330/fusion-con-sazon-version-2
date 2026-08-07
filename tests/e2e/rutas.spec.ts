import { test, expect } from '@playwright/test'
import { RUTAS } from './ayudas'

for (const ruta of RUTAS) {
  test(`${ruta} responde 200`, async ({ page }) => {
    const res = await page.goto(ruta)
    expect(res?.status()).toBe(200)
  })

  test(`${ruta} tiene exactamente un h1`, async ({ page }) => {
    await page.goto(ruta)
    await expect(page.locator('h1')).toHaveCount(1)
  })

  test(`${ruta} declara titulo y descripcion para buscadores`, async ({ page }) => {
    await page.goto(ruta)
    expect((await page.title()).length).toBeGreaterThan(5)

    const desc = await page.locator('meta[name="description"]').getAttribute('content')
    expect(desc, `${ruta} no declara meta description`).toBeTruthy()
  })

  test(`${ruta} NO tiene formularios`, async ({ page }) => {
    await page.goto(ruta)
    // Decision explicita del cliente: sin formularios en todo el sitio.
    expect(await page.locator('form, input, textarea, select').count()).toBe(0)
  })

  test(`${ruta} tiene el boton flotante de WhatsApp`, async ({ page }) => {
    await page.goto(ruta)
    const boton = page.locator('a[href="https://wa.me/59891842491"]').first()
    await expect(boton).toBeAttached()
  })

  test(`${ruta} se lee con JavaScript desactivado`, async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false })
    const page = await ctx.newPage()
    await page.goto(ruta)

    const texto = (await page.locator('main').innerText()).trim()
    expect(texto.length, `${ruta} no se renderizo en el servidor`).toBeGreaterThan(120)
    await ctx.close()
  })

  test(`${ruta} llega al contenido por teclado`, async ({ page }) => {
    await page.goto(ruta)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await expect(page.locator('main')).toBeFocused()
  })
}

test('la navegacion del header alcanza las cinco rutas internas', async ({ page }) => {
  // Viewport de escritorio a proposito: por debajo de 1100 px el nav del
  // header esta en display:none y NO hay menu alternativo, asi que en movil y
  // en tablet estos enlaces no existen ni para el raton ni para un lector de
  // pantalla. Es una carencia real del sitio, heredada de la fase 2 y anotada
  // como pendiente; esta prueba cubre lo que hoy existe, no la disimula.
  // header.spec.ts fija el viewport igual y por el mismo motivo.
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const nav = page.locator('header nav')

  for (const [texto, href] of [
    ['Catering', '/catering'],
    ['Tortas y Postres', '/tortas-y-postres'],
    ['Eventos', '/eventos'],
    ['Nosotros', '/nosotros'],
    ['Contacto', '/contacto'],
  ] as const) {
    await expect(nav.getByRole('link', { name: texto })).toHaveAttribute('href', href)
  }
})
