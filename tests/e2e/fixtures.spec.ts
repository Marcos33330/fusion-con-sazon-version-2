import { test, expect } from '@playwright/test'

test('los fixtures de platos estan sembrados', async ({ request }) => {
  const res = await request.get('/api/platos?limit=100&depth=0')
  expect(res.status()).toBe(200)
  const { docs } = await res.json()
  const mios = docs.filter((d: { slug: string }) => d.slug.startsWith('e2e-'))
  expect(mios.length, 'faltan los platos de prueba').toBe(4)
})

test('los fixtures cubren dos cocinas y dejan una vacia', async ({ request }) => {
  // El hueco es intencional: sin una cocina sin platos no hay forma de
  // probar el estado vacio de un filtro sin borrar datos a mitad de suite.
  const res = await request.get('/api/platos?limit=100&depth=0')
  const { docs } = await res.json()
  const mios = docs.filter((d: { slug: string }) => d.slug.startsWith('e2e-'))
  const cocinas = new Set(mios.map((d: { categoria: string }) => d.categoria))
  expect([...cocinas].sort()).toEqual(['uruguaya', 'venezolana'])
})

test('los fixtures de tortas y eventos estan sembrados', async ({ request }) => {
  for (const [slug, esperado] of [
    ['tortas', 3],
    ['eventos', 2],
  ] as const) {
    const res = await request.get(`/api/${slug}?limit=100&depth=0`)
    const { docs } = await res.json()
    const mios = docs.filter((d: { slug: string }) => d.slug.startsWith('e2e-'))
    expect(mios.length, `faltan los fixtures de ${slug}`).toBe(esperado)
  }
})

test('los fixtures se distinguen del contenido real', async ({ request }) => {
  // Si alguna vez quedan sin borrar, quien los vea en el panel tiene que
  // entender de inmediato que no son contenido del negocio.
  const res = await request.get('/api/platos?limit=100&depth=0')
  const { docs } = await res.json()
  for (const d of docs.filter((x: { slug: string }) => x.slug.startsWith('e2e-'))) {
    expect(d.descripcion).toContain('prueba automática')
  }
})
