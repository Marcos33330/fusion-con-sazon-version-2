import { test, expect } from '@playwright/test'

for (const slug of ['platos', 'tortas']) {
  test(`la coleccion ${slug} responde y es publica`, async ({ request }) => {
    const res = await request.get(`/api/${slug}?limit=1`)
    expect(res.status()).toBe(200)
  })

  test(`la coleccion ${slug} no acepta escritura sin sesion`, async ({ request }) => {
    const res = await request.post(`/api/${slug}`, {
      data: { nombre: 'Intruso', slug: 'intruso' },
    })
    expect([401, 403]).toContain(res.status())
  })

  test(`se pueden pedir solo los destacados de ${slug}`, async ({ request }) => {
    const res = await request.get(`/api/${slug}?where[destacado][equals]=true`)
    expect(res.status()).toBe(200)
    expect(await res.json()).toHaveProperty('docs')
  })
}

test('platos se puede filtrar por las tres cocinas del spec', async ({ request }) => {
  for (const cocina of ['venezolana', 'uruguaya', 'internacional']) {
    const res = await request.get(`/api/platos?where[categoria][equals]=${cocina}`)
    expect(res.status(), cocina).toBe(200)
    expect(await res.json(), cocina).toHaveProperty('docs')
  }
})

test('tortas NO tiene categoria de cocina', async ({ request }) => {
  // Las tortas no se clasifican por cocina: si aparece el campo es que
  // alguien copio la definicion de platos sin adaptarla.
  const res = await request.get('/api/tortas?limit=1')
  const json = await res.json()
  if (json.docs.length > 0) {
    expect(json.docs[0]).not.toHaveProperty('categoria')
  }
})
