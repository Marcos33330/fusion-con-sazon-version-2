import { test, expect } from '@playwright/test'

for (const slug of ['eventos', 'resenas', 'paginas']) {
  test(`la coleccion ${slug} responde y es publica`, async ({ request }) => {
    const res = await request.get(`/api/${slug}?limit=1`)
    expect(res.status()).toBe(200)
  })
}

test('paginas se puede buscar por slug', async ({ request }) => {
  const res = await request.get('/api/paginas?where[slug][equals]=nosotros')
  expect(res.status()).toBe(200)
  expect(await res.json()).toHaveProperty('docs')
})

test('las resenas se pueden ordenar a mano', async ({ request }) => {
  const res = await request.get('/api/resenas?sort=orden&limit=1')
  expect(res.status()).toBe(200)
})

test('se pueden pedir solo las resenas destacadas', async ({ request }) => {
  const res = await request.get('/api/resenas?where[destacada][equals]=true')
  expect(res.status()).toBe(200)
  expect(await res.json()).toHaveProperty('docs')
})

test('la coleccion faqs ya no existe', async ({ request }) => {
  // Guardia: la seccion de preguntas frecuentes se retiro del proyecto y
  // su lugar lo ocupan las resenas. Si esto pasa a 200 es que volvio.
  const res = await request.get('/api/faqs?limit=1')
  expect(res.status()).toBe(404)
})
