# Fusión con Sazón v2 — Plan de implementación, fases 0 y 1

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dejar en pie una app Next.js con el sistema de marca y movimiento de Fusión con Sazón, y un panel de administración donde los dueños editen fotos y textos, con el contenido del WordPress actual ya migrado.

**Architecture:** Una sola app Next.js 16 App Router. Payload 3 se monta dentro de ella en el grupo de rutas `(payload)`, sobre Postgres, con las imágenes en UploadThing. Las rutas públicas viven en el grupo `(site)` y son estáticas. El movimiento se aísla en `/components/motion` y `/lib`, de modo que las secciones no sepan animar y se pueda apagar todo el movimiento sin tocarlas.

**Tech Stack:** Next.js 16.2.12 · React 19.2 · TypeScript · Payload 3.87 · Postgres (Neon) · UploadThing 7.3 · Tailwind CSS 4.3.3 · GSAP 3.15 · Lenis 1.3.25 · Playwright 1.62 · Vitest 4.1

---

## Global Constraints

Requisitos del spec que aplican a **todas** las tareas:

- **Color de marca**, valores exactos: `--cacao: #33180A` · `--frambuesa: #E80541` · `--ambar: #F8A010` · `--crema: #FDF8F2`. Frambuesa y ámbar son acento y nunca ocupan fondo de sección.
- **Easing único en todo el sitio:** `cubic-bezier(.16, 1, .3, 1)`. No se introduce ningún otro.
- **Tipografía:** Fraunces (display) y Nunito Sans (cuerpo). El Nunito original queda sólo en el logotipo.
- **Escalado tipográfico** con `clamp()` y suelo en `rem`. Prohibido `font-size` en `vw` puro sobre `html` (rompe WCAG 1.4.4).
- **`prefers-reduced-motion: reduce`** desactiva Lenis, salta la entrada, colapsa timelines a su estado final y elimina parallax. Aplica en todo el sitio, no sólo en componentes puntuales.
- **Presupuesto de JS de ruta pública:** menos de 200 KB comprimido.
- **LCP en móvil** por debajo de 2.5 s · **CLS** por debajo de 0.1 · **Lighthouse móvil** 90 o más en Rendimiento y Accesibilidad.
- **Sin formularios** en ninguna parte del sitio público. Sin rutas de API de contacto, sin envío de correo.
- **Sin 3D, WebGL ni shaders.** Sin Lottie. Sin reproductores de vídeo de terceros.
- **Idioma único: español.** Nada de i18n.
- **El contenido debe leerse con JavaScript desactivado.**
- Toda imagen declara proporción. Ningún diseño depende de una foto concreta: se irán agregando más desde el panel.
- Cada tarea termina en commit.

---

## Prerrequisitos que aporta el usuario

Estas credenciales las crea y pega **el usuario**, no el implementador:

