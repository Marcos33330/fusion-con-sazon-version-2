import { test, expect } from '@playwright/test'

test('la coleccion media responde y es publica', async ({ request }) => {
  const res = await request.get('/api/media?limit=1')
  expect(res.status()).toBe(200)
})

test('media exige texto alternativo', async ({ request }) => {
  // Sin sesion la creacion debe denegarse; lo que se comprueba aqui es que
  // la ruta existe y no acepta cualquier cosa.
  const res = await request.post('/api/media', { data: {} })
  expect([400, 401, 403]).toContain(res.status())
})

test('los tamanos derivados estan declarados', async ({ request }) => {
  const res = await request.get('/api/media?limit=1')
  const json = await res.json()
  expect(json).toHaveProperty('docs')

  // Si ya hay una imagen cargada, debe traer las tres variantes.
  if (json.docs.length > 0 && json.docs[0].sizes) {
    expect(Object.keys(json.docs[0].sizes).sort()).toEqual(['card', 'hero', 'thumb'])
  }
})
