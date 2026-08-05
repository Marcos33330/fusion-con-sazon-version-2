# Fusión con Sazón — Plan de implementación, fase 2 (Home)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir la Home de Fusión con Sazón con el nivel de acabado de la referencia: header en píldoras que colapsa, hero fijado que escala, tarjetas desfasadas que llevan a las otras rutas, servicios apilados, reseñas, y movimiento ligado al scroll en todo el recorrido.

**Architecture:** Las secciones viven en `/components/sections` y no saben animar. El comportamiento se les añade envolviéndolas en los componentes de `/components/motion`, que a su vez consultan una única fuente de verdad sobre si el movimiento está activo. Eso permite apagar la fase 2 entera con `prefers-reduced-motion` sin tocar una sola sección.

**Tech Stack:** Next.js 16.3 · React 19.2 · TypeScript · Payload 3.87 · Tailwind CSS 4.3 · GSAP 3.15 (ScrollTrigger, SplitText, Flip) · Lenis 1.3 · Playwright 1.62 · Vitest 4.1

---

## Global Constraints

Valores exactos del spec. Aplican a **todas** las tareas.

- **Color de marca:** `--color-cacao: #33180A` · `--color-frambuesa: #E80541` · `--color-ambar: #F8A010` · `--color-crema: #FDF8F2`. Frambuesa y ámbar son acento y **nunca** ocupan fondo de sección.
- **Un solo easing en todo el sitio:** `cubic-bezier(.16, 1, .3, 1)`, registrado en GSAP como `EASE_MARCA`. No se introduce ningún otro.
- **Tipografía:** Fraunces (display) y Nunito Sans (cuerpo), ya cargadas por `@/lib/fonts`.
- **`prefers-reduced-motion: reduce`** desactiva Lenis, salta la entrada, colapsa las timelines a su estado final y elimina el parallax. Se consulta **siempre** con `useReducedMotion()`; ningún módulo llama a `matchMedia` por su cuenta.
- **Presupuesto de JS:** menos de **160 KB comprimidos bloqueantes** y menos de **200 KB totales**. Medido con `PROD=1`. El total no se mueve. Si una animación no entra, no entra.
- **Las secciones son componentes de servidor.** Sólo los envoltorios de `/motion` y los componentes de `/ui` con estado propio llevan `'use client'`. Es la regla que sostiene el presupuesto.
- **CLS por debajo de 0.1.** Toda imagen declara proporción.
- **`SplitText` y `Flip` se cargan bajo demanda** con `cargarSplitText()` y `cargarFlip()`. Subirlos a un import estático del módulo base rompe una prueba a propósito.
- **Sin formularios.** El único contacto es el botón flotante de WhatsApp al +598 91 842 491, sin texto precargado.
- **Idioma único: español.**
- **El contenido debe leerse con JavaScript desactivado.**
- **La Home es una puerta de entrada, no un muestrario:** lleva tarjetas hacia las otras rutas, no galerías de fotos.
- **El hero abre en cacao**, no en crema.
- Cada tarea termina en commit.

---

## Estructura de archivos

| Archivo | Responsabilidad |
|---|---|
| `src/components/motion/Reveal.tsx` | Aparición por opacidad y desplazamiento al entrar en viewport |
| `src/components/motion/SplitReveal.tsx` | Revelado de titulares línea por línea con SplitText |
| `src/components/motion/Parallax.tsx` | Desplazamiento diferencial de una imagen respecto del scroll |
| `src/components/motion/HeroPin.tsx` | Fija el hero y escala su fondo mientras entra la sección siguiente |
| `src/components/ui/Header.tsx` | Píldoras segmentadas; colapsa al hacer scroll |
| `src/components/ui/BotonWhatsapp.tsx` | Botón flotante presente en todas las rutas |
| `src/components/ui/TarjetaSeccion.tsx` | Tarjeta de la Home con chips y botón que sigue al cursor |
| `src/components/ui/Cursor.tsx` | Cursor propio con el lazo de la marca |
| `src/components/sections/Hero.tsx` | Titular partido sobre cacao |
| `src/components/sections/Tarjetas.tsx` | Columna oscura + fila desfasada hacia las otras rutas |
| `src/components/sections/Nosotros.tsx` | Titular grande a la izquierda, foto a la derecha |
| `src/components/sections/Servicios.tsx` | Filas apiladas numeradas con tono propio |
| `src/components/sections/Resenas.tsx` | Reseñas reales, 5,0 y el sello de mujer empresaria |
| `src/components/sections/Cta.tsx` | Cierre y pie |
| `src/globals/Portadas.ts` | Global de Payload con las fotos editables de la Home |
| `src/lib/media.ts` | Convierte un documento de `media` de Payload en el `FotoTarjeta` que consumen las secciones |
| `src/styles/home.css` | Estilos de las secciones de la Home |

**No pertenecen a este plan:** las rutas `/catering`, `/tortas-y-postres`, `/eventos`, `/nosotros` y `/contacto` con su contenido propio. Son la fase 3. Aquí sólo se enlazan.

---

### Task 1: Global de portadas para la Home

**Files:**
- Create: `src/globals/Portadas.ts`
- Modify: `src/payload.config.ts`
- Test: `tests/e2e/portadas.spec.ts`

**Interfaces:**
- Consumes: colección `media`
- Produces: global `portadas` con los campos `catering`, `tortas` y `eventos`, cada uno una relación de subida a `media`. La Home lo lee con `payload.findGlobal({ slug: 'portadas' })`.

Las tres tarjetas necesitan una foto de portada elegible desde el panel. Un global es lo correcto: hay exactamente una Home.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/portadas.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('el global de portadas responde y es publico', async ({ request }) => {
  const res = await request.get('/api/globals/portadas')
  expect(res.status()).toBe(200)
})

test('el global de portadas declara todas las fotos de la Home', async ({ request }) => {
  const res = await request.get('/api/globals/portadas')
  const json = await res.json()
  for (const campo of [
    'catering',
    'tortas',
    'eventos',
    'nosotrosRetrato',
    'nosotrosFondo',
  ]) {
    expect(json, `falta el campo ${campo}`).toHaveProperty(campo)
  }
})

