import { test, expect } from '@playwright/test'

// La pista horizontal (GaleriaPista) se retiro el 2026-08-06: un mouse
// comun no puede moverla, solo trackpad o shift+rueda. Ver la nota en
// docs/superpowers/specs/2026-08-03-fusion-con-sazon-design.md §7 bis.
// La carta es una grilla vertical a cualquier ancho, como ya lo era en
// movil. Estas pruebas verifican eso, no un componente que ya no existe.

test('la carta es una grilla vertical en escritorio y en movil', async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 375, height: 812 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/catering')

    // El scroll horizontal compite con el gesto natural de la pagina y es
    // hostil para lectores de pantalla y para quien usa un mouse comun.
    // Si algun dia vuelve una pista con overflow-x, esta prueba lo marca
    // en los dos anchos, no solo en movil.
    const desborde = await page
      .locator('.carta-lista')
      .evaluate((e) => getComputedStyle(e).overflowX)
    expect(desborde).toBe('visible')
  }
})

test('la carta se lee entera sin JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 900 },
  })
  const page = await ctx.newPage()
  await page.goto('/catering')

  // Los fixtures siembran 4 platos: sin JavaScript deben llegar los 4,
  // sin filtro que los recorte (el filtro es JavaScript).
  await expect(page.locator('[data-item]')).toHaveCount(4)
  await ctx.close()
})