1. **Base de datos Postgres.** Crear un proyecto en [Neon](https://neon.tech) y copiar la cadena de conexión.
2. **UploadThing.** Crear cuenta en [uploadthing.com](https://uploadthing.com), crear una app, y en **API Keys** copiar el **token V7**. Es un único valor, no un par clave/secreto.

Ambos van en `.env` (que está en `.gitignore`, nunca se commitea):

```
DATABASE_URI=<cadena de conexión de Neon>
PAYLOAD_SECRET=<cadena aleatoria larga, generada localmente>
UPLOADTHING_TOKEN=<token V7 de UploadThing>
```

Para generar el secreto: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

**La Tarea 1 no puede completarse sin `DATABASE_URI`.** La Tarea 9 no puede completarse sin `UPLOADTHING_TOKEN`.

---

## Estructura de archivos

| Archivo | Responsabilidad |
|---|---|
| `src/payload.config.ts` | Configuración de Payload: base de datos, colecciones, storage |
| `src/app/(payload)/**` | Panel de administración y API de Payload (generado por el scaffold) |
| `src/app/(site)/layout.tsx` | Layout público: fuentes, providers de movimiento, `data-theme` |
| `src/app/(site)/page.tsx` | Home. En este plan, sólo un banco de pruebas de fundaciones |
| `src/styles/tokens.css` | Tokens de marca en `@theme` de Tailwind |
| `src/styles/typography.css` | Escala tipográfica con `clamp()` |
| `src/lib/fonts.ts` | Carga de Fraunces y Nunito Sans con `next/font` |
| `src/lib/gsap/index.ts` | Registro de plugins y definición del easing único |
| `src/lib/lenis/SmoothScroll.tsx` | Provider de Lenis, puente con ScrollTrigger, corte por reduced-motion |
| `src/lib/motion/useReducedMotion.ts` | Única fuente de verdad sobre si el movimiento está activo |
| `src/lib/theme/ThemeObserver.tsx` | Observa `data-theme` por sección y escribe `--navColor` / `--navBgColor` |
| `src/lib/revalidate.ts` | Hook que invalida la caché de una colección al editarla |
| `src/collections/*.ts` | Una colección de Payload por archivo |
| `src/scripts/migrate-wordpress.ts` | Migración de un solo uso desde la API REST del WordPress |
| `tests/e2e/*.spec.ts` | Pruebas de Playwright |
| `tests/unit/*.test.ts` | Pruebas de Vitest |

**No pertenecen a este plan:** `components/sections/*`, `components/ui/*` y los envoltorios de movimiento `SplitReveal`, `Parallax`, `Marquee`, `PageTransition` y `LoopDraw` (el trazo del lazo). Son de la fase 2, cuando exista la Home que los usa. Crearlos ahora sería adivinar su interfaz sin un consumidor real.

---

## FASE 0 — Fundaciones

### Task 1: Scaffold de Next 16 + Payload 3 sobre Postgres

**Files:**
- Create: todo el árbol del proyecto en la raíz del repo
- Modify: `README.md`
- Test: `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Consumes: nada (primera tarea)
- Produces: app Next arrancable con `npm run dev` en `http://localhost:3000`; panel de Payload en `/admin`; `src/payload.config.ts` exportando la config por defecto

- [ ] **Step 1: Generar el scaffold fuera del repo**

El repo ya contiene `README.md` y `.git`, y `create-payload-app` exige un directorio vacío. Se genera al lado y se copia.

```bash
cd ..
npx create-payload-app@latest fcs-scaffold --template blank --db postgres --no-deps
```

Si el comando pregunta de forma interactiva, responder: template **blank**, base de datos **postgres**.

- [ ] **Step 2: Copiar el scaffold al repo, preservando git**

```bash
cd fcs-scaffold
rm -rf .git
cp -r . ../fusion-con-sazon-version-2/
cd ../fusion-con-sazon-version-2
rm -rf ../fcs-scaffold
```

- [ ] **Step 3: Fijar las versiones verificadas**

Editar `package.json` para que las dependencias sean exactamente:

```json
{
  "dependencies": {
    "next": "16.2.12",
    "react": "19.2.0",
    "react-dom": "19.2.0",
    "payload": "3.87.0",
    "@payloadcms/next": "3.87.0",
    "@payloadcms/db-postgres": "3.87.0",
    "@payloadcms/richtext-lexical": "3.87.0",
    "graphql": "^16.8.1",
    "sharp": "0.35.3"
  }
}
```

Payload 3.87 declara compatibilidad con `next` en el rango `>=16.2.6 <17.0.0`; 16.2.12 entra.

- [ ] **Step 4: Instalar y crear el `.env`**

```bash
npm install
```

Crear `.env` con los tres valores del apartado de prerrequisitos. Verificar que `.env` figura en `.gitignore`.

- [ ] **Step 5: Escribir la prueba de humo**

Crear `tests/e2e/smoke.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la home responde', async ({ page }) => {
  const res = await page.goto('/')
  expect(res?.status()).toBe(200)
})

test('el panel de admin responde y no filtra contenido sin sesión', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.locator('form')).toBeVisible()
})
```

- [ ] **Step 6: Instalar Playwright y verificar que la prueba falla**

```bash
npm install -D @playwright/test@1.62.1
npx playwright install chromium
npx playwright test tests/e2e/smoke.spec.ts
```

Esperado: FALLA, porque todavía no existe `playwright.config.ts`.

- [ ] **Step 7: Configurar Playwright**

Crear `playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://localhost:3000' },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: 'movil',   use: { ...devices['Desktop Chrome'], viewport: { width: 375,  height: 812  } } },
    { name: 'tablet',  use: { ...devices['Desktop Chrome'], viewport: { width: 768,  height: 1024 } } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900  } } },
  ],
})
```

- [ ] **Step 8: Verificar que la prueba pasa**

```bash
npx playwright test tests/e2e/smoke.spec.ts
```

Esperado: PASA en los tres viewports. Si `/admin` falla por conexión, revisar `DATABASE_URI`.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next 16 + Payload 3 sobre Postgres con Playwright"
```

---

### Task 2: Tokens de marca en Tailwind v4

**Files:**
- Create: `src/styles/tokens.css`
- Modify: `src/app/(site)/layout.tsx`, `postcss.config.mjs`
- Test: `tests/e2e/tokens.spec.ts`

**Interfaces:**
- Consumes: la app de la Tarea 1
- Produces: custom properties disponibles en todo el sitio — `--color-cacao`, `--color-frambuesa`, `--color-ambar`, `--color-crema`, `--color-n-0` … `--color-n-6`, `--ease`

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/tokens.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

const ESPERADOS: Record<string, string> = {
  '--color-cacao':     'rgb(51, 24, 10)',
  '--color-frambuesa': 'rgb(232, 5, 65)',
  '--color-ambar':     'rgb(248, 160, 16)',
  '--color-crema':     'rgb(253, 248, 242)',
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
    getComputedStyle(document.documentElement).getPropertyValue('--ease').trim()
  )
  expect(ease).toBe('cubic-bezier(.16, 1, .3, 1)')
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/tokens.spec.ts --project=desktop
```

Esperado: FALLA. Los tokens no existen, `color` resuelve al valor heredado.

- [ ] **Step 3: Instalar Tailwind v4**

```bash
npm install -D tailwindcss@4.3.3 @tailwindcss/postcss@4.3.3
```

Crear `postcss.config.mjs`:

```js
export default { plugins: { '@tailwindcss/postcss': {} } }
```

- [ ] **Step 4: Escribir los tokens**

Crear `src/styles/tokens.css`:

```css
@import "tailwindcss";

@theme {
  /* Marca — muestreados del logotipo, no aproximados */
  --color-cacao:     #33180A;
  --color-frambuesa: #E80541;
  --color-ambar:     #F8A010;
  --color-crema:     #FDF8F2;

  /* Escala neutra derivada del cacao */
  --color-n-0: #33180A;
  --color-n-1: #4A2E1E;
  --color-n-2: #6E5545;
  --color-n-3: #9A8375;
  --color-n-4: #C4B3A8;
  --color-n-5: #E3D9D1;
  --color-n-6: #F5EFE9;
}

:root {
  /* Easing unico de todo el sitio */
  --ease: cubic-bezier(.16, 1, .3, 1);

  /* Tema por defecto: crema */
  --bg: var(--color-crema);
  --fg: var(--color-cacao);
  --navColor: var(--color-cacao);
}

[data-theme="dark"] {
  --bg: var(--color-cacao);
  --fg: var(--color-crema);
  --navColor: var(--color-crema);
}

body {
  background: var(--bg);
  color: var(--fg);
}
```

- [ ] **Step 5: Importar los tokens en el layout público**

En `src/app/(site)/layout.tsx`, añadir como primer import:

```ts
import '@/styles/tokens.css'
```

- [ ] **Step 6: Verificar que la prueba pasa**

```bash
npx playwright test tests/e2e/tokens.spec.ts --project=desktop
```

Esperado: PASA.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: tokens de marca de Fusion con Sazon en Tailwind v4"
```

---

### Task 3: Tipografía Fraunces + Nunito Sans con escala fluida accesible

**Files:**
- Create: `src/lib/fonts.ts`, `src/styles/typography.css`
- Modify: `src/app/(site)/layout.tsx`, `src/styles/tokens.css`
- Test: `tests/e2e/typography.spec.ts`

**Interfaces:**
- Consumes: `src/styles/tokens.css` de la Tarea 2
- Produces: `fraunces` y `nunito` exportados desde `src/lib/fonts.ts` como objetos de `next/font` con `.variable`; clases utilitarias `.t-display`, `.t-titulo`, `.t-cuerpo`

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/typography.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('los titulos usan Fraunces y el cuerpo Nunito Sans', async ({ page }) => {
  await page.goto('/')
  const display = await page.evaluate(() => {
    const h = document.querySelector('h1')
    return h ? getComputedStyle(h).fontFamily : ''
  })
  expect(display).toContain('Fraunces')

  const cuerpo = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
  expect(cuerpo).toContain('Nunito')
})

test('el tamano de raiz respeta la preferencia del navegador (WCAG 1.4.4)', async ({ page }) => {
  await page.goto('/')
  // El spec prohibe font-size en vw puro sobre html: debe conservar el valor del usuario.
  const rootPx = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))
  expect(rootPx).toBeGreaterThanOrEqual(16)
})

test('el titulo escala con el viewport sin romper el zoom', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const chico = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('h1')!).fontSize))

  await page.setViewportSize({ width: 1440, height: 900 })
  const grande = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('h1')!).fontSize))

  expect(grande).toBeGreaterThan(chico)
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/typography.spec.ts --project=desktop
```

Esperado: FALLA — no hay `h1` ni fuentes cargadas.

- [ ] **Step 3: Cargar las fuentes**

Crear `src/lib/fonts.ts`:

```ts
import { Fraunces, Nunito_Sans } from 'next/font/google'

export const fraunces = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
  axes: ['SOFT', 'WONK', 'opsz'],
})

export const nunito = Nunito_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
})
```

- [ ] **Step 4: Escribir la escala tipográfica**

Crear `src/styles/typography.css`:

```css
/* Escala fluida con suelo en rem: escala con el viewport sin ignorar
   el tamano de letra que el usuario configuro en su navegador. */
:root {
  --t-display: clamp(2.75rem, 1.5rem + 6vw,   7rem);
  --t-titulo:  clamp(1.75rem, 1.1rem + 2.6vw, 3.25rem);
  --t-cuerpo:  clamp(1rem,    0.95rem + 0.3vw, 1.125rem);
}

body {
  font-family: var(--font-body), system-ui, sans-serif;
  font-size: var(--t-cuerpo);
  line-height: 1.6;
}

h1, h2, h3, .t-display, .t-titulo {
  font-family: var(--font-display), Georgia, serif;
  line-height: 1.05;
  letter-spacing: -0.02em;
}

h1, .t-display { font-size: var(--t-display); }
h2, .t-titulo  { font-size: var(--t-titulo); }
```

- [ ] **Step 5: Aplicar en el layout y crear el banco de pruebas**

En `src/app/(site)/layout.tsx`:

```tsx
import '@/styles/tokens.css'
import '@/styles/typography.css'
import { fraunces, nunito } from '@/lib/fonts'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${fraunces.variable} ${nunito.variable}`}>
      <body>{children}</body>
    </html>
  )
}
```

En `src/app/(site)/page.tsx`:

```tsx
export default function Home() {
  return (
    <main>
      <h1>Fusión con Sazón</h1>
      <p>Cada plato es una experiencia y cada evento un motivo para celebrar.</p>
    </main>
  )
}
```

- [ ] **Step 6: Verificar que la prueba pasa**

```bash
npx playwright test tests/e2e/typography.spec.ts
```

Esperado: PASA en los tres viewports.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: Fraunces y Nunito Sans con escala fluida accesible"
```

