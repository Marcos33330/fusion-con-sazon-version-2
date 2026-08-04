import { test, expect } from '@playwright/test'

const ESPERADOS: Record<string, string> = {
  '--color-cacao': 'rgb(51, 24, 10)',
  '--color-frambuesa': 'rgb(232, 5, 65)',
  '--color-ambar': 'rgb(248, 160, 16)',
  '--color-crema': 'rgb(253, 248, 242)',
}

test('los tokens de marca resuelven a los colores del logotipo', async ({ page }) => {
  await page.goto('/')
  for (const [token, esperado] of Object.entries(ESPERADOS)) {
    const valor = await page.evaluate((t) => {
      const probe = document.createElement('div')
      probe.style.color = `var(${t})`
      document.body.appendChild(probe)
      const c = getComputedStyle(probe).color
      probe.remove()
      return c
    }, token)
    expect(valor, `token ${token}`).toBe(esperado)
  }
})

test('el easing de marca es unico y esta definido', async ({ page }) => {
  await page.goto('/')
  const ease = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--ease').trim(),
  )
  expect(ease).toBe('cubic-bezier(.16, 1, .3, 1)')
})

// Valores exactos a proposito: comprobar solo el formato rgb() daria un falso
// positivo, porque una variable inexistente deja el color heredado, que tambien
// es rgb().
const ESCALA_NEUTRA = [
  'rgb(51, 24, 10)',
  'rgb(74, 46, 30)',
  'rgb(110, 85, 69)',
  'rgb(154, 131, 117)',
  'rgb(196, 179, 168)',
  'rgb(227, 217, 209)',
  'rgb(245, 239, 233)',
]

test('la escala neutra derivada del cacao esta completa', async ({ page }) => {
  await page.goto('/')
  for (const [i, esperado] of ESCALA_NEUTRA.entries()) {
    const valor = await page.evaluate((n) => {
      const probe = document.createElement('div')
      probe.style.color = `var(--color-n-${n})`
      document.body.appendChild(probe)
      const c = getComputedStyle(probe).color
      probe.remove()
      return c
    }, i)
    expect(valor, `--color-n-${i}`).toBe(esperado)
  }
})
