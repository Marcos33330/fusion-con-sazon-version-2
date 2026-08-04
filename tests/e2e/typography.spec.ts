import { test, expect } from '@playwright/test'

test('los titulos usan Fraunces y el cuerpo Nunito Sans', async ({ page }) => {
  await page.goto('/')

  const display = await page.evaluate(
    () => getComputedStyle(document.querySelector('h1')!).fontFamily,
  )
  expect(display).toContain('Fraunces')

  const cuerpo = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
  expect(cuerpo).toContain('Nunito')
})

test('el tamano de raiz respeta la preferencia del navegador (WCAG 1.4.4)', async ({ page }) => {
  await page.goto('/')
  // El spec prohibe font-size en vw puro sobre html: debe conservar el valor
  // que el usuario configuro en su navegador.
  const rootPx = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).fontSize),
  )
  expect(rootPx).toBeGreaterThanOrEqual(16)
})

test('el titulo escala con el viewport sin romper el zoom', async ({ page }) => {
  const medirH1 = () =>
    page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('h1')!).fontSize))

  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const chico = await medirH1()

  await page.setViewportSize({ width: 1440, height: 900 })
  const grande = await medirH1()

  expect(chico).toBeGreaterThan(16)
  expect(grande).toBeGreaterThan(chico)
})