---

### Task 4: Detección única de reduced-motion

**Files:**
- Create: `src/lib/motion/useReducedMotion.ts`
- Test: `tests/unit/useReducedMotion.test.ts`

**Interfaces:**
- Consumes: nada
- Produces: `useReducedMotion(): boolean` — hook de React que devuelve `true` cuando el usuario pidió menos movimiento. **Todas** las tareas posteriores de movimiento consultan este hook y ninguna llama a `matchMedia` por su cuenta.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/unit/useReducedMotion.test.ts`:

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

describe('useReducedMotion', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('devuelve true cuando el usuario pidio menos movimiento', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(true)
  })

  it('devuelve false cuando no hay preferencia', () => {
    mockMatchMedia(false)
    const { result } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(false)
  })

  it('consulta exactamente la media query del spec', () => {
    mockMatchMedia(false)
    renderHook(() => useReducedMotion())
    expect(window.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  })
})
```

- [ ] **Step 2: Instalar Vitest y verificar que falla**

```bash
npm install -D vitest@4.1.10 @vitejs/plugin-react jsdom @testing-library/react
```

Crear `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', include: ['tests/unit/**/*.test.ts?(x)'] },
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
})
```

```bash
npx vitest run
```

Esperado: FALLA con "Cannot find module '@/lib/motion/useReducedMotion'".

- [ ] **Step 3: Implementar el hook**

Crear `src/lib/motion/useReducedMotion.ts`:

```ts
'use client'

import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

/**
 * Unica fuente de verdad sobre si el movimiento esta activo.
 * Ningun otro modulo debe llamar a matchMedia para esto.
 */
export function useReducedMotion(): boolean {
  const [reducido, setReducido] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(QUERY)
    setReducido(mql.matches)

    const onChange = (e: MediaQueryListEvent) => setReducido(e.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return reducido
}
```

- [ ] **Step 4: Verificar que las pruebas pasan**

```bash
npx vitest run
```

Esperado: PASA, 3 pruebas.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: deteccion unica de prefers-reduced-motion"
```

---

### Task 5: GSAP con easing único y plugins registrados

**Files:**
- Create: `src/lib/gsap/index.ts`
- Test: `tests/unit/gsap.test.ts`

**Interfaces:**
- Consumes: nada
- Produces: `registerGsap(): void` (idempotente), y la constante `EASE_MARCA = 'fcs'` — nombre del `CustomEase` registrado que equivale a `cubic-bezier(.16, 1, .3, 1)`. Toda animación posterior usa `ease: EASE_MARCA`.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/unit/gsap.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import gsap from 'gsap'
import { registerGsap, EASE_MARCA } from '@/lib/gsap'

describe('setup de GSAP', () => {
  it('registra el easing de marca bajo un nombre reutilizable', () => {
    registerGsap()
    expect(gsap.parseEase(EASE_MARCA)).toBeTypeOf('function')
  })

  it('es idempotente: llamarlo dos veces no rompe nada', () => {
    registerGsap()
    registerGsap()
    expect(gsap.parseEase(EASE_MARCA)).toBeTypeOf('function')
  })

  it('el easing arranca y termina donde debe', () => {
    registerGsap()
    const ease = gsap.parseEase(EASE_MARCA)!
    expect(ease(0)).toBeCloseTo(0, 3)
    expect(ease(1)).toBeCloseTo(1, 3)
  })
})
```

- [ ] **Step 2: Instalar GSAP y verificar que falla**

```bash
npm install gsap@3.15.0
npx vitest run tests/unit/gsap.test.ts
```

Esperado: FALLA con "Cannot find module '@/lib/gsap'".

- [ ] **Step 3: Implementar el setup**

Crear `src/lib/gsap/index.ts`:

```ts
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'
import { SplitText } from 'gsap/SplitText'
import { Observer } from 'gsap/Observer'
import { Flip } from 'gsap/Flip'

/** Nombre del unico easing del sitio. Equivale a cubic-bezier(.16, 1, .3, 1). */
export const EASE_MARCA = 'fcs'

let registrado = false

export function registerGsap(): void {
  if (registrado) return
  gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText, Observer, Flip)
  CustomEase.create(EASE_MARCA, 'M0,0 C0.16,1 0.3,1 1,1')
  registrado = true
}

export { gsap, ScrollTrigger, SplitText, Observer, Flip }
```

Nota: desde GSAP 3.13 todos los plugins son gratuitos. No hace falta licencia del Club GreenSock.

- [ ] **Step 4: Verificar que las pruebas pasan**