test('el global de portadas no acepta escritura sin sesion', async ({ request }) => {
  const res = await request.post('/api/globals/portadas', { data: {} })
  expect([401, 403]).toContain(res.status())
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/portadas.spec.ts --project=desktop
```

Esperado: FALLA con 404.

- [ ] **Step 3: Definir el global**

Crear `src/globals/Portadas.ts`:

```ts
import type { GlobalConfig } from 'payload'

import { revalidarColeccion } from '@/lib/revalidate'

export const Portadas: GlobalConfig = {
  slug: 'portadas',
  label: 'Portadas de la página de inicio',
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  admin: {
    description:
      'Las tres fotos que se ven en la página de inicio, una por sección. Elegí las mejores: son lo primero que ve alguien que entra.',
  },
  hooks: { afterChange: [revalidarColeccion('portadas')] },
  fields: [
    { name: 'catering', label: 'Foto de Catering', type: 'upload', relationTo: 'media' },
    { name: 'tortas', label: 'Foto de Tortas y Postres', type: 'upload', relationTo: 'media' },
    { name: 'eventos', label: 'Foto de Eventos', type: 'upload', relationTo: 'media' },
    {
      name: 'nosotrosRetrato',
      label: 'Foto de Herminia y Oscar',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'La foto de ustedes dos. Es el activo más fuerte de la marca: un catering se contrata por confianza, y sus caras hacen eso mejor que cualquier plato.',
      },
    },
    {
      name: 'nosotrosFondo',
      label: 'Foto de fondo de la sección Nosotros',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Paisaje o textura de fondo. Va detrás del retrato y del texto.' },
    },
  ],
}
```

`revalidarColeccion` acepta cualquier slug: sirve igual para globales.

- [ ] **Step 4: Registrarlo**

En `src/payload.config.ts`, importar `Portadas` y añadir junto a `collections`:

```ts
globals: [Portadas],
```

- [ ] **Step 5: Reiniciar y verificar**

Payload carga la configuración al arrancar y empuja el esquema a Postgres. Sin reiniciar, la ruta nueva da 404 **sin ningún error en el log**.

```bash
npx playwright test tests/e2e/portadas.spec.ts --project=desktop
```

Esperado: PASA, 3 pruebas.

- [ ] **Step 6: Escribir el conversor de media**

Las secciones necesitan `{ url, alt, width, height }`, pero Payload devuelve el
documento completo, o sólo un id cuando `depth` es 0, o `null` si el campo está vacío.
Ese caso se resuelve en un solo lugar.

Crear `src/lib/media.ts`:

```ts
export interface FotoTarjeta {
  url: string
  alt: string
  width: number
  height: number
}

/**
 * Normaliza un campo de subida de Payload al formato que consumen las
 * secciones. Devuelve undefined si el campo esta vacio o si viene sin
 * poblar (depth 0 entrega solo el id).
 */
export function foto(campo: unknown): FotoTarjeta | undefined {
  if (!campo || typeof campo !== 'object') return undefined
  const d = campo as Record<string, unknown>
  if (typeof d.url !== 'string') return undefined

  return {
    url: d.url,
    alt: typeof d.alt === 'string' ? d.alt : '',
    width: typeof d.width === 'number' ? d.width : 1200,
    height: typeof d.height === 'number' ? d.height : 900,
  }
}
```

`FotoTarjeta` se define **aquí** y las tareas siguientes la importan de `@/lib/media`,
no de los componentes.

- [ ] **Step 7: Probar el conversor**

Crear `tests/unit/media.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { foto } from '@/lib/media'

describe('foto', () => {
  it('devuelve undefined cuando el campo esta vacio', () => {
    expect(foto(null)).toBeUndefined()
    expect(foto(undefined)).toBeUndefined()
  })

  it('devuelve undefined cuando viene solo el id, sin poblar', () => {
    expect(foto('67c1f0a2')).toBeUndefined()
    expect(foto(42)).toBeUndefined()
  })

  it('normaliza un documento poblado', () => {
    expect(foto({ url: '/api/media/file/a.jpg', alt: 'Torta', width: 800, height: 600 })).toEqual({
      url: '/api/media/file/a.jpg',
      alt: 'Torta',
      width: 800,
      height: 600,
    })
  })

  it('usa proporciones por defecto si faltan, para no romper el CLS', () => {
    const f = foto({ url: '/a.jpg' })
    expect(f?.width).toBeGreaterThan(0)
    expect(f?.height).toBeGreaterThan(0)
  })
})
```

```bash
npx vitest run tests/unit/media.test.ts
```

Esperado: PASA, 4 pruebas.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: global de portadas de la Home y conversor de media"
```

---

### Task 2: Envoltorios de movimiento

**Files:**
- Create: `src/components/motion/Reveal.tsx`, `src/components/motion/SplitReveal.tsx`, `src/components/motion/Parallax.tsx`
- Test: `tests/e2e/motion.spec.ts`

**Interfaces:**
- Consumes: `useReducedMotion()` de `@/lib/motion/useReducedMotion`; `registerGsap`, `gsap`, `ScrollTrigger`, `EASE_MARCA`, `cargarSplitText` de `@/lib/gsap`
- Produces:
  - `<Reveal delay?: number>{children}</Reveal>` — marca su raíz con `data-reveal="pendiente" | "listo"`
  - `<SplitReveal as?: 'h1'|'h2'|'h3'>{texto}</SplitReveal>` — marca con `data-split="listo"` al terminar
  - `<Parallax intensidad?: number>{children}</Parallax>` — marca con `data-parallax="on" | "off"`

Las secciones no saben animar: reciben comportamiento envolviéndose en estos.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/motion.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('los reveals terminan en estado listo y visibles', async ({ page }) => {
  await page.goto('/')
  const reveals = page.locator('[data-reveal]')
  await expect(reveals.first()).toHaveAttribute('data-reveal', 'listo')

  const opacidad = await reveals
    .first()
    .evaluate((e) => parseFloat(getComputedStyle(e).opacity))
  expect(opacidad).toBeGreaterThan(0.99)
})

test('los titulares se parten en lineas', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-split]').first()).toHaveAttribute('data-split', 'listo')
})

test.describe('con reduced-motion', () => {
  test('nada queda invisible ni desplazado', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')

    // El riesgo real de animar por scroll: si el movimiento se apaga pero el
    // estado inicial queda puesto, el contenido se vuelve invisible.
    const invisibles = await page.evaluate(() =>
      [...document.querySelectorAll('[data-reveal], [data-split]')].filter((e) => {
        const s = getComputedStyle(e)
        return parseFloat(s.opacity) < 0.99 || s.visibility === 'hidden'
      }).length,
    )
    expect(invisibles, 'hay contenido invisible bajo reduced-motion').toBe(0)

    await expect(page.locator('[data-parallax]').first()).toHaveAttribute(
      'data-parallax',
      'off',
    )
    await ctx.close()
  })
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/motion.spec.ts --project=desktop
```

Esperado: FALLA — no existe ningún elemento con esos atributos.

- [ ] **Step 3: Implementar Reveal**

Crear `src/components/motion/Reveal.tsx`:

```tsx
'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Bajo reduced-motion se marca listo sin tocar estilos: el contenido
    // ya esta en su estado final porque nunca se le puso el inicial.
    if (reducido) {
      el.dataset.reveal = 'listo'
      return
    }

    let cancelado = false
    let limpiar: (() => void) | undefined

    void (async () => {
      const { registerGsap, gsap, ScrollTrigger, EASE_MARCA } = await import('@/lib/gsap')
      if (cancelado) return
      registerGsap()

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              delay,
              ease: EASE_MARCA,
              onComplete: () => {
                el.dataset.reveal = 'listo'
              },
            },
          )
        },
      })

      limpiar = () => st.kill()
    })()

    return () => {
      cancelado = true
      limpiar?.()
    }
  }, [reducido, delay])

  return (
    <div ref={ref} data-reveal="pendiente" className={className}>
      {children}
    </div>
  )
}
```

Añadir a `src/styles/home.css` (se crea en la tarea 3):

```css
/* El estado inicial se aplica SOLO cuando el movimiento esta activo. Si se
   pusiera siempre, apagar el movimiento dejaria el contenido invisible. */
@media (prefers-reduced-motion: no-preference) {
  [data-reveal='pendiente'] {
    opacity: 0;
  }
}
```

- [ ] **Step 4: Implementar SplitReveal**

Crear `src/components/motion/SplitReveal.tsx`:

```tsx
'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

type Etiqueta = 'h1' | 'h2' | 'h3' | 'p'

export function SplitReveal({
  children,
  as: Etiqueta = 'h2',
  className,
}: {
  children: React.ReactNode
  as?: Etiqueta
  className?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const reducido = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (reducido) {
      el.dataset.split = 'listo'
      return
    }

    let cancelado = false
    let limpiar: (() => void) | undefined

    void (async () => {
      const [{ registerGsap, gsap, ScrollTrigger, EASE_MARCA }, SplitText] = await Promise.all([
        import('@/lib/gsap'),
        import('@/lib/gsap').then((m) => m.cargarSplitText()),
      ])
      if (cancelado) return
      registerGsap()

      const split = new SplitText(el, { type: 'lines', linesClass: 'linea' })

      const tl = gsap.fromTo(
        split.lines,
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.1,
          stagger: 0.08,
          ease: EASE_MARCA,
          paused: true,
          onComplete: () => {
            el.dataset.split = 'listo'
          },
        },
      )

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => tl.play(),
      })

      limpiar = () => {
        st.kill()
        tl.kill()
        split.revert()
      }
    })()

    return () => {
      cancelado = true
      limpiar?.()
    }
  }, [reducido])

  return (
    <Etiqueta
      ref={ref as React.RefObject<HTMLHeadingElement>}
      data-split="pendiente"
      className={className}
    >
      {children}
    </Etiqueta>
  )
}
```

En `src/styles/home.css`:

```css
/* Cada linea necesita recortar su propio desbordamiento para que el texto
   entre "desde abajo" en vez de aparecer de golpe. */
