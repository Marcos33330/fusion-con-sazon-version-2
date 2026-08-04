import { test, expect } from '@playwright/test'

test('el panel exige sesion', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.locator('input[type="email"]')).toBeVisible({ timeout: 60_000 })
})

test('no se puede crear un usuario sin sesion', async ({ request }) => {
  // Sin esto cualquiera con la URL se da de alta como administrador.
  const res = await request.post('/api/users', {
    data: { email: 'intruso@example.com', password: 'intruso1234' },
  })
  expect([401, 403]).toContain(res.status())
})

test('no se puede listar usuarios sin sesion', async ({ request }) => {
  const res = await request.get('/api/users')
  expect([401, 403]).toContain(res.status())
})

for (const slug of ['platos', 'tortas', 'eventos', 'resenas', 'paginas', 'media']) {
  test(`la lectura de ${slug} es publica`, async ({ request }) => {
    const res = await request.get(`/api/${slug}?limit=1`)
    expect(res.status()).toBe(200)
  })

  test(`la escritura en ${slug} exige sesion`, async ({ request }) => {
    const res = await request.post(`/api/${slug}`, { data: {} })
    expect([400, 401, 403]).toContain(res.status())
  })
}