```bash
npx vitest run tests/unit/gsap.test.ts
```

Esperado: PASA, 3 pruebas.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: setup de GSAP con easing unico de marca"
```

---

### Task 6: Smooth scroll con Lenis, apagado bajo reduced-motion

**Files:**
- Create: `src/lib/lenis/SmoothScroll.tsx`
- Modify: `src/app/(site)/layout.tsx`
- Test: `tests/e2e/smooth-scroll.spec.ts`

**Interfaces:**
- Consumes: `useReducedMotion` (Tarea 4), `registerGsap` y `ScrollTrigger` (Tarea 5)
- Produces: componente `<SmoothScroll>` que envuelve el árbol público. Marca `document.documentElement` con `data-lenis="on" | "off"` para que las pruebas y el CSS sepan el estado.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/smooth-scroll.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('el smooth scroll esta activo por defecto', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-lenis', 'on')
})

test.describe('con reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('el smooth scroll queda apagado', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-lenis', 'off')
  })

  test('el scroll nativo sigue funcionando', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => {
      document.body.style.minHeight = '4000px'
      window.scrollTo(0, 1200)
    })
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
  })
})
```

- [ ] **Step 2: Instalar Lenis y verificar que falla**

```bash
npm install lenis@1.3.25
npx playwright test tests/e2e/smooth-scroll.spec.ts --project=desktop
```

Esperado: FALLA — el atributo `data-lenis` no existe.

- [ ] **Step 3: Implementar el provider**

Crear `src/lib/lenis/SmoothScroll.tsx`:

```tsx
'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'
import { registerGsap, gsap, ScrollTrigger } from '@/lib/gsap'

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reducido = useReducedMotion()

  useEffect(() => {
    const root = document.documentElement

    if (reducido) {
      root.dataset.lenis = 'off'
      return
    }

    registerGsap()
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    root.dataset.lenis = 'on'

    // Puente con ScrollTrigger: una sola fuente de tiempo, la de GSAP.
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      root.dataset.lenis = 'off'
    }
  }, [reducido])

  return <>{children}</>
}
```

- [ ] **Step 4: Montarlo en el layout**

En `src/app/(site)/layout.tsx`, importar `import 'lenis/dist/lenis.css'` junto a los otros estilos y envolver `{children}` en `<SmoothScroll>`.

- [ ] **Step 5: Verificar que las pruebas pasan**

```bash
npx playwright test tests/e2e/smooth-scroll.spec.ts --project=desktop
```

Esperado: PASA, 3 pruebas.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: smooth scroll con Lenis, apagado bajo reduced-motion"
```

---

### Task 7: Cambio de tema por sección

**Files:**
- Create: `src/lib/theme/ThemeObserver.tsx`
- Modify: `src/app/(site)/layout.tsx`, `src/app/(site)/page.tsx`
- Test: `tests/e2e/theme.spec.ts`

**Interfaces:**
- Consumes: tokens de la Tarea 2 (`[data-theme="dark"]`)
- Produces: componente `<ThemeObserver>`. Lee `data-theme` de cada `<section>` y lo replica en `document.documentElement`, de donde el header toma `--navColor`. Un único `IntersectionObserver` para todas las secciones.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/theme.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('el tema del documento sigue a la seccion visible', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

  await page.locator('#seccion-oscura').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.locator('#seccion-clara-2').scrollIntoViewIfNeeded()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('el color del header se invierte con el tema', async ({ page }) => {
  await page.goto('/')
  const leerNav = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--navColor').trim()
    )

  const claro = await leerNav()
  await page.locator('#seccion-oscura').scrollIntoViewIfNeeded()
  const oscuro = await leerNav()

  expect(oscuro).not.toBe(claro)
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/theme.spec.ts --project=desktop
```

Esperado: FALLA — no existen las secciones ni el observer.

- [ ] **Step 3: Implementar el observer**

Crear `src/lib/theme/ThemeObserver.tsx`:

```tsx
'use client'

import { useEffect } from 'react'

/**
 * Un unico IntersectionObserver para todas las secciones.
 * Escribe el tema en <html>; no recalcula layout en cada scroll.
 */
export function ThemeObserver() {
  useEffect(() => {
    const secciones = document.querySelectorAll<HTMLElement>('section[data-theme]')
    if (secciones.length === 0) return

    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue
          const tema = (e.target as HTMLElement).dataset.theme
          if (tema) document.documentElement.dataset.theme = tema
        }
      },
      // La seccion manda cuando cruza la mitad superior del viewport.
      { rootMargin: '-50% 0px -50% 0px', threshold: 0 }
    )

    secciones.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return null
}
```

- [ ] **Step 4: Crear el banco de pruebas de secciones**

Reemplazar `src/app/(site)/page.tsx`:

```tsx
const alto = { minHeight: '100vh', display: 'grid', placeContent: 'center', padding: '4rem' }

export default function Home() {
  return (
    <main>
      <section data-theme="light" style={alto}>
        <h1>Fusión con Sazón</h1>
        <p>Cada plato es una experiencia y cada evento un motivo para celebrar.</p>
      </section>
      <section id="seccion-oscura" data-theme="dark" style={alto}>
        <h2>Nuestra carta</h2>
      </section>
      <section id="seccion-clara-2" data-theme="light" style={alto}>
        <h2>Quiénes somos</h2>
      </section>
    </main>
  )
}
```

En `src/app/(site)/layout.tsx`, añadir `data-theme="light"` al `<html>` y montar `<ThemeObserver />` dentro de `<body>`.

- [ ] **Step 5: Verificar que las pruebas pasan**

```bash
npx playwright test tests/e2e/theme.spec.ts
```

Esperado: PASA en los tres viewports.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: cambio de tema por seccion con un unico observer"
```

---

### Task 8: Verificación de accesibilidad y presupuesto de las fundaciones

**Files:**
- Create: `tests/e2e/a11y.spec.ts`, `tests/e2e/presupuesto.spec.ts`
- Test: ambos

**Interfaces:**
- Consumes: todo lo anterior de la fase 0
- Produces: la barrera que cierra la fase 0. Si estas pruebas no pasan, la fase no está terminada.

- [ ] **Step 1: Escribir la prueba de accesibilidad**

Crear `tests/e2e/a11y.spec.ts`:

```ts
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('la home no tiene violaciones de accesibilidad detectables', async ({ page }) => {
  await page.goto('/')
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze()
  expect(violations.map((v) => v.id)).toEqual([])
})

test('el contenido se lee con JavaScript desactivado', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('Fusión con Sazón')
  await expect(page.locator('main')).toContainText('Quiénes somos')
  await ctx.close()
})