[data-split] .linea {
  overflow: hidden;
  display: block;
}
```

- [ ] **Step 5: Implementar Parallax**

Crear `src/components/motion/Parallax.tsx`:

```tsx
'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

export function Parallax({
  children,
  intensidad = 12,
  className,
}: {
  children: React.ReactNode
  intensidad?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (reducido) {
      el.dataset.parallax = 'off'
      return
    }

    let cancelado = false
    let limpiar: (() => void) | undefined

    void (async () => {
      const { registerGsap, gsap } = await import('@/lib/gsap')
      if (cancelado) return
      registerGsap()

      el.dataset.parallax = 'on'
      const hijo = el.firstElementChild
      if (!hijo) return

      const tw = gsap.fromTo(
        hijo,
        { yPercent: -intensidad },
        {
          yPercent: intensidad,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )

      limpiar = () => {
        tw.scrollTrigger?.kill()
        tw.kill()
        el.dataset.parallax = 'off'
      }
    })()

    return () => {
      cancelado = true
      limpiar?.()
    }
  }, [reducido, intensidad])

  return (
    <div ref={ref} data-parallax="off" className={className} style={{ overflow: 'hidden' }}>
      {children}
    </div>
  )
}
```

- [ ] **Step 6: Verificar contra la Home actual**

Envolver provisoriamente el `h2` de la primera sección de `src/app/(site)/page.tsx` en `<SplitReveal>` y el párrafo en `<Reveal>`, luego:

```bash
npx playwright test tests/e2e/motion.spec.ts --project=desktop
```

Esperado: PASA, 3 pruebas.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: envoltorios de movimiento Reveal, SplitReveal y Parallax"
```

---

### Task 3: Header en píldoras segmentadas que colapsa

**Files:**
- Create: `src/components/ui/Header.tsx`, `src/styles/home.css`
- Modify: `src/app/(site)/layout.tsx`
- Test: `tests/e2e/header.spec.ts`

**Interfaces:**
- Consumes: `useReducedMotion()`
- Produces: `<Header />`. Marca `document.documentElement` con `data-header="abierto" | "colapsado"`. Toma su color de `--navColor`, que ya escribe el observer de tema.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/header.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('el header muestra las cinco rutas al inicio', async ({ page }) => {
  await page.goto('/')
  const nav = page.locator('header nav')
  for (const t of ['Catering', 'Tortas y Postres', 'Eventos', 'Nosotros', 'Contacto']) {
    await expect(nav.getByRole('link', { name: t })).toBeVisible()
  }
})

test('el header colapsa al hacer scroll y vuelve al subir', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-header', 'abierto')

  await page.evaluate(() => window.scrollTo(0, 1200))
  await expect(page.locator('html')).toHaveAttribute('data-header', 'colapsado')

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.locator('html')).toHaveAttribute('data-header', 'abierto')
})

test('el logotipo lleva al inicio', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('header').getByRole('link', { name: /Fusión con Sazón/i })).toHaveAttribute(
    'href',
    '/',
  )
})

test('la navegacion es alcanzable por teclado aunque este colapsada', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => window.scrollTo(0, 1200))
  await expect(page.locator('html')).toHaveAttribute('data-header', 'colapsado')

  // Colapsar no puede sacar los enlaces del arbol de accesibilidad: quien
  // navega por teclado quedaria sin poder moverse por el sitio.
  const enlaces = await page.locator('header nav a').count()
  expect(enlaces).toBe(5)
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/header.spec.ts --project=desktop
```

Esperado: FALLA — no hay `header`.

- [ ] **Step 3: Implementar el header**

Crear `src/components/ui/Header.tsx`:

```tsx
'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

const RUTAS = [
  { href: '/catering', texto: 'Catering' },
  { href: '/tortas-y-postres', texto: 'Tortas y Postres' },
  { href: '/eventos', texto: 'Eventos' },
  { href: '/nosotros', texto: 'Nosotros' },
  { href: '/contacto', texto: 'Contacto' },
]

export function Header() {
  const [abierto, setAbierto] = useState(true)

  useEffect(() => {
    const UMBRAL = 400
    const alEscrolear = () => {
      const arriba = window.scrollY < UMBRAL
      setAbierto(arriba)
      document.documentElement.dataset.header = arriba ? 'abierto' : 'colapsado'
    }

    alEscrolear()
    window.addEventListener('scroll', alEscrolear, { passive: true })
    return () => window.removeEventListener('scroll', alEscrolear)
  }, [])

  return (
    <header className="cabecera" data-abierto={abierto}>
      <Link href="/" className="pildora marca">
        Fusión con Sazón
      </Link>

      {/* Los enlaces NO se desmontan al colapsar: se ocultan visualmente pero
          siguen en el arbol de accesibilidad y alcanzables por teclado. */}
      <nav className="pildora navegacion" aria-label="Principal">
        {RUTAS.map((r) => (
          <Link key={r.href} href={r.href} className="enlace">
            <span className="enlace-texto">{r.texto}</span>
            <span className="enlace-texto enlace-copia" aria-hidden="true">
              {r.texto}
            </span>
          </Link>
        ))}
      </nav>

      <a href="https://wa.me/59891842491" className="pildora menu" aria-label="Escribinos por WhatsApp">
        <span aria-hidden="true">•••</span>
      </a>
    </header>
  )
}
```

- [ ] **Step 4: Escribir los estilos**

Crear `src/styles/home.css` con lo de la tarea 2 más:

```css
.cabecera {
  position: fixed;
  top: 1.2rem;
  left: 50%;
  translate: -50% 0;
  z-index: 50;
  display: flex;
  gap: 0.5rem;
  font-family: var(--font-body), system-ui, sans-serif;
  font-size: 0.9375rem;
}

.pildora {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 0.9rem 1.5rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-cacao) 88%, transparent);
  backdrop-filter: blur(1.2rem);
  color: var(--color-crema);
  text-decoration: none;
  transition:
    opacity 0.5s var(--ease),
    scale 0.5s var(--ease),
    translate 0.5s var(--ease);
}

/* Colapsar oculta la navegacion visualmente sin sacarla del arbol de
   accesibilidad: sigue enfocable y anunciable. */
.cabecera[data-abierto='false'] .navegacion {
  opacity: 0;
  scale: 0.9;
  translate: 0 -0.5rem;
  pointer-events: none;
}

.cabecera[data-abierto='false'] .navegacion:focus-within {
  opacity: 1;
  scale: 1;
  translate: 0 0;
  pointer-events: auto;
}

/* Intercambio de texto en hover: dos copias apiladas que se desplazan. */
.enlace {
  position: relative;
  display: block;
  overflow: hidden;
  height: 1.2em;
  color: inherit;
  text-decoration: none;
}

.enlace-texto {
  display: block;
  transition: translate 0.45s var(--ease);
}

.enlace-copia {
  position: absolute;
  inset: 0;
  translate: 0 100%;
}

.enlace:hover .enlace-texto {
  translate: 0 -100%;
}

@media (prefers-reduced-motion: reduce) {
  .pildora,
  .enlace-texto {
    transition: none;
  }
  .enlace:hover .enlace-texto {
    translate: 0;
  }
  .enlace-copia {
    display: none;
  }
}

@media (max-width: 900px) {
  .cabecera .navegacion {
    display: none;
  }
}
```

- [ ] **Step 5: Montarlo en el layout**

En `src/app/(site)/layout.tsx`, importar `'@/styles/home.css'` y `Header`, y renderizar `<Header />` justo después del enlace de salto.

- [ ] **Step 6: Verificar**

```bash
npx playwright test tests/e2e/header.spec.ts
```

Esperado: PASA, 4 pruebas en los tres viewports.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: header en pildoras segmentadas que colapsa al scrollear"
```

---

### Task 4: Hero fijado con titular partido

