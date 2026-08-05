import { test, expect } from '@playwright/test'

test('el global de portadas responde y es publico', async ({ request }) => {
  const res = await request.get('/api/globals/portadas')
  expect(res.status()).toBe(200)
})

test('el global de portadas devuelve un objeto', async ({ request }) => {
  // Payload devuelve los datos guardados, no la forma: mientras nadie haya
  // elegido las fotos desde el panel, esto es {} y eso es correcto. Los
  // campos se verifican sobre la configuracion, en tests/unit/portadas.test.ts
  const res = await request.get('/api/globals/portadas')
  expect(typeof (await res.json())).toBe('object')
})

test('el global de portadas no acepta escritura sin sesion', async ({ request }) => {
  const res = await request.post('/api/globals/portadas', { data: {} })
  expect([401, 403]).toContain(res.status())
})