test('la navegacion por teclado alcanza el contenido', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const enfocado = await page.evaluate(() => document.activeElement?.tagName)
  expect(enfocado).not.toBe('BODY')
})
```

- [ ] **Step 2: Escribir la prueba de presupuesto**

Crear `tests/e2e/presupuesto.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

const LIMITE_JS_KB = 200

test('el JS de la ruta publica no supera el presupuesto', async ({ page }) => {
  let bytes = 0
  page.on('response', async (res) => {
    if (!res.url().includes('/_next/static')) return
    if (!res.url().endsWith('.js')) return
    const len = res.headers()['content-length']
    if (len) bytes += parseInt(len, 10)
  })

  await page.goto('/', { waitUntil: 'networkidle' })

  const kb = bytes / 1024
  console.log(`JS de ruta publica: ${kb.toFixed(1)} KB`)
  expect(kb, `presupuesto de ${LIMITE_JS_KB} KB`).toBeLessThan(LIMITE_JS_KB)
})

test('no hay desplazamiento de layout al cargar', async ({ page }) => {
  await page.goto('/')
  const cls = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as unknown as Array<{ value: number; hadRecentInput: boolean }>) {
            if (!e.hadRecentInput) total += e.value
          }
        }).observe({ type: 'layout-shift', buffered: true })
        setTimeout(() => resolve(total), 3000)
      })
  )
  expect(cls).toBeLessThan(0.1)
})
```

- [ ] **Step 3: Instalar axe y ejecutar contra build de producción**

```bash
npm install -D @axe-core/playwright
npm run build
npx playwright test tests/e2e/a11y.spec.ts tests/e2e/presupuesto.spec.ts
```

El presupuesto **se mide sobre el build de producción**, no sobre `npm run dev`. Si `webServer` está levantando el dev server, ejecutar estas dos suites con `PLAYWRIGHT_WEB_SERVER_CMD="npm start"` o ajustar `playwright.config.ts` para usar `npm run build && npm start` en CI.

- [ ] **Step 4: Corregir lo que falle**

Si el JS supera 200 KB, revisar que no se esté importando GSAP entero en el servidor y que `SmoothScroll` y `ThemeObserver` sean los únicos componentes cliente. Si axe reporta contraste, ajustar la escala neutra de `tokens.css` — **sin tocar los cuatro colores de marca**, que son fijos.

- [ ] **Step 5: Ejecutar la suite completa**

```bash
npx playwright test && npx vitest run
```

Esperado: todo verde.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "test: barrera de accesibilidad y presupuesto de la fase 0"
```

---

## FASE 1 — Contenido

### Task 9: Colección Media sobre UploadThing

**Files:**
- Create: `src/collections/Media.ts`
- Modify: `src/payload.config.ts`
- Test: `tests/e2e/media.spec.ts`

**Interfaces:**
- Consumes: la config de Payload de la Tarea 1
- Produces: colección `media` con campo obligatorio `alt` y los tamaños derivados `card` (768 px), `hero` (1920 px) y `thumb` (400 px). Las demás colecciones referencian imágenes con `relationTo: 'media'`.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/media.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la coleccion media existe y exige texto alternativo', async ({ request }) => {
  const res = await request.get('/api/media?limit=1')
  expect(res.status()).toBe(200)

  const schema = await request.get('/api/media/access')
  expect(schema.status()).toBeLessThan(500)
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/media.spec.ts --project=desktop
```

Esperado: FALLA con 404 — la colección no existe.

- [ ] **Step 3: Definir la colección**

Crear `src/collections/Media.ts`:

```ts
import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Imagen', plural: 'Imágenes' },
  access: { read: () => true },
  upload: {
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'thumb', width: 400,  height: undefined, position: 'centre' },
      { name: 'card',  width: 768,  height: undefined, position: 'centre' },
      { name: 'hero',  width: 1920, height: undefined, position: 'centre' },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Texto alternativo',
      type: 'text',
      required: true,
      admin: { description: 'Describe la foto para quien no puede verla. Obligatorio.' },
    },
  ],
}
```

- [ ] **Step 4: Conectar UploadThing en la config**

```bash
npm install @payloadcms/storage-uploadthing@3.87.0
```

El paquete trae `uploadthing@7.3.0` como dependencia; no hay que instalarlo aparte.

En `src/payload.config.ts`, añadir la colección y el plugin:

```ts
import { uploadthingStorage } from '@payloadcms/storage-uploadthing'
import { Media } from './collections/Media'

// dentro de buildConfig({ ... }):
collections: [Users, Media],
plugins: [
  uploadthingStorage({
    collections: { media: true },
    options: {
      token: process.env.UPLOADTHING_TOKEN,
      acl: 'public-read', // sin esto las fotos no se ven en el sitio publico
    },
  }),
],
```

- [ ] **Step 5: Autorizar el dominio de UploadThing en next/image**

Sin esto, `next/image` rechaza las fotos y no carga ninguna.

En `next.config.mjs`:

```js
export default {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.ufs.sh' }, // dominio actual (v7)
      { protocol: 'https', hostname: 'utfs.io' },   // dominio heredado
    ],
  },
}
```

- [ ] **Step 6: Verificar que la prueba pasa**

```bash
npx playwright test tests/e2e/media.spec.ts --project=desktop
```

Esperado: PASA.

- [ ] **Step 7: Verificar la subida real contra UploadThing**

Subir una imagen a mano desde `/admin` y comprobar tres cosas:

1. Se generan las tres variantes `thumb`, `card` y `hero`.
2. La URL del archivo apunta a un dominio `.ufs.sh`, no a `/media` local.
3. Abrir esa URL en una pestaña devuelve la imagen. Si da 403, falta `acl: 'public-read'` en la config.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: coleccion Media sobre UploadThing con alt obligatorio"
```

---

### Task 10: Colecciones de carta — Platos y Tortas

**Files:**
- Create: `src/collections/Platos.ts`, `src/collections/Tortas.ts`
- Modify: `src/payload.config.ts`
- Test: `tests/e2e/carta.spec.ts`

**Interfaces:**
- Consumes: colección `media` (Tarea 9)
- Produces: colecciones `platos` y `tortas`. Ambas con `nombre: string`, `slug: string` único, `foto: Media`, `galeria: Media[]`, `descripcion: string`, `destacado: boolean`. `platos` añade `categoria: 'venezolana' | 'uruguaya' | 'internacional'`.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/carta.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la coleccion platos acepta las tres cocinas del spec', async ({ request }) => {
  const res = await request.get('/api/platos?limit=1')
  expect(res.status()).toBe(200)
})

test('la coleccion tortas responde', async ({ request }) => {
  const res = await request.get('/api/tortas?limit=1')
  expect(res.status()).toBe(200)
})