**Files:**
- Create: `src/components/sections/Hero.tsx`, `src/components/motion/HeroPin.tsx`
- Modify: `src/app/(site)/page.tsx`, `src/styles/home.css`
- Test: `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes: `useReducedMotion()`, `@/lib/gsap`
- Produces: `<Hero foto={{ url, alt, width, height }} />`. `HeroPin` marca su raíz con `data-pin="on" | "off"`.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/hero.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('el hero abre en cacao', async ({ page }) => {
  await page.goto('/')
  const hero = page.locator('section[data-seccion="hero"]')
  await expect(hero).toHaveAttribute('data-theme', 'dark')
  await expect.poll(async () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor),
  ).toBe('rgb(51, 24, 10)')
})

test('el titular esta partido en dos bloques', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-hero-izq]')).toContainText('Fusión')
  await expect(page.locator('[data-hero-der]')).toContainText('Sazón')
})

test('la palabra acentuada lleva el degradado de marca', async ({ page }) => {
  await page.goto('/')
  const fondo = await page
    .locator('.acento')
    .first()
    .evaluate((e) => getComputedStyle(e).backgroundImage)
  expect(fondo).toContain('gradient')
  expect(fondo).toContain('248, 160, 16') // ambar
  expect(fondo).toContain('232, 5, 65') // frambuesa
})

test.describe('con reduced-motion', () => {
  test('el hero no se fija', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')
    await expect(page.locator('[data-pin]')).toHaveAttribute('data-pin', 'off')
    await ctx.close()
  })
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/hero.spec.ts --project=desktop
```

Esperado: FALLA.

- [ ] **Step 3: Implementar HeroPin**

Crear `src/components/motion/HeroPin.tsx`:

```tsx
'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

export function HeroPin({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (reducido) {
      el.dataset.pin = 'off'
      return
    }

    let cancelado = false
    let limpiar: (() => void) | undefined

    void (async () => {
      const { registerGsap, gsap, ScrollTrigger } = await import('@/lib/gsap')
      if (cancelado) return
      registerGsap()

      const fondo = el.querySelector('[data-hero-fondo]')
      if (!fondo) return

      el.dataset.pin = 'on'

      const tw = gsap.to(fondo, {
        scale: 1.6,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          pin: true,
          pinSpacing: false,
          scrub: true,
        },
      })

      limpiar = () => {
        tw.scrollTrigger?.kill()
        tw.kill()
        el.dataset.pin = 'off'
      }
    })()

    return () => {
      cancelado = true
      limpiar?.()
    }
  }, [reducido])

  return (
    <div ref={ref} data-pin="off">
      {children}
    </div>
  )
}
```

- [ ] **Step 4: Implementar Hero**

Crear `src/components/sections/Hero.tsx`:

```tsx
import Image from 'next/image'
import { HeroPin } from '@/components/motion/HeroPin'

import type { FotoTarjeta as FotoHero } from '@/lib/media'

export function Hero({ foto }: { foto?: FotoHero }) {
  return (
    <HeroPin>
      <section data-seccion="hero" data-theme="dark" className="hero">
        {foto ? (
          <div data-hero-fondo className="hero-fondo">
            <Image
              src={foto.url}
              alt={foto.alt}
              width={foto.width}
              height={foto.height}
              priority
              sizes="100vw"
            />
          </div>
        ) : null}

        <h1 className="hero-titular">
          <span data-hero-izq className="hero-parte">
            Fusión
          </span>
          <span data-hero-der className="hero-parte">
            con <em className="acento">Sazón</em>
          </span>
        </h1>

        <p className="hero-pie">Montevideo · La Unión</p>
      </section>
    </HeroPin>
  )
}
```

- [ ] **Step 5: Estilos del hero**

Añadir a `src/styles/home.css`:

```css
.hero {
  position: relative;
  min-height: 100svh;
  display: grid;
  align-content: center;
  overflow: hidden;
  padding: 6rem clamp(1.5rem, 5vw, 6rem);
}

.hero-fondo {
  position: absolute;
  inset: 0;
  z-index: 0;
  will-change: transform;
}

.hero-fondo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.45;
}

.hero-titular {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 2rem;
  margin: 0;
}

/* El titular se separa hacia los bordes pero con un maximo: "Fusión con
   Sazón" tiene 16 caracteres y anclarlo al viewport romperia la lectura
   como frase unica. */
.hero-parte {
  display: block;
}

.hero-pie {
  position: relative;
  z-index: 1;
  margin-top: 2rem;
  font-size: 0.875rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--fg) 55%, transparent);
}

@media (min-width: 1100px) {
  .hero-titular {
    flex-wrap: nowrap;
  }
}
```

- [ ] **Step 6: Usarlo en la Home**

En `src/app/(site)/page.tsx`, reemplazar la sección de hero provisoria por `<Hero foto={...} />`, tomando la foto del global `portadas.catering` si existe.

- [ ] **Step 7: Verificar**

```bash
npx playwright test tests/e2e/hero.spec.ts
```

Esperado: PASA, 4 pruebas.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: hero fijado con titular partido y acento en degradado"
```

---

### Task 5: Sección de tarjetas hacia las otras rutas

**Files:**
- Create: `src/components/sections/Tarjetas.tsx`, `src/components/ui/TarjetaSeccion.tsx`
- Modify: `src/app/(site)/page.tsx`, `src/styles/home.css`
- Test: `tests/e2e/tarjetas.spec.ts`

**Interfaces:**
- Consumes: global `portadas` (tarea 1), `Reveal` y `Parallax` (tarea 2)
- Produces: `<Tarjetas portadas={...} />` y `<TarjetaSeccion href titulo etiquetas foto indice />`

Es la sección que define la Home: **una puerta de entrada, no un muestrario.**

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/tarjetas.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('hay exactamente tres tarjetas y llevan a las tres rutas', async ({ page }) => {
  await page.goto('/')
  const tarjetas = page.locator('[data-tarjeta]')
  await expect(tarjetas).toHaveCount(3)

  const destinos = await tarjetas.evaluateAll((els) =>
    els.map((e) => e.querySelector('a')?.getAttribute('href')),
  )
  expect(destinos.sort()).toEqual(['/catering', '/eventos', '/tortas-y-postres'])
})

test('la columna de la izquierda va en cacao y tiene el enlace de ver todo', async ({ page }) => {
  await page.goto('/')
  const panel = page.locator('[data-tarjetas-panel]')
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('link', { name: /ver toda la carta/i })).toHaveAttribute(
    'href',
    '/catering',
  )
})

test('la Home NO es una galeria de fotos sueltas', async ({ page }) => {
  await page.goto('/')
  // La Home invita a entrar; el muestrario vive en las rutas internas.
  const imagenes = await page.locator('main img').count()
  expect(imagenes, 'demasiadas imagenes para una puerta de entrada').toBeLessThanOrEqual(6)
})

test('en escritorio las tarjetas van desfasadas entre si', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const tops = await page
    .locator('[data-tarjeta]')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)))
  expect(new Set(tops).size, 'las tarjetas estan todas a la misma altura').toBeGreaterThan(1)
})

test('en movil las tarjetas se apilan sin desfase', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const margenes = await page
    .locator('[data-tarjeta]')
    .evaluateAll((els) => els.map((e) => getComputedStyle(e).marginTop))
  // En una columna angosta el desfase se lee como error de maquetado.
  expect(new Set(margenes).size).toBe(1)
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/tarjetas.spec.ts --project=desktop
```

Esperado: FALLA.

- [ ] **Step 3: Implementar TarjetaSeccion**

Crear `src/components/ui/TarjetaSeccion.tsx`:

```tsx
import Image from 'next/image'
import Link from 'next/link'
import { Parallax } from '@/components/motion/Parallax'
import type { FotoTarjeta } from '@/lib/media'

export function TarjetaSeccion({
  href,
  titulo,
  etiquetas,
  foto,
  indice,
}: {
  href: string
  titulo: string
  etiquetas: string[]
  foto?: FotoTarjeta
  indice: number
}) {
  return (
    <article data-tarjeta data-indice={indice} className="tarjeta-seccion">
      <Link href={href} className="tarjeta-enlace">
        <Parallax intensidad={8} className="tarjeta-foto">
          {foto ? (
            <Image
              src={foto.url}
              alt={foto.alt}
              width={foto.width}
              height={foto.height}
              sizes="(max-width: 900px) 100vw, 30vw"
            />
          ) : (
            <span className="tarjeta-vacia" aria-hidden="true" />
          )}
        </Parallax>

        <div className="tarjeta-info">
          <h3 className="tarjeta-titulo">{titulo}</h3>
          <ul className="chips">
            {etiquetas.map((e) => (
              <li key={e} className="chip">
                {e}
              </li>
            ))}
          </ul>
          <span className="tarjeta-cta" aria-hidden="true">
            Ver más
          </span>
        </div>
      </Link>
    </article>
  )
}
```

