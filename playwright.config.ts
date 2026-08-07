import { defineConfig, devices } from '@playwright/test'

/**
 * PROD=1 corre contra un build de produccion en el puerto 3100.
 * Es obligatorio para medir el presupuesto de JS: en desarrollo el bundle
 * lleva HMR y codigo sin minificar, asi que la medicion no significa nada.
 */
const PROD = process.env.PROD === '1'
const PORT = PROD ? 3100 : 3000
const BASE = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './tests/global-setup.ts',
  globalTeardown: './tests/global-teardown.ts',

  /**
   * 60 s por prueba, no los 30 s por defecto.
   *
   * Varias pruebas declaran margenes de 60 s en su expect —el panel de
   * Payload se compila bajo demanda y tarda— pero con el tope por defecto en
   * 30 s ese margen nunca se usaba: el test moria antes de que el expect
   * agotara el suyo, y el mensaje de error culpaba al elemento que faltaba en
   * vez de a la compilacion que no habia terminado.
   */
  timeout: 60_000,
  use: { baseURL: BASE },
  webServer: {
    // Playwright arranca webServer.command ANTES de globalSetup, asi que en
    // PROD hay que sembrar los fixtures aca mismo: si no, "next build"
    // prerenderiza /catering, /tortas-y-postres y /eventos contra las
    // colecciones reales, que estan vacias, y el presupuesto termina
    // midiendo paginas sin imagenes. sembrar() es idempotente (limpia antes
    // de crear), asi que sembrar aca y de nuevo en globalSetup no duplica
    // nada. En dev no hace falta: globalSetup ya siembra antes de que corra
    // la primera prueba, y next dev compila bajo demanda por ruta, no de
    // una sola vez como "next build".
    command: PROD
      ? `npm run fixtures:sembrar && npm run build && npm start -- -p ${PORT}`
      : 'npm run dev',
    url: BASE,
    reuseExistingServer: !PROD,
    timeout: 300_000,
  },
  projects: [
    { name: 'movil', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 } } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
})