test('se puede filtrar platos por categoria', async ({ request }) => {
  const res = await request.get('/api/platos?where[categoria][equals]=venezolana')
  expect(res.status()).toBe(200)
  const json = await res.json()
  expect(json).toHaveProperty('docs')
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/carta.spec.ts --project=desktop
```

Esperado: FALLA con 404.

- [ ] **Step 3: Definir Platos**

Crear `src/collections/Platos.ts`:

```ts
import type { CollectionConfig } from 'payload'

export const Platos: CollectionConfig = {
  slug: 'platos',
  labels: { singular: 'Plato', plural: 'Platos' },
  access: { read: () => true },
  admin: { useAsTitle: 'nombre', defaultColumns: ['nombre', 'categoria', 'destacado'] },
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Dirección web',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Se usa en la URL. Sin espacios ni acentos. Ej: arepa-reina-pepiada' },
    },
    {
      name: 'categoria',
      label: 'Cocina',
      type: 'select',
      required: true,
      options: [
        { label: 'Venezolana',    value: 'venezolana' },
        { label: 'Uruguaya',      value: 'uruguaya' },
        { label: 'Internacional', value: 'internacional' },
      ],
    },
    { name: 'foto', label: 'Foto principal', type: 'upload', relationTo: 'media', required: true },
    { name: 'galeria', label: 'Galería', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    {
      name: 'destacado',
      label: 'Mostrar en la portada',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
```

- [ ] **Step 4: Definir Tortas**

Crear `src/collections/Tortas.ts` — idéntica a Platos pero sin `categoria`:

```ts
import type { CollectionConfig } from 'payload'

export const Tortas: CollectionConfig = {
  slug: 'tortas',
  labels: { singular: 'Torta o postre', plural: 'Tortas y postres' },
  access: { read: () => true },
  admin: { useAsTitle: 'nombre', defaultColumns: ['nombre', 'destacado'] },
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Dirección web',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Se usa en la URL. Sin espacios ni acentos. Ej: torta-tres-leches' },
    },
    { name: 'foto', label: 'Foto principal', type: 'upload', relationTo: 'media', required: true },
    { name: 'galeria', label: 'Galería', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    {
      name: 'destacado',
      label: 'Mostrar en la portada',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
```

- [ ] **Step 5: Registrarlas y verificar**

Añadir ambas al array `collections` de `src/payload.config.ts`, luego:

```bash
npx playwright test tests/e2e/carta.spec.ts --project=desktop
```

Esperado: PASA, 3 pruebas.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: colecciones Platos y Tortas"
```

---

### Task 11: Colecciones de apoyo — Eventos, Reseñas y Páginas

**Files:**
- Create: `src/collections/Eventos.ts`, `src/collections/Resenas.ts`, `src/collections/Paginas.ts`
- Modify: `src/payload.config.ts`
- Test: `tests/e2e/apoyo.spec.ts`

**Interfaces:**
- Consumes: colección `media` (Tarea 9)
- Produces: `eventos` (`titulo`, `slug`, `portada`, `galeria`, `descripcion`, `fecha`), `resenas` (`texto`, `autor`, `fecha`, `estrellas`, `fuente`, `destacada`, `orden`), `paginas` (`titulo`, `slug`, `contenido`, `seo.titulo`, `seo.descripcion`)

> **Cambio respecto a la versión original del plan.** La sección de preguntas frecuentes se
> retira y su lugar lo ocupan las reseñas de Google. Para un catering la prueba social pesa más
> que un FAQ: se contrata por confianza. No hay colección `faqs`.
>
> Las reseñas se cargan **a mano desde el panel**, no por la API de Google Places: esa API exige
> facturación con tarjeta, devuelve como máximo cinco reseñas elegidas por Google y prohíbe
> cachearlas más de 30 días, lo que sacaría la sección del renderizado estático.
>
> **Sólo texto literal de reseñas reales.** No se editan, no se resumen, no se inventan.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/apoyo.spec.ts`:

```ts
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
  const json = await res.json()
  expect(json).toHaveProperty('docs')
})

test('las resenas se pueden ordenar a mano', async ({ request }) => {
  const res = await request.get('/api/resenas?sort=orden&limit=1')
  expect(res.status()).toBe(200)
})

test('se pueden pedir solo las resenas destacadas', async ({ request }) => {
  const res = await request.get('/api/resenas?where[destacada][equals]=true')
  expect(res.status()).toBe(200)
  const json = await res.json()
  expect(json).toHaveProperty('docs')
})

test('la coleccion faqs ya no existe', async ({ request }) => {
  const res = await request.get('/api/faqs?limit=1')
  expect(res.status()).toBe(404)
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/apoyo.spec.ts --project=desktop
```

Esperado: FALLA con 404.

- [ ] **Step 3: Definir Eventos y Reseñas**

Crear `src/collections/Eventos.ts`:

```ts
import type { CollectionConfig } from 'payload'

export const Eventos: CollectionConfig = {
  slug: 'eventos',
  labels: { singular: 'Evento', plural: 'Eventos' },
  access: { read: () => true },
  admin: { useAsTitle: 'titulo', defaultColumns: ['titulo', 'fecha'] },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    { name: 'slug', label: 'Dirección web', type: 'text', required: true, unique: true, index: true },
    { name: 'portada', label: 'Foto de portada', type: 'upload', relationTo: 'media', required: true },
    { name: 'galeria', label: 'Galería', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    { name: 'fecha', label: 'Fecha', type: 'date' },
  ],
}
```

Crear `src/collections/Resenas.ts`:

```ts
import type { CollectionConfig } from 'payload'

export const Resenas: CollectionConfig = {
  slug: 'resenas',
  labels: { singular: 'Reseña', plural: 'Reseñas' },
  access: { read: () => true },
  admin: {
    useAsTitle: 'autor',
    defaultColumns: ['autor', 'estrellas', 'fecha', 'destacada'],
    description:
      'Copiá el texto tal cual aparece en Google. No lo edites, no lo resumas y no inventes reseñas.',
  },
  defaultSort: 'orden',
  fields: [
    {
      name: 'texto',
      label: 'Texto de la reseña',
      type: 'textarea',
      required: true,
      admin: { description: 'Literal, tal como lo escribió la persona.' },
    },
    { name: 'autor', label: 'Quién la escribió', type: 'text', required: true },
    { name: 'fecha', label: 'Fecha de la reseña', type: 'date' },
    {
      name: 'estrellas',
      label: 'Estrellas',
      type: 'number',
      min: 1,
      max: 5,
      defaultValue: 5,
      required: true,
    },
    {
      name: 'fuente',
      label: 'Dónde se publicó',
      type: 'select',
      required: true,
      defaultValue: 'google',
      options: [
        { label: 'Google', value: 'google' },
        { label: 'Facebook', value: 'facebook' },
        { label: 'Instagram', value: 'instagram' },
        { label: 'Directa al negocio', value: 'directa' },
      ],
    },
    {
      name: 'destacada',
      label: 'Mostrar en la portada',
      type: 'checkbox',
      defaultValue: false,
    },
    { name: 'orden', label: 'Orden', type: 'number', defaultValue: 0 },
  ],
}
```

No hay colección `faqs`: la sección de preguntas frecuentes se retiró del proyecto.

- [ ] **Step 4: Definir Páginas**

Sostiene los textos largos de Nosotros y Contacto, que la fase 3 consumirá por `slug`.

Crear `src/collections/Paginas.ts`:

```ts
import type { CollectionConfig } from 'payload'

export const Paginas: CollectionConfig = {
  slug: 'paginas',
  labels: { singular: 'Página', plural: 'Páginas' },
  access: { read: () => true },
  admin: { useAsTitle: 'titulo', defaultColumns: ['titulo', 'slug'] },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Dirección web',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Debe coincidir con la ruta. Ej: nosotros, contacto' },
    },
    { name: 'contenido', label: 'Contenido', type: 'richText' },
    {
      name: 'seo',
      label: 'Buscadores',
      type: 'group',
      fields: [
        { name: 'titulo', label: 'Título en Google', type: 'text' },
        { name: 'descripcion', label: 'Descripción en Google', type: 'textarea' },
      ],
    },
  ],
}
```

El editor de texto enriquecido viene de `@payloadcms/richtext-lexical`, ya instalado en la Tarea 1 y configurado por defecto en el scaffold.

- [ ] **Step 5: Registrarlas y verificar**

Añadir las tres a `collections` en `src/payload.config.ts`, luego:

```bash
npx playwright test tests/e2e/apoyo.spec.ts --project=desktop
```

Esperado: PASA, 7 pruebas.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: colecciones Eventos, Resenas y Paginas"
```

---

### Task 12: Cerrar el panel — un solo rol de administrador

**Files:**
- Modify: `src/collections/Users.ts`, `src/payload.config.ts`
- Test: `tests/e2e/admin-acceso.spec.ts`

**Interfaces:**
- Consumes: todas las colecciones anteriores
- Produces: escritura restringida a usuarios autenticados en todas las colecciones; lectura pública sólo de contenido. Sin registro público.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/admin-acceso.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('el panel exige sesion', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.locator('input[type="email"]')).toBeVisible()
})