- [ ] **Step 4: Implementar la sección**

Crear `src/components/sections/Tarjetas.tsx`:

```tsx
import Link from 'next/link'
import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'
import { TarjetaSeccion } from '@/components/ui/TarjetaSeccion'
import type { FotoTarjeta } from '@/lib/media'

export interface Portadas {
  catering?: FotoTarjeta
  tortas?: FotoTarjeta
  eventos?: FotoTarjeta
}

export function Tarjetas({ portadas }: { portadas: Portadas }) {
  const items = [
    {
      href: '/catering',
      titulo: 'Catering',
      etiquetas: ['Venezolana', 'Uruguaya', 'Internacional'],
      foto: portadas.catering,
    },
    {
      href: '/tortas-y-postres',
      titulo: 'Tortas y Postres',
      etiquetas: ['Tortas', 'Mesa dulce'],
      foto: portadas.tortas,
    },
    {
      href: '/eventos',
      titulo: 'Eventos',
      etiquetas: ['Cumpleaños', 'Casamientos', 'Empresas'],
      foto: portadas.eventos,
    },
  ]

  return (
    <section data-seccion="tarjetas" data-theme="light" className="seccion-tarjetas">
      <div data-tarjetas-panel className="tarjetas-panel">
        <SplitReveal as="h2" className="tarjetas-titulo">
          Nuestra cocina
        </SplitReveal>
        <Reveal>
          <p className="entrada">
            Cocina venezolana, uruguaya e internacional, y una mesa dulce que se acuerda de
            cada celebración.
          </p>
        </Reveal>
        <Link href="/catering" className="tarjetas-todo">
          Ver toda la carta <span aria-hidden="true">◆</span>
        </Link>
      </div>

      <div className="tarjetas-fila">
        {items.map((it, i) => (
          <TarjetaSeccion key={it.href} {...it} indice={i} />
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Estilos, con el desfase**

Añadir a `src/styles/home.css`:

```css
.seccion-tarjetas {
  display: grid;
  gap: 2rem;
  padding: 8rem clamp(1.5rem, 5vw, 6rem);
}

.tarjetas-panel {
  background: var(--color-cacao);
  color: var(--color-crema);
  border-radius: 0.75rem;
  padding: clamp(2rem, 4vw, 3.5rem);
  display: grid;
  align-content: start;
  gap: 1.25rem;
}

.tarjetas-todo {
  justify-self: start;
  margin-top: auto;
  padding: 1rem 1.75rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-crema) 12%, transparent);
  color: var(--color-crema);
  text-decoration: none;
}

.tarjetas-fila {
  display: grid;
  gap: 1rem;
}

.tarjeta-seccion {
  margin: 0;
}

.tarjeta-enlace {
  display: block;
  color: inherit;
  text-decoration: none;
}

.tarjeta-foto {
  border-radius: 0.5rem;
  aspect-ratio: 3 / 4;
  background: color-mix(in srgb, var(--fg) 8%, transparent);
}

.tarjeta-foto img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tarjeta-titulo {
  margin: 1rem 0 0.5rem;
  font-size: var(--t-cuerpo);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
  list-style: none;
  opacity: 0;
  transition: opacity 0.4s var(--ease);
}

.chip {
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--fg) 10%, transparent);
  font-size: 0.8125rem;
}

.tarjeta-enlace:hover .chips,
.tarjeta-enlace:focus-visible .chips {
  opacity: 1;
}

@media (min-width: 900px) {
  .seccion-tarjetas {
    grid-template-columns: minmax(18rem, 1fr) 2fr;
    align-items: start;
  }

  .tarjetas-fila {
    grid-template-columns: repeat(3, 1fr);
    align-items: start;
  }

  /* El desfase vertical: no es una grilla pareja, y ese desnivel es lo que
     da el aire editorial de la referencia. */
  .tarjeta-seccion[data-indice='0'] {
    margin-top: 0;
  }
  .tarjeta-seccion[data-indice='1'] {
    margin-top: 4rem;
  }
  .tarjeta-seccion[data-indice='2'] {
    margin-top: 1.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .chips {
    opacity: 1;
    transition: none;
  }
}
```

- [ ] **Step 6: Usarla en la Home**

En `src/app/(site)/page.tsx`, leer el global y pasar las portadas:

```tsx
const portadas = await payload.findGlobal({ slug: 'portadas', depth: 1 })
```

Reemplazar la galería de 12 fotos por `<Tarjetas portadas={...} />`.

- [ ] **Step 7: Verificar**

```bash
npx playwright test tests/e2e/tarjetas.spec.ts
```

Esperado: PASA, 5 pruebas.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: seccion de tarjetas desfasadas hacia las otras rutas"
```

---

### Task 6: Nosotros y Servicios apilados

**Files:**
- Create: `src/components/sections/Nosotros.tsx`, `src/components/sections/Servicios.tsx`
- Modify: `src/app/(site)/page.tsx`, `src/styles/home.css`
- Test: `tests/e2e/secciones.spec.ts`

**Interfaces:**
- Consumes: `SplitReveal`, `Reveal`, `Parallax`; colección `paginas` con slug `nosotros`
- Produces: `<Nosotros texto={string[]} foto?={FotoTarjeta} />` y `<Servicios />`

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/secciones.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('Nosotros muestra el texto real del negocio', async ({ page }) => {
  await page.goto('/')
  const s = page.locator('section[data-seccion="nosotros"]')
  await expect(s).toContainText('Herminia')
  await expect(s).toContainText('Oscar')
})

test('Nosotros lleva foto de fondo y el retrato de la pareja', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-nosotros-fondo]')).toBeAttached()
  await expect(page.locator('[data-nosotros-retrato]')).toBeAttached()
})

test('Nosotros enlaza a su pagina completa', async ({ page }) => {
  await page.goto('/')
  const s = page.locator('section[data-seccion="nosotros"]')
  await expect(s.getByRole('link', { name: /leer más/i })).toHaveAttribute('href', '/nosotros')
})

test('el texto sobre la foto de fondo mantiene contraste suficiente', async ({ page }) => {
  await page.goto('/')
  // Una foto de fondo detras de texto es la via mas facil de romper el
  // contraste. Debe existir una capa que garantice legibilidad pase lo que
  // pase con la foto que carguen desde el panel.
  const capa = page.locator('[data-nosotros-velo]')
  await expect(capa).toBeAttached()
})

test('Servicios lista las tres lineas numeradas', async ({ page }) => {
  await page.goto('/')
  const filas = page.locator('[data-servicio]')
  await expect(filas).toHaveCount(3)
  await expect(filas.nth(0)).toContainText('Catering')
  await expect(filas.nth(1)).toContainText('Tortas y Postres')
  await expect(filas.nth(2)).toContainText('Eventos')
})

test('cada fila de servicios tiene su propio tono de fondo', async ({ page }) => {
  await page.goto('/')
  const fondos = await page
    .locator('[data-servicio]')
    .evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor))
  expect(new Set(fondos).size, 'las tres filas tienen el mismo fondo').toBe(3)
})

