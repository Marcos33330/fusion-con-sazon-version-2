import { test, expect } from '@playwright/test'

test('la seccion de resenas muestra la calificacion de Google', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('section[data-seccion="resenas"]')).toContainText('5,0')
})

test('muestra el sello de mujer empresaria', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('section[data-seccion="resenas"]')).toContainText(
    /mujer empresaria/i,
  )
})

test('enlaza a la ficha real de Google', async ({ page }) => {
  await page.goto('/')
  const enlace = page.locator('section[data-seccion="resenas"] a[href*="google"]')
  await expect(enlace).toHaveAttribute('href', /google\./)
})

test('si no hay resenas cargadas no se inventa contenido', async ({ page }) => {
  await page.goto('/')
  const citas = page.locator('[data-resena]')
  const n = await citas.count()

  // Cero es un resultado valido: el spec prohibe rellenar la seccion con
  // texto inventado. Lo que NO puede haber es una resena vacia o de relleno.
  for (let i = 0; i < n; i++) {
    const texto = (await citas.nth(i).innerText()).trim()
    expect(texto.length, 'hay una resena vacia').toBeGreaterThan(10)
    expect(texto).not.toMatch(/lorem ipsum|placeholder|proximamente/i)
  }
})

test('el pie tiene el telefono y las redes reales', async ({ page }) => {
  await page.goto('/')
  const pie = page.locator('footer')
  await expect(pie).toContainText('091 842 491')
  await expect(pie.getByRole('link', { name: /instagram/i })).toHaveAttribute(
    'href',
    /instagram\.com\/fusionconsazon/,
  )
})