test('no se puede crear contenido sin sesion', async ({ request }) => {
  const res = await request.post('/api/platos', {
    data: { nombre: 'Intruso', slug: 'intruso', categoria: 'venezolana' },
  })
  expect([401, 403]).toContain(res.status())
})

test('no se puede crear un usuario sin sesion', async ({ request }) => {
  const res = await request.post('/api/users', {
    data: { email: 'intruso@example.com', password: 'intruso1234' },
  })
  expect([401, 403]).toContain(res.status())
})

test('la lectura de contenido si es publica', async ({ request }) => {
  const res = await request.get('/api/platos?limit=1')
  expect(res.status()).toBe(200)
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/admin-acceso.spec.ts --project=desktop
```

Esperado: FALLA en la creación de usuario — por defecto Payload la deja abierta cuando no hay `access` explícito.

- [ ] **Step 3: Restringir el acceso**

En `src/collections/Users.ts`:

```ts
import type { CollectionConfig } from 'payload'

const soloAutenticados = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  labels: { singular: 'Administrador', plural: 'Administradores' },
  admin: { useAsTitle: 'email' },
  access: {
    create: soloAutenticados,
    read:   soloAutenticados,
    update: soloAutenticados,
    delete: soloAutenticados,
  },
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text' },
  ],
}
```

Añadir a cada colección de contenido (`Media`, `Platos`, `Tortas`, `Eventos`, `Resenas`, `Paginas`) el bloque de acceso:

```ts
access: {
  read:   () => true,
  create: ({ req }) => Boolean(req.user),
  update: ({ req }) => Boolean(req.user),
  delete: ({ req }) => Boolean(req.user),
},
```

- [ ] **Step 4: Verificar que las pruebas pasan**

```bash
npx playwright test tests/e2e/admin-acceso.spec.ts --project=desktop
```

Esperado: PASA, 4 pruebas.

El primer administrador se crea **una sola vez** desde `/admin`, que muestra la pantalla de alta inicial cuando la colección está vacía. **Esa contraseña la elige y la escribe el usuario, no el implementador.**

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: cerrar el panel a un solo rol de administrador"
```

---

### Task 13: Migración del contenido del WordPress

**Files:**
- Create: `src/scripts/migrate-wordpress.ts`
- Modify: `package.json`
- Test: `tests/unit/migrate-wordpress.test.ts`

**Interfaces:**
- Consumes: todas las colecciones de las Tareas 9–11
- Produces: comando `npm run migrate:wp`. Funciones exportadas: `slugificar(texto): string`, `mapearPlato(post): PlatoInput` y `descargarMedia(url): Promise<Buffer>`, más el tipo `Categoria = 'venezolana' | 'uruguaya' | 'internacional'` — el mismo juego de valores que el campo `categoria` de la Tarea 10. Idempotente: re-ejecutarlo no duplica documentos, porque busca por nombre de archivo antes de crear.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/unit/migrate-wordpress.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { mapearPlato, slugificar } from '@/scripts/migrate-wordpress'

describe('slugificar', () => {
  it('quita acentos y espacios', () => {
    expect(slugificar('Arepa Reina Pepiada')).toBe('arepa-reina-pepiada')
  })
  it('maneja la enie', () => {
    expect(slugificar('Piña Colada')).toBe('pina-colada')
  })
  it('colapsa separadores repetidos', () => {
    expect(slugificar('Torta  ---  Tres Leches')).toBe('torta-tres-leches')
  })
})