test('los servicios estan numerados 01, 02 y 03', async ({ page }) => {
  await page.goto('/')
  const numeros = await page
    .locator('[data-servicio] .servicio-numero')
    .allTextContents()
  expect(numeros).toEqual(['01', '02', '03'])
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/secciones.spec.ts --project=desktop
```

Esperado: FALLA.

- [ ] **Step 3: Implementar Nosotros**

Crear `src/components/sections/Nosotros.tsx`:

```tsx
import Image from 'next/image'
import Link from 'next/link'
import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'
import { Parallax } from '@/components/motion/Parallax'
import type { FotoTarjeta } from '@/lib/media'

/**
 * Composicion calcada del sitio actual: paisaje de fondo a sangre, el
 * retrato de Herminia y Oscar en primer plano a la izquierda, y la columna
 * de texto a la derecha con el enlace a la pagina completa.
 *
 * El retrato es el activo mas fuerte de la marca: un catering se contrata
 * por confianza, y sus caras hacen eso mejor que cualquier plato.
 */
export function Nosotros({
  texto,
  retrato,
  fondo,
}: {
  texto: string[]
  retrato?: FotoTarjeta
  fondo?: FotoTarjeta
}) {
  return (
    <section data-seccion="nosotros" data-theme="light" className="seccion-nosotros">
      {fondo ? (
        <Parallax intensidad={5} className="nosotros-fondo">
          <Image
            data-nosotros-fondo
            src={fondo.url}
            alt=""
            width={fondo.width}
            height={fondo.height}
            sizes="100vw"
          />
        </Parallax>
      ) : null}

      {/* Capa de legibilidad: la foto de fondo la eligen desde el panel y
          no se puede saber si tendra zonas claras detras del texto. */}
      <div data-nosotros-velo className="nosotros-velo" aria-hidden="true" />

      <div className="nosotros-contenido">
        {retrato ? (
          <div className="nosotros-retrato">
            <Image
              data-nosotros-retrato
              src={retrato.url}
              alt="Herminia y Oscar, de Fusión con Sazón"
              width={retrato.width}
              height={retrato.height}
              sizes="(max-width: 900px) 80vw, 45vw"
            />
          </div>
        ) : null}

        <div className="nosotros-texto">
          <SplitReveal as="h2">Nosotros</SplitReveal>

          {texto.map((p, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <p className="entrada">{p}</p>
            </Reveal>
          ))}

          <Link href="/nosotros" className="cta-boton">
            Leer más
          </Link>
        </div>
      </div>
    </section>
  )
}
```

La `alt` del fondo va vacía a propósito: es decorativa, y describirla sólo agrega ruido a un lector de pantalla. La del retrato sí nombra a las personas, que es información real.

- [ ] **Step 4: Implementar Servicios**

Crear `src/components/sections/Servicios.tsx`:

```tsx
import Link from 'next/link'
import { SplitReveal } from '@/components/motion/SplitReveal'

const SERVICIOS = [
  { numero: '01', titulo: 'Catering', href: '/catering' },
  { numero: '02', titulo: 'Tortas y Postres', href: '/tortas-y-postres' },
  { numero: '03', titulo: 'Eventos', href: '/eventos' },
]

export function Servicios() {
  return (
    <section data-seccion="servicios" data-theme="light" className="seccion-servicios">
      <SplitReveal as="h2" className="servicios-titulo">
        Qué hacemos
      </SplitReveal>

      <ol className="servicios-lista">
        {SERVICIOS.map((s, i) => (
          <li key={s.href} data-servicio data-tono={i} className="servicio">
            <Link href={s.href} className="servicio-enlace">
              <span className="servicio-titulo">{s.titulo}</span>
              <span className="servicio-numero">{s.numero}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
```

- [ ] **Step 5: Estilos**

Añadir a `src/styles/home.css`:

```css
.seccion-nosotros,
.seccion-servicios {
  padding: 8rem clamp(1.5rem, 5vw, 6rem);
}

.seccion-nosotros {
  position: relative;
  isolation: isolate;
  overflow: hidden;
}

.nosotros-fondo {
  position: absolute;
  inset: 0;
  z-index: -2;
}

.nosotros-fondo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Garantiza contraste sin importar que foto carguen desde el panel. */
.nosotros-velo {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(
    100deg,
    color-mix(in srgb, var(--color-crema) 35%, transparent) 0%,
    color-mix(in srgb, var(--color-crema) 88%, transparent) 55%
  );
}

.nosotros-contenido {
  display: grid;
  gap: 2rem;
  align-items: center;
}

.nosotros-retrato img {
  width: 100%;
  height: auto;
  /* Sin recorte: la foto viene recortada del fondo y el encuadre importa. */
  object-fit: contain;
}

.nosotros-texto {
  display: grid;
  gap: 1.25rem;
  justify-items: start;
}

.nosotros-texto h2 {
  font-size: clamp(2.5rem, 1.5rem + 4vw, 4.5rem);
}

.servicios-lista {
  list-style: none;
  margin: 3rem 0 0;
  padding: 0;
}

/* Cada fila con su tono: la escala neutra derivada del cacao va aclarando
   hacia abajo, igual que en la referencia. */
.servicio[data-tono='0'] {
  background: var(--color-n-6);
}
.servicio[data-tono='1'] {
  background: var(--color-n-5);
}
.servicio[data-tono='2'] {
  background: var(--color-n-4);
}

.servicio-enlace {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 2rem;
  padding: clamp(1.5rem, 3vw, 2.5rem);
  color: var(--color-cacao);
  text-decoration: none;
}

.servicio-titulo {
  font-family: var(--font-display), Georgia, serif;
  font-size: var(--t-titulo);
}

.servicio-numero {
  font-family: var(--font-display), Georgia, serif;
  font-size: var(--t-titulo);
  opacity: 0.6;
}

@media (min-width: 900px) {
  .nosotros-contenido {
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
  }

  /* Las filas se apilan al scrollear: cada una queda fija bajo la anterior. */
  .servicio {
    position: sticky;
    top: 6rem;
  }
}

@media (max-width: 899px) {
  /* En movil el retrato compite con el texto por un ancho que no alcanza:
     el velo se vuelve opaco y el retrato pasa a ser secundario. */
  .nosotros-velo {
    background: color-mix(in srgb, var(--color-crema) 90%, transparent);
  }
}
```

- [ ] **Step 6: Usarlas en la Home**

En `src/app/(site)/page.tsx`, montar `<Servicios />` y `<Nosotros>` con el texto real, pasándole el retrato y el fondo del global:

```tsx
<Nosotros
  texto={[
    'Somos una pareja que desde que nos conocimos hemos tenido pasión por la comida y los postres, los sabores que se pueden fusionar y lograr un producto con ese sabor a hogar.',
    'Desde hace 20 años cada uno se especializó de manera empírica a desarrollar alimentos tanto salados como dulces, comercializándolo solo hacia la familia y amigos.',
  ]}
  retrato={foto(portadas.nosotrosRetrato)}
  fondo={foto(portadas.nosotrosFondo)}
/>
```

Ese texto es el del sitio actual, literal. **No se reescribe ni se adorna:** es la voz de ellos.

- [ ] **Step 7: Verificar**

```bash
npx playwright test tests/e2e/secciones.spec.ts
```

Esperado: PASA, 7 pruebas.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: secciones Nosotros y Servicios apilados"
```

---

### Task 7: Reseñas y cierre, con el botón flotante de WhatsApp

**Files:**
- Create: `src/components/sections/Resenas.tsx`, `src/components/sections/Cta.tsx`, `src/components/ui/BotonWhatsapp.tsx`
- Modify: `src/app/(site)/page.tsx`, `src/app/(site)/layout.tsx`, `src/styles/home.css`
- Test: `tests/e2e/resenas.spec.ts`, `tests/e2e/whatsapp.spec.ts`

**Interfaces:**
- Consumes: colección `resenas`
- Produces: `<Resenas items={Resena[]} />` donde `Resena = { id, texto, autor, estrellas, fecha?, fuente }`; `<Cta />`; `<BotonWhatsapp />`

- [ ] **Step 1: Escribir las pruebas que fallan**

Crear `tests/e2e/whatsapp.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('el boton flotante abre el chat sin texto precargado', async ({ page }) => {
  await page.goto('/')
  const boton = page.locator('[data-whatsapp]')
  await expect(boton).toBeVisible()

  const href = await boton.getAttribute('href')
  expect(href).toContain('wa.me/59891842491')
  // Sin mensaje precargado: fue una decision explicita del cliente.
  expect(href).not.toContain('text=')
})

test('el sitio no tiene formularios', async ({ page }) => {
  await page.goto('/')
  expect(await page.locator('main form').count()).toBe(0)
  expect(await page.locator('main input').count()).toBe(0)
})

test('el boton tiene nombre accesible', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-whatsapp]')).toHaveAttribute('aria-label', /whatsapp/i)
})
```

Crear `tests/e2e/resenas.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la seccion de resenas existe y muestra la calificacion', async ({ page }) => {
  await page.goto('/')
  const s = page.locator('section[data-seccion="resenas"]')
  await expect(s).toContainText('5,0')
})

test('muestra el sello de mujer empresaria', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('section[data-seccion="resenas"]')).toContainText(
    /mujer empresaria/i,
  )
})

test('enlaza a la ficha real de Google', async ({ page }) => {
  await page.goto('/')
  const enlace = page.locator('section[data-seccion="resenas"] a[href*="google"]')
  await expect(enlace).toHaveAttribute('href', /google\./)
})

test('si no hay resenas cargadas, no se inventa contenido', async ({ page }) => {
  await page.goto('/')
  const citas = page.locator('[data-resena]')
  const n = await citas.count()
  // Se muestran las que haya. Cero es un resultado valido: el spec prohibe
  // rellenar la seccion con texto inventado.
  expect(n).toBeGreaterThanOrEqual(0)
  for (let i = 0; i < n; i++) {
    await expect(citas.nth(i)).not.toBeEmpty()
  }
})
```

- [ ] **Step 2: Ejecutar y verificar que fallan**

```bash
npx playwright test tests/e2e/whatsapp.spec.ts tests/e2e/resenas.spec.ts --project=desktop
```

Esperado: FALLAN.

- [ ] **Step 3: Implementar el botón flotante**

Crear `src/components/ui/BotonWhatsapp.tsx`:

```tsx
export function BotonWhatsapp() {
  return (
    <a
      data-whatsapp
      href="https://wa.me/59891842491"
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp"
      aria-label="Escribinos por WhatsApp"
    >
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="currentColor">
        <path d="M12.04 2A9.9 9.9 0 0 0 2.1 11.9c0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.38a9.9 9.9 0 0 0 4.74 1.21h.01a9.9 9.9 0 0 0 9.9-9.9A9.9 9.9 0 0 0 12.04 2Zm5.8 14.06c-.24.68-1.4 1.3-1.94 1.34-.5.05-.98.22-3.3-.7-2.78-1.1-4.55-3.95-4.69-4.13-.14-.19-1.12-1.5-1.12-2.85 0-1.36.71-2.02.96-2.3.25-.27.55-.34.73-.34h.52c.17 0 .4-.06.62.48.24.57.8 1.97.87 2.11.07.14.12.3.02.49-.1.19-.15.3-.29.47-.14.16-.3.37-.43.49-.14.14-.29.29-.12.57.16.27.73 1.2 1.56 1.95 1.08.96 1.98 1.26 2.26 1.4.28.14.44.12.6-.07.17-.2.7-.81.88-1.09.19-.27.37-.23.63-.14.25.1 1.62.76 1.9.9.27.14.46.2.53.31.07.12.07.68-.17 1.35Z" />
      </svg>
    </a>
  )
}
```

- [ ] **Step 4: Implementar Reseñas y Cta**

Crear `src/components/sections/Resenas.tsx`:

```tsx
import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'

export interface Resena {
  id: string | number
  texto: string
  autor: string
  estrellas: number
  fuente: string
}

const FICHA_GOOGLE =
  'https://www.google.com/maps/place/Fusi%C3%B3n+con+Saz%C3%B3n/@-32.6205075,-55.7846446,7z'

export function Resenas({ items }: { items: Resena[] }) {
  return (
    <section data-seccion="resenas" data-theme="dark" className="seccion-resenas">
      <SplitReveal as="h2">Lo que dicen</SplitReveal>

      <Reveal>
        <p className="resenas-nota">
          <strong className="resenas-puntaje">5,0</strong> en Google · Se identifica como
          mujer empresaria
        </p>
      </Reveal>

      {/* Se muestran las que haya. Si no hay ninguna, no se rellena con texto
          inventado: el spec lo prohibe expresamente. */}
      <ul className="resenas-lista">
        {items.map((r) => (
          <li key={r.id} data-resena className="resena">
            <blockquote>
              <p>{r.texto}</p>
              <footer>
                <cite>{r.autor}</cite>
                <span aria-label={`${r.estrellas} de 5 estrellas`}>
                  {'★'.repeat(r.estrellas)}
                </span>
              </footer>
            </blockquote>
          </li>
        ))}
      </ul>

      <a href={FICHA_GOOGLE} target="_blank" rel="noopener noreferrer" className="resenas-todo">
        Ver las reseñas en Google
      </a>
    </section>
  )
}
```

Crear `src/components/sections/Cta.tsx`:

```tsx
import { SplitReveal } from '@/components/motion/SplitReveal'

export function Cta() {
  return (
    <section data-seccion="cta" data-theme="light" className="seccion-cta">
      <SplitReveal as="h2" className="cta-titulo">
        Cada celebración tiene <em className="acento">sabor a hogar</em>
      </SplitReveal>

      <a
        href="https://wa.me/59891842491"
        target="_blank"
        rel="noopener noreferrer"
        className="cta-boton"
      >
        Escribinos por WhatsApp
      </a>

      <footer className="pie-sitio">
        <p>Montevideo · La Unión · 091 842 491</p>
        <p>
          <a href="https://www.instagram.com/fusionconsazon/" rel="noopener noreferrer">
            Instagram
          </a>{' '}
          ·{' '}
          <a href="https://www.facebook.com/FusionconSazonUruguay" rel="noopener noreferrer">
            Facebook
          </a>
        </p>
      </footer>
    </section>
  )
}
```

- [ ] **Step 5: Estilos**

Añadir a `src/styles/home.css`:

```css
.whatsapp {
  position: fixed;
  right: 1.25rem;
  bottom: 1.25rem;
  z-index: 60;
  display: grid;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 999px;
  background: #25d366;
  color: #fff;
  box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 0.25);
  transition: scale 0.3s var(--ease);
}

.whatsapp:hover {
  scale: 1.06;
}

.seccion-resenas,
.seccion-cta {
  padding: 8rem clamp(1.5rem, 5vw, 6rem);
}

.resenas-puntaje {
  font-family: var(--font-display), Georgia, serif;
  font-size: var(--t-titulo);
  color: var(--color-ambar);
}

.resenas-lista {
  list-style: none;
  margin: 2.5rem 0;
  padding: 0;
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
}

.resena blockquote {
  margin: 0;
  padding: 1.75rem;
  border-radius: 0.75rem;
  background: color-mix(in srgb, var(--fg) 8%, transparent);
}

.resena footer {
  margin-top: 1rem;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.875rem;
  opacity: 0.75;
}

.cta-boton {
  display: inline-block;
  margin-top: 2rem;
  padding: 1.1rem 2rem;
  border-radius: 999px;
  background: var(--color-frambuesa);
  color: var(--color-crema);
  text-decoration: none;
}

.pie-sitio {
  margin-top: 6rem;
  font-size: 0.875rem;
  opacity: 0.7;
}

@media (prefers-reduced-motion: reduce) {
  .whatsapp {
    transition: none;
  }
  .whatsapp:hover {
    scale: 1;
  }
}
```

- [ ] **Step 6: Montarlos**

`<BotonWhatsapp />` va en `src/app/(site)/layout.tsx`, para que esté en todas las rutas. `<Resenas>` y `<Cta>` van al final de la Home. Las reseñas se leen así:

```tsx
const { docs: resenas } = await payload.find({
  collection: 'resenas',
  where: { destacada: { equals: true } },
  limit: 6,
  sort: 'orden',
})
```

- [ ] **Step 7: Verificar**

```bash
npx playwright test tests/e2e/whatsapp.spec.ts tests/e2e/resenas.spec.ts
```

Esperado: PASA, 7 pruebas.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: resenas, cierre y boton flotante de WhatsApp"
```

---

### Task 8: Cursor propio con el lazo de la marca

**Files:**
- Create: `src/components/ui/Cursor.tsx`
- Modify: `src/app/(site)/layout.tsx`, `src/styles/home.css`
- Test: `tests/e2e/cursor.spec.ts`

**Interfaces:**
- Consumes: `useReducedMotion()`
- Produces: `<Cursor />`. Marca `document.documentElement` con `data-cursor="on" | "off"`.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/cursor.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('el cursor propio se activa en escritorio', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-cursor', 'on')
})

test('el cursor muestra "Ver más" al pasar sobre una tarjeta', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  await expect(page.locator('.cursor')).toHaveAttribute('data-etiqueta', '')

  await page.locator('[data-tarjeta]').first().hover()
  await expect(page.locator('.cursor')).toHaveAttribute('data-etiqueta', 'Ver más')
})

test('el cursor propio NO reemplaza el foco de teclado', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const contorno = await page.evaluate(() => {
    const a = document.activeElement as HTMLElement
    return a ? getComputedStyle(a).outlineStyle : 'none'
  })
  expect(contorno).not.toBe('none')
})

test.describe('con reduced-motion', () => {
  test('el cursor propio queda apagado', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-cursor', 'off')
    await ctx.close()
  })
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/cursor.spec.ts --project=desktop
```

Esperado: FALLA.

- [ ] **Step 3: Implementar el cursor**

Crear `src/components/ui/Cursor.tsx`:

```tsx
'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    const root = document.documentElement

    // Solo con puntero fino: en tactil no hay cursor que reemplazar.
    const punteroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    if (!el || reducido || !punteroFino) {
      root.dataset.cursor = 'off'
      return
    }

    root.dataset.cursor = 'on'
    let x = 0
    let y = 0
    let cx = 0
    let cy = 0
    let raf = 0

    const mover = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
    }

    const bucle = () => {
      cx += (x - cx) * 0.18
      cy += (y - cy) * 0.18
      el.style.translate = `${cx}px ${cy}px`
      raf = requestAnimationFrame(bucle)
    }

    // El cursor hace de "boton que sigue al puntero" de la referencia:
    // al entrar en una tarjeta muestra su etiqueta. Es un elemento menos que
    // mantener y no necesita medir posiciones por tarjeta.
    const etiqueta = el.querySelector<HTMLElement>('.cursor-etiqueta')

    const entrar = (e: PointerEvent) => {
      const sobreTarjeta = Boolean((e.target as HTMLElement)?.closest?.('[data-tarjeta]'))
      const texto = sobreTarjeta ? 'Ver más' : ''
      el.dataset.etiqueta = texto
      // El texto se escribe desde aqui: attr() en CSS no puede leer el
      // atributo del elemento padre.
      if (etiqueta) etiqueta.textContent = texto
    }

    window.addEventListener('pointermove', mover, { passive: true })
    window.addEventListener('pointerover', entrar, { passive: true })
    raf = requestAnimationFrame(bucle)

    return () => {
      window.removeEventListener('pointermove', mover)
      window.removeEventListener('pointerover', entrar)
      cancelAnimationFrame(raf)
      root.dataset.cursor = 'off'
    }
  }, [reducido])

  return (
    <div ref={ref} className="cursor" data-etiqueta="" aria-hidden="true">
      <svg viewBox="0 0 40 24" width="40" height="24" fill="none" stroke="currentColor">
        {/* El lazo infinito del logotipo: la union de lo salado y lo dulce. */}
        <path
          d="M10 12c0-4 3-7 6-7s5 3 8 7 5 7 8 7 6-3 6-7-3-7-6-7-5 3-8 7-5 7-8 7-6-3-6-7Z"
          strokeWidth="2"
        />
      </svg>
      <span className="cursor-etiqueta" />
    </div>
  )
}
```

La etiqueta es puramente decorativa: la tarjeta ya es un enlace con texto propio, así que
quien navega por teclado o con lector de pantalla no depende de esto para nada. Por eso el
contenedor va con `aria-hidden`.

- [ ] **Step 4: Estilos**

Añadir a `src/styles/home.css`:

```css
.cursor {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
  margin: -12px 0 0 -20px;
  color: var(--color-frambuesa);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s var(--ease);
}

[data-cursor='on'] .cursor {
  opacity: 1;
}

/* El cursor del sistema se conserva: ocultarlo deja sin referencia a quien
   tenga dificultades de motricidad o baja vision. */
[data-cursor='on'] {
  cursor: auto;
}

/* La etiqueta que aparece sobre las tarjetas, equivalente al boton que sigue
   al puntero en la referencia. */
.cursor-etiqueta {
  position: absolute;
  left: 50%;
  top: 1.75rem;
  translate: -50% 0;
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  background: var(--color-cacao);
  color: var(--color-crema);
  font-family: var(--font-body), system-ui, sans-serif;
  font-size: 0.8125rem;
  white-space: nowrap;
  opacity: 0;
  scale: 0.9;
  transition:
    opacity 0.25s var(--ease),
    scale 0.25s var(--ease);
}

.cursor:not([data-etiqueta='']) .cursor-etiqueta {
  opacity: 1;
  scale: 1;
}
```

- [ ] **Step 5: Montarlo y verificar**

Añadir `<Cursor />` en `src/app/(site)/layout.tsx`.

```bash
npx playwright test tests/e2e/cursor.spec.ts
```

Esperado: PASA, 3 pruebas.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: cursor propio con el lazo de la marca"
```

---

### Task 9: Barrera de la fase 2

**Files:**
- Modify: `tests/e2e/presupuesto.spec.ts`
- Test: toda la suite

**Interfaces:**
- Consumes: todo lo anterior
- Produces: la barrera que cierra la fase. Si esto no pasa, la fase no está terminada.

- [ ] **Step 1: Ejecutar la suite completa en desarrollo**

```bash
npx tsc --noEmit && npx vitest run && npx playwright test
```

Esperado: todo verde. Corregir lo que falle antes de seguir.

- [ ] **Step 2: Medir contra build de producción**

```bash
PROD=1 npx playwright test tests/e2e/presupuesto.spec.ts tests/e2e/a11y.spec.ts --project=desktop
```

Esperado: JS bloqueante por debajo de 160 KB, total por debajo de 200 KB, CLS por debajo de 0.1, axe sin violaciones.

- [ ] **Step 3: Si el presupuesto se pasa, recortar en este orden**

1. Verificar que `SplitText` y `Flip` sigan cargándose bajo demanda y no hayan vuelto a un import estático.
2. Comprobar que GSAP y Lenis sigan importándose dentro de efectos, no en la cabecera de los archivos.
3. Reducir la cantidad de componentes cliente: `Hero`, `Tarjetas`, `Nosotros`, `Servicios`, `Resenas` y `Cta` deben ser componentes de servidor; sólo los envoltorios de `/motion` y los de `/ui` con estado llevan `'use client'`.
4. Como último recurso, quitar el cursor propio, que es el recurso de menor valor por kilobyte.

- [ ] **Step 4: Verificación manual en el navegador**

Abrir `http://localhost:3000` y comprobar a ojo:

- El header colapsa al bajar y vuelve al subir.
- El hero se fija y la foto escala mientras entra la sección siguiente.
- Las tres tarjetas están desfasadas en escritorio y alineadas en móvil.
- Las filas de servicios se apilan.
- El botón de WhatsApp está siempre visible.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "test: barrera de accesibilidad y presupuesto de la fase 2"
```

---

## Criterio de cierre

**Fase 2 terminada cuando:** la Home muestra las seis secciones con su movimiento, el header colapsa, las tarjetas llevan a las tres rutas, todo se lee sin JavaScript, axe no reporta violaciones, y el JS bloqueante sigue por debajo de 160 KB comprimidos.

## Fuera de este plan

- El contenido de `/catering`, `/tortas-y-postres`, `/eventos`, `/nosotros` y `/contacto`. Es la fase 3; aquí sólo se enlazan.
- **La galería de carta con scroll horizontal y contador de índice** (recurso 6 del spec). Vive en `/catering`, no en la Home: la Home es una puerta de entrada. Va con la fase 3, junto con los filtros por cocina animados con `Flip`.
- Las transiciones entre páginas y la entrada con el trazo del lazo: dependen de que existan las otras rutas, así que van con la fase 3.
- Los 20 videos MP4 del WordPress, que siguen fuera del proyecto.
