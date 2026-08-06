import { test, expect } from '@playwright/test'

/** Toma el primer slug real que devuelva la API de esa coleccion. */
async function primerSlug(
  request: { get: (url: string) => Promise<{ json: () => Promise<unknown> }> },
  coleccion: string,
): Promise<string> {
  const res = await request.get(`/api/${coleccion}?limit=1&depth=0`)
  const { docs } = (await res.json()) as { docs: { slug: string }[] }
  if (!docs[0]) throw new Error(`no hay documentos en ${coleccion}`)
  return docs[0].slug
}

const CASOS = [
  { base: '/catering', coleccion: 'platos', conCocina: true },
  { base: '/tortas-y-postres', coleccion: 'tortas', conCocina: false },
] as const

for (const caso of CASOS) {
  test(`la ficha de ${caso.coleccion} responde`, async ({ page, request }) => {
    const slug = await primerSlug(request, caso.coleccion)
    const res = await page.goto(`${caso.base}/${slug}`)
    expect(res?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
  })

  test(`la ficha de ${caso.coleccion} muestra foto y descripcion`, async ({ page, request }) => {
    const slug = await primerSlug(request, caso.coleccion)
    await page.goto(`${caso.base}/${slug}`)

    await expect(page.locator('[data-ficha-foto] img')).toBeVisible()
    await expect(page.locator('[data-ficha-descripcion]')).toBeVisible()
  })

  test(`la ficha de ${caso.coleccion} vuelve a su listado`, async ({ page, request }) => {
    const slug = await primerSlug(request, caso.coleccion)
    await page.goto(`${caso.base}/${slug}`)
    await expect(page.getByRole('link', { name: /volver/i })).toHaveAttribute('href', caso.base)
  })

  test(`la ficha de ${caso.coleccion} NO tiene llamada a la accion propia`, async ({
    page,
    request,
  }) => {
    const slug = await primerSlug(request, caso.coleccion)
    await page.goto(`${caso.base}/${slug}`)

    // Lo dice el spec: la ficha termina en foto, descripcion y categoria.
    // El boton flotante de WhatsApp ya esta en todas las rutas.
    const enlacesWhatsapp = await page.locator('main a[href*="wa.me"]').count()
    expect(enlacesWhatsapp, 'la ficha metio su propia llamada a la accion').toBe(0)
  })

  test(`un slug inexistente en ${caso.coleccion} devuelve 404`, async ({ page }) => {
    const res = await page.goto(`${caso.base}/no-existe-este-slug-jamas`)
    expect(res?.status()).toBe(404)
  })

  test(`la ficha de ${caso.coleccion} declara su titulo para buscadores`, async ({
    page,
    request,
  }) => {
    const slug = await primerSlug(request, caso.coleccion)
    await page.goto(`${caso.base}/${slug}`)
    const titulo = await page.title()
    expect(titulo).toContain('Fusión con Sazón')
    expect(titulo.length).toBeGreaterThan('Fusión con Sazón'.length)
  })
}

test('la ficha de un plato muestra su cocina', async ({ page, request }) => {
  const res = await request.get('/api/platos?limit=1&depth=0')
  const { docs } = await res.json()
  await page.goto(`/catering/${docs[0].slug}`)
  await expect(page.locator('[data-ficha-cocina]')).toBeVisible()
})

test('la ficha de una torta NO muestra cocina', async ({ page, request }) => {
  const res = await request.get('/api/tortas?limit=1&depth=0')
  const { docs } = await res.json()
  await page.goto(`/tortas-y-postres/${docs[0].slug}`)
  await expect(page.locator('[data-ficha-cocina]')).toHaveCount(0)
})

test('la ficha de un plato con galeria la muestra', async ({ page, request }) => {
  // Ningun caso de CASOS filtra por galeria: se busca a mano el unico
  // fixture que la fixture-e2e siembra con ella, en vez de asumir un slug.
  const res = await request.get('/api/platos?limit=50&depth=0')
  const { docs } = (await res.json()) as { docs: { slug: string; galeria?: unknown[] }[] }
  const conGaleria = docs.find((d) => Array.isArray(d.galeria) && d.galeria.length > 0)
  if (!conGaleria?.galeria) throw new Error('no hay ningun plato con galeria en los fixtures')

  await page.goto(`/catering/${conGaleria.slug}`)

  await expect(page.locator('.ficha-galeria-lista')).toBeVisible()
  const imagenes = page.locator('.ficha-galeria-lista img')
  await expect(imagenes).toHaveCount(conGaleria.galeria.length)
  for (const img of await imagenes.all()) {
    await expect(img).toHaveAttribute('loading', 'lazy')
  }
})

test('la ficha se lee con JavaScript desactivado', async ({ browser, request }) => {
  const res = await request.get('/api/platos?limit=1&depth=0')
  const { docs } = await res.json()

  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto(`/catering/${docs[0].slug}`)

  await expect(page.locator('h1')).toContainText(docs[0].nombre)
  await ctx.close()
})

test('la navegacion por teclado recorre la ficha', async ({ page, request }) => {
  const res = await request.get('/api/platos?limit=1&depth=0')
  const { docs } = await res.json()
  await page.goto(`/catering/${docs[0].slug}`)

  await page.keyboard.press('Tab')
  const enfocado = await page.evaluate(() => document.activeElement?.tagName)
  expect(enfocado, 'el primer Tab no llego a ningun elemento').not.toBe('BODY')
})