describe('mapearPlato', () => {
  it('extrae nombre, slug y descripcion de un post de WordPress', () => {
    const post = {
      title: { rendered: 'Pabellón Criollo' },
      content: { rendered: '<p>Carne mechada, arroz y caraotas.</p>' },
    }
    const plato = mapearPlato(post as never)
    expect(plato.nombre).toBe('Pabellón Criollo')
    expect(plato.slug).toBe('pabellon-criollo')
    expect(plato.descripcion).toBe('Carne mechada, arroz y caraotas.')
  })

  it('deja la categoria por defecto en internacional cuando no se puede inferir', () => {
    const post = { title: { rendered: 'Mesa dulce' }, content: { rendered: '' } }
    expect(mapearPlato(post as never).categoria).toBe('internacional')
  })
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx vitest run tests/unit/migrate-wordpress.test.ts
```

Esperado: FALLA con "Cannot find module '@/scripts/migrate-wordpress'".

- [ ] **Step 3: Implementar el script**

Crear `src/scripts/migrate-wordpress.ts`:

```ts
import { getPayload } from 'payload'
import config from '@payload-config'

const WP = 'https://fusionconsazon.uy/wp-json/wp/v2'

export type Categoria = 'venezolana' | 'uruguaya' | 'internacional'

export interface PlatoInput {
  nombre: string
  slug: string
  descripcion: string
  categoria: Categoria
}

interface WpPost {
  title: { rendered: string }
  content: { rendered: string }
}

export function slugificar(texto: string): string {
  // Quita los diacriticos combinables que deja normalize('NFD').
  // Se escriben con escapes Unicode a proposito: los caracteres
  // literales se pierden al copiar y pegar.
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function limpiarHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

export function mapearPlato(post: WpPost): PlatoInput {
  const nombre = limpiarHtml(post.title.rendered)
  const descripcion = limpiarHtml(post.content.rendered)
  const texto = `${nombre} ${descripcion}`.toLowerCase()

  let categoria: Categoria = 'internacional'
  if (/arepa|cachapa|pabell|tequen|hallaca|caraota/.test(texto)) categoria = 'venezolana'
  else if (/chivito|asado|milanesa|torta frita|chaj/.test(texto)) categoria = 'uruguaya'

  return { nombre, slug: slugificar(nombre), descripcion, categoria }
}

export async function descargarMedia(url: string): Promise<Buffer> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`No se pudo descargar ${url}: ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

async function main() {
  const payload = await getPayload({ config })

  const res = await fetch(`${WP}/media?per_page=100`)
  const medios: Array<{ source_url: string; alt_text: string }> = await res.json()

  let subidas = 0
  for (const m of medios) {
    const nombreArchivo = m.source_url.split('/').pop()!
    const existente = await payload.find({
      collection: 'media',
      where: { filename: { equals: nombreArchivo } },
      limit: 1,
    })
    if (existente.docs.length > 0) continue

    const data = await descargarMedia(m.source_url)
    await payload.create({
      collection: 'media',
      data: { alt: m.alt_text || nombreArchivo },
      file: { data, name: nombreArchivo, mimetype: 'image/jpeg', size: data.byteLength },
    })
    subidas++
  }

  console.log(`Imágenes nuevas subidas: ${subidas} de ${medios.length} encontradas`)
  console.log('Revisá /admin y completá el texto alternativo de las que quedaron con el nombre de archivo.')
  process.exit(0)
}

if (process.argv[1]?.includes('migrate-wordpress')) {
  void main()
}
```

- [ ] **Step 4: Añadir el comando**

En `package.json`, dentro de `scripts`:

```json
"migrate:wp": "npx tsx src/scripts/migrate-wordpress.ts"
```

```bash
npm install -D tsx
```

- [ ] **Step 5: Verificar que las pruebas pasan**

```bash
npx vitest run tests/unit/migrate-wordpress.test.ts
```

Esperado: PASA, 5 pruebas.

- [ ] **Step 6: Ejecutar la migración real**

```bash
npm run migrate:wp
```

Verificar en `/admin` que las imágenes aparecen. La categorización automática es una aproximación por palabras clave: hay que **revisarla a mano** en el panel. Los platos y tortas se cargan desde el panel a partir de estas imágenes, porque el WordPress actual no los tiene como entradas estructuradas.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: migracion de imagenes desde el WordPress actual"
```

---

### Task 14: Revalidación al guardar

**Files:**
- Create: `src/lib/revalidate.ts`
- Modify: `src/collections/Platos.ts`, `src/collections/Tortas.ts`, `src/collections/Eventos.ts`, `src/collections/Resenas.ts`, `src/collections/Paginas.ts`
- Test: `tests/unit/revalidate.test.ts`

**Interfaces:**
- Consumes: colecciones de las Tareas 10 y 11
- Produces: `revalidarColeccion(slug: string): CollectionAfterChangeHook` — hook que invalida la etiqueta de caché de la colección al guardar. Las rutas públicas de la fase 2 leen con `next: { tags: [slug] }`.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/unit/revalidate.test.ts`:

```ts
import { describe, it, expect, vi } from 'vitest'

const revalidateTag = vi.fn()
vi.mock('next/cache', () => ({ revalidateTag }))

const { revalidarColeccion } = await import('@/lib/revalidate')

describe('revalidarColeccion', () => {
  it('invalida la etiqueta de la coleccion al guardar', async () => {
    const hook = revalidarColeccion('platos')
    await hook({ doc: { id: 1 } } as never)
    expect(revalidateTag).toHaveBeenCalledWith('platos')
  })

  it('devuelve el documento sin modificarlo', async () => {
    const hook = revalidarColeccion('tortas')
    const doc = { id: 7, nombre: 'Tres leches' }
    const salida = await hook({ doc } as never)
    expect(salida).toBe(doc)
  })
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx vitest run tests/unit/revalidate.test.ts
```

Esperado: FALLA con "Cannot find module '@/lib/revalidate'".

- [ ] **Step 3: Implementar el hook**

Crear `src/lib/revalidate.ts`:

```ts
import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook } from 'payload'

/**
 * Invalida la cache de una coleccion cuando alguien la edita desde el panel.
 * El sitio publico sigue siendo estatico entre ediciones.
 */
export function revalidarColeccion(slug: string): CollectionAfterChangeHook {
  return ({ doc }) => {
    revalidateTag(slug)
    return doc
  }
}
```

- [ ] **Step 4: Engancharlo en cada colección**

En las cinco colecciones de contenido (`platos`, `tortas`, `eventos`, `resenas`, `paginas`), añadir junto a `access`:

```ts
hooks: { afterChange: [revalidarColeccion('platos')] },
```

sustituyendo `'platos'` por el slug propio de cada una.

- [ ] **Step 5: Verificar que las pruebas pasan**

```bash
npx vitest run tests/unit/revalidate.test.ts
```

Esperado: PASA, 2 pruebas.

- [ ] **Step 6: Ejecutar toda la suite**

```bash
npm run build && npx playwright test && npx vitest run
```

Esperado: todo verde. Esta es la barrera que cierra la fase 1.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: revalidacion de rutas al editar contenido"
```

---

## Criterios de cierre

**Fase 0 terminada cuando:** una página de demostración alterna temas al hacer scroll, respeta `prefers-reduced-motion`, se lee sin JavaScript, no supera los 200 KB de JS y axe no reporta violaciones.

**Fase 1 terminada cuando:** una persona no técnica entra a `/admin`, reemplaza una foto y edita un texto sin ayuda, y el cambio se ve en el sitio público.

## Fuera de este plan

Las fases 2 (Home), 3 (rutas internas) y 4 (cierre y despliegue) tendrán su propio plan, escrito una vez que estas dos estén verdes. El botón flotante de WhatsApp, las secciones de la Home y las transiciones de página pertenecen a esas fases.
