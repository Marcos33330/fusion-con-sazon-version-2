# Fusión con Sazón — Plan de implementación, fase 3 (rutas internas)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir las seis rutas internas del sitio —`/nosotros`, `/catering`, `/tortas-y-postres`, `/eventos`, `/contacto` y las fichas `[slug]`— con la galería horizontal de escritorio, los filtros por cocina animados con `Flip`, la transición entre páginas y la entrada del lazo, sin salir del presupuesto de rendimiento ni de las reglas de accesibilidad de las fases anteriores.

**Architecture:** Las rutas son componentes de servidor que leen Payload por su API local y entregan HTML completo. El comportamiento se añade envolviendo ese HTML en componentes cliente que reciben `children` ya renderizados en el servidor: `CartaFiltrable` para los filtros y `GaleriaPista` para el contador de la galería. La galería horizontal es CSS, no scroll secuestrado. La transición entre páginas vive en un único `template.tsx` del grupo `(site)`.

**Tech Stack:** Next.js 16.3 · React 19.2 · TypeScript · Payload 3.87 · Postgres (Neon) · Tailwind CSS 4.3 · GSAP 3.15 (ScrollTrigger, Flip) · Lenis 1.3 · Playwright 1.62 · Vitest 4.1

---

## Global Constraints

Valores exactos del spec y del traspaso. Aplican a **todas** las tareas.

- **Color de marca:** `--color-cacao: #33180A` · `--color-frambuesa: #E80541` · `--color-ambar: #F8A010` · `--color-crema: #FDF8F2`. Frambuesa y ámbar son acento y **nunca** ocupan fondo de sección.
- **Un solo easing en todo el sitio:** `cubic-bezier(.16, 1, .3, 1)`, en GSAP como `EASE_MARCA`. No se introduce ningún otro.
- **Tipografía:** Fraunces (display) y Nunito Sans (cuerpo), ya cargadas por `@/lib/fonts`.
- **`prefers-reduced-motion: reduce`** desactiva Lenis, salta la entrada del lazo, salta la transición entre páginas, colapsa las timelines a su estado final y elimina el parallax. Se consulta **siempre** con `useReducedMotion()`; ningún módulo llama a `matchMedia` para esto.
- **Presupuesto:** JS total menos de **240 KB comprimidos** · LCP menos de **2500 ms** · CLS menos de **0,1**. Se mide con `PROD=1`. Si una animación no entra, no entra.
- **Las secciones y las páginas son componentes de servidor.** Sólo los envoltorios de `/motion` y los componentes de `/ui` con estado propio llevan `'use client'`. Es la regla que sostiene el presupuesto.
- **`SplitText` y `Flip` se cargan bajo demanda** con `cargarSplitText()` y `cargarFlip()`. Subirlos a un import estático de `@/lib/gsap` rompe una prueba a propósito.
- **Sin formularios en ninguna ruta.** El único contacto es el botón flotante de WhatsApp al **+598 91 842 491**, sin texto precargado. Hay pruebas que fallan si aparece un `form` o un `input` en el sitio público.
- **Nunca inventar contenido para este negocio.** Los platos, tortas y eventos los cargan Herminia y Oscar desde el panel. Los textos de `/nosotros` y `/contacto` salen de la colección `paginas`, sembrada con el texto literal del sitio actual.
- **Toda imagen declara proporción** (`width` y `height`, o `aspect-ratio` en CSS).
- **El contenido debe leerse con JavaScript desactivado**, en las seis rutas.
- **Idioma único: español.** Sin i18n.
- **Se conservan las URLs del sitio actual:** `/nosotros`, `/catering`, `/tortas-y-postres`, `/eventos`.
- **La galería horizontal es sólo de escritorio.** En móvil, grilla vertical. Ambas vistas leen la misma colección y comparten el mismo DOM.
- Cada tarea termina en commit.

---

## Estado real del contenido, y qué implica

Antes de escribir una línea: **`platos`, `tortas`, `eventos` y `resenas` están vacías.** La migración desde WordPress trajo 261 imágenes pero no creó platos ni tortas, porque el sitio actual no les pone nombre y no corresponde inventarlos. `paginas` sí tiene `nosotros` y `contacto` sembradas con texto literal.

Consecuencias para este plan, todas resueltas en la tarea 1:

1. Las pruebas de galería, filtros y fichas necesitan documentos. Se crean **fixtures con prefijo `e2e-`** desde `global-setup` y se borran en el teardown. No son contenido del negocio: son andamiaje de prueba, reversible.
2. **Toda ruta de listado debe verse bien con cero documentos**, porque ése es el estado que verán los dueños al desplegar. El estado vacío es parte del entregable, no una excepción.
3. Ninguna prueba puede depender de un nombre de plato concreto que no sea de fixture.

---

## Estructura de archivos

| Archivo | Responsabilidad |
|---|---|
| `src/scripts/fixtures-e2e.ts` | Siembra y borra los documentos de prueba con prefijo `e2e-` |
| `tests/global-teardown.ts` | Borra los fixtures al terminar la suite |
| `src/lib/lexical.tsx` | Convierte el richText de Payload a JSX, sin JavaScript de cliente |
| `src/lib/carta.ts` | Normaliza `Plato`, `Torta` y `Evento` al `ItemCarta` que consumen las tarjetas |
| `src/components/ui/EncabezadoRuta.tsx` | Cabecera común de las rutas internas: titular, entrada y tema |
| `src/components/ui/SinContenido.tsx` | Mensaje único de estado vacío, compartido por listados y filtros |
| `src/components/ui/TarjetaCarta.tsx` | Tarjeta de un ítem de carta, con foto, título y chip de cocina |
| `src/components/ui/CartaFiltrable.tsx` | Filtros por cocina animados con `Flip` — cliente |
| `src/components/motion/GaleriaPista.tsx` | Pista horizontal de escritorio con contador de índice — cliente |
| `src/components/motion/LoopDraw.tsx` | Entrada con el trazo del lazo, una vez por sesión — cliente |
| `src/components/motion/Transicion.tsx` | Overlay de transición entre páginas — cliente |
| `src/app/(site)/template.tsx` | Monta la transición en cada navegación del grupo `(site)` |
| `src/app/(site)/nosotros/page.tsx` | Ruta `/nosotros` |
| `src/app/(site)/catering/page.tsx` | Ruta `/catering` |
| `src/app/(site)/catering/[slug]/page.tsx` | Ficha de plato |
| `src/app/(site)/tortas-y-postres/page.tsx` | Ruta `/tortas-y-postres` |
| `src/app/(site)/tortas-y-postres/[slug]/page.tsx` | Ficha de torta |
| `src/app/(site)/eventos/page.tsx` | Ruta `/eventos` |
| `src/app/(site)/contacto/page.tsx` | Ruta `/contacto` |
| `src/components/sections/FichaProducto.tsx` | Cuerpo compartido de las dos fichas |
| `src/styles/rutas.css` | Estilos de las rutas internas |
| `tests/e2e/ayudas.ts` | Helpers compartidos de las pruebas de esta fase |

**Fuera de este plan:**

- El ajuste de generación estática e ISR de las rutas (`dynamic`, `revalidate`, etiquetas de caché). La fase 2 lee Payload directo en el componente de servidor y esta fase mantiene ese patrón; afinarlo es fase 4, junto con el despliegue.
- Los redireccionamientos desde las URLs con barra final del WordPress. Fase 4.
- El **recurso 7 del spec** (chips que aparecen al hover más botón que sigue al cursor) ya se resolvió en la fase 2: los chips están en `TarjetaSeccion` de la Home y el botón que sigue al cursor lo hace `Cursor`, que está montado en el layout y por tanto ya funciona en estas rutas. En la carta el chip de cocina se muestra **siempre**, no al hover: ahí es información que sirve para elegir, no una etiqueta decorativa que conviene esconder.
- Las cinco acciones pendientes del cliente (crear el usuario administrador, elegir portadas, cargar reseñas, describir las 258 imágenes, cargar platos y tortas).

---

### Task 1: Fixtures de contenido para las pruebas

**Files:**
- Create: `src/scripts/fixtures-e2e.ts`, `tests/global-teardown.ts`
- Modify: `tests/global-setup.ts`, `playwright.config.ts`, `package.json`
- Test: `tests/e2e/fixtures.spec.ts`

**Interfaces:**
- Consumes: colecciones `platos`, `tortas`, `eventos`, `media`
- Produces: `sembrar(): Promise<void>` y `limpiar(): Promise<void>` exportadas de `@/scripts/fixtures-e2e`. Tras `sembrar()` existen 4 platos (2 `venezolana`, 2 `uruguaya`, **0 `internacional`**), 3 tortas y 2 eventos, todos con `slug` que empieza por `e2e-`.

El cero de `internacional` es deliberado: es lo que permite probar el estado vacío de un filtro sin borrar contenido a mitad de la suite.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/fixtures.spec.ts`:

```ts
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
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/fixtures.spec.ts --project=desktop
```

Esperado: FALLA — hay 0 documentos con prefijo `e2e-`.

- [ ] **Step 3: Escribir el script de fixtures**

Crear `src/scripts/fixtures-e2e.ts`:

```ts
/**
 * Contenido de prueba para la suite e2e.
 *
 *   node --env-file=.env --import tsx src/scripts/fixtures-e2e.ts sembrar
 *   node --env-file=.env --import tsx src/scripts/fixtures-e2e.ts limpiar
 *
 * Las colecciones platos, tortas y eventos estan vacias en la base real:
 * la migracion desde WordPress no les invento nombres a proposito. Sin
 * documentos no hay forma honesta de probar la galeria, los filtros ni las
 * fichas, asi que la suite siembra los suyos y los borra al terminar.
 *
 * Cada documento creado aqui lleva slug con prefijo "e2e-" y una
 * descripcion que lo declara. Nada mas se toca.
 */
import { readFileSync } from 'node:fs'
import { getPayload } from 'payload'
import config from '@payload-config'

const PREFIJO = 'e2e-'
const AVISO = 'Contenido de prueba automática. Se borra solo al terminar la suite.'

/**
 * Playwright arranca su global-setup sin --env-file, asi que las variables
 * de .env no estan cargadas. Se leen a mano en vez de depender de
 * process.loadEnvFile, que no existe en todas las versiones de Node que
 * declara el package.json.
 */
function cargarEnv(): void {
  if (process.env.DATABASE_URI) return
  for (const linea of readFileSync('.env', 'utf8').split('\n')) {
    const m = linea.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (m) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, '')
  }
}

const PLATOS = [
  { nombre: 'Plato de prueba venezolano uno', slug: 'e2e-plato-ve-1', categoria: 'venezolana' },
  { nombre: 'Plato de prueba venezolano dos', slug: 'e2e-plato-ve-2', categoria: 'venezolana' },
  { nombre: 'Plato de prueba uruguayo uno', slug: 'e2e-plato-uy-1', categoria: 'uruguaya' },
  { nombre: 'Plato de prueba uruguayo dos', slug: 'e2e-plato-uy-2', categoria: 'uruguaya' },
] as const

const TORTAS = [
  { nombre: 'Torta de prueba uno', slug: 'e2e-torta-1' },
  { nombre: 'Torta de prueba dos', slug: 'e2e-torta-2' },
  { nombre: 'Torta de prueba tres', slug: 'e2e-torta-3' },
] as const

const EVENTOS = [
  { titulo: 'Evento de prueba uno', slug: 'e2e-evento-1', fecha: '2026-03-14T00:00:00.000Z' },
  { titulo: 'Evento de prueba dos', slug: 'e2e-evento-2', fecha: '2026-05-22T00:00:00.000Z' },
] as const

async function conectar() {
  cargarEnv()
  return getPayload({ config })
}

/**
 * Borra por prefijo comprobado en JavaScript, no con un where "like".
 * "like" en Postgres busca por contenido, no por comienzo, y un borrado
 * masivo sobre la base real del cliente no es lugar para aproximaciones.
 */
export async function limpiar(): Promise<void> {
  const payload = await conectar()

  for (const collection of ['platos', 'tortas', 'eventos'] as const) {
    const { docs } = await payload.find({ collection, limit: 500, depth: 0 })
    for (const doc of docs) {
      if (typeof doc.slug === 'string' && doc.slug.startsWith(PREFIJO)) {
        await payload.delete({ collection, id: doc.id })
      }
    }
  }
}

export async function sembrar(): Promise<void> {
  const payload = await conectar()

  // Idempotente: se parte siempre de cero para que un run interrumpido no
  // deje la suite con documentos a medias.
  await limpiar()

  const { docs: medios } = await payload.find({
    collection: 'media',
    limit: 1,
    depth: 0,
    where: { mimeType: { like: 'image/' } },
  })

  const foto = medios[0]?.id
  if (!foto) {
    throw new Error(
      'No hay ninguna imagen en la coleccion media: los fixtures no pueden crearse ' +
        'porque foto y portada son campos obligatorios. Corre "npm run migrate:wp" primero.',
    )
  }

  for (const p of PLATOS) {
    await payload.create({
      collection: 'platos',
      data: { ...p, foto, descripcion: AVISO, destacado: false },
    })
  }

  for (const t of TORTAS) {
    await payload.create({
      collection: 'tortas',
      data: { ...t, foto, descripcion: AVISO, destacado: false },
    })
  }

  for (const e of EVENTOS) {
    await payload.create({
      collection: 'eventos',
      data: { ...e, portada: foto, descripcion: AVISO },
    })
  }
}

// Ejecucion directa desde la linea de comandos.
if (process.argv[1]?.includes('fixtures-e2e')) {
  const accion = process.argv[2]
  const fn = accion === 'limpiar' ? limpiar : accion === 'sembrar' ? sembrar : undefined

  if (!fn) {
    console.error('Uso: fixtures-e2e.ts sembrar|limpiar')
    process.exit(1)
  }

  void fn().then(() => {
    console.log(`fixtures: ${accion} ok`)
    process.exit(0)
  })
}
```

- [ ] **Step 4: Engancharlo al ciclo de la suite**

En `tests/global-setup.ts`, añadir la siembra **antes** del precalentado, para que la primera compilación de las rutas ya vea contenido:

```ts
import type { FullConfig } from '@playwright/test'
import { sembrar } from '../src/scripts/fixtures-e2e'

export default async function globalSetup(config: FullConfig) {
  const base = (config.projects[0]?.use?.baseURL as string) ?? 'http://localhost:3000'

  await sembrar()
  console.log('  fixtures sembrados')

  for (const ruta of ['/', '/admin']) {
    const inicio = Date.now()
    try {
      await fetch(`${base}${ruta}`, { signal: AbortSignal.timeout(180_000) })
      console.log(`  precalentado ${ruta} en ${((Date.now() - inicio) / 1000).toFixed(1)}s`)
    } catch (e) {
      console.warn(`  no se pudo precalentar ${ruta}:`, (e as Error).message)
    }
  }
}
```

Crear `tests/global-teardown.ts`:

```ts
import { limpiar } from '../src/scripts/fixtures-e2e'

/**
 * Deja la base como estaba. Si esto no corre —por ejemplo si se interrumpe
 * la suite a mano— la siembra de la proxima ejecucion limpia primero, asi
 * que los fixtures nunca se acumulan.
 */
export default async function globalTeardown() {
  await limpiar()
  console.log('  fixtures borrados')
}
```

En `playwright.config.ts`, junto a `globalSetup`:

```ts
  globalTeardown: './tests/global-teardown.ts',
```

En `package.json`, dentro de `scripts`:

```json
    "fixtures:sembrar": "node --env-file=.env --import tsx src/scripts/fixtures-e2e.ts sembrar",
    "fixtures:limpiar": "node --env-file=.env --import tsx src/scripts/fixtures-e2e.ts limpiar",
```

- [ ] **Step 5: Verificar**

```bash
npx playwright test tests/e2e/fixtures.spec.ts --project=desktop
```

Esperado: PASA, 4 pruebas. En el log del setup aparece `fixtures sembrados` y al final `fixtures borrados`.

- [ ] **Step 6: Verificar que la limpieza deja la base como estaba**

```bash
npm run fixtures:limpiar && curl -s "http://localhost:3000/api/platos?limit=100&depth=0"
```

Esperado: `"totalDocs":0`. Si aparece algún documento sin prefijo `e2e-`, **parar y revisar**: el borrado no debe tocar nada más.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "test: fixtures de contenido para las rutas internas"
```

---

### Task 2: Conversor de richText a JSX

**Files:**
- Create: `src/lib/lexical.tsx`
- Test: `tests/unit/lexical.test.tsx`

**Interfaces:**
- Consumes: nada
- Produces: `<RichTexto contenido={unknown} />` y `type NodoLexical`. Devuelve `null` si el contenido está vacío o no tiene la forma esperada.

`@payloadcms/richtext-lexical/react` exporta un `RichText`, pero sus convertidores por defecto arrastran componentes `'use client'` de la cadena de bloques: cada ruta que lo use se lleva JavaScript de cliente que no necesita. Los textos de `/nosotros` y `/contacto` son prosa. Un convertidor propio de sesenta líneas es enteramente de servidor, se prueba con Vitest y deja el control del marcado, que es lo que permite envolver los párrafos en `Reveal`.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/unit/lexical.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RichTexto } from '@/lib/lexical'

const parrafo = (texto: string, format = 0) => ({
  type: 'paragraph',
  children: [{ type: 'text', text: texto, format }],
})

const doc = (children: unknown[]) => ({ root: { type: 'root', children } })

describe('RichTexto', () => {
  it('devuelve null si no hay contenido', () => {
    const { container } = render(<RichTexto contenido={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('devuelve null si el contenido no tiene la forma esperada', () => {
    const { container } = render(<RichTexto contenido={{ cualquier: 'cosa' }} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renderiza parrafos', () => {
    render(<RichTexto contenido={doc([parrafo('Hola'), parrafo('Chau')])} />)
    expect(screen.getByText('Hola').tagName).toBe('P')
    expect(screen.getByText('Chau')).toBeTruthy()
  })

  it('aplica negrita e italica segun el mapa de bits', () => {
    // Lexical guarda el formato como bits: 1 negrita, 2 italica.
    render(<RichTexto contenido={doc([parrafo('fuerte', 1), parrafo('inclinado', 2)])} />)
    expect(screen.getByText('fuerte').tagName).toBe('STRONG')
    expect(screen.getByText('inclinado').tagName).toBe('EM')
  })

  it('renderiza encabezados con su nivel', () => {
    render(
      <RichTexto
        contenido={doc([
          { type: 'heading', tag: 'h3', children: [{ type: 'text', text: 'Titulo', format: 0 }] },
        ])}
      />,
    )
    expect(screen.getByText('Titulo').tagName).toBe('H3')
  })

  it('renderiza listas', () => {
    render(
      <RichTexto
        contenido={doc([
          {
            type: 'list',
            listType: 'bullet',
            children: [
              { type: 'listitem', children: [{ type: 'text', text: 'uno', format: 0 }] },
              { type: 'listitem', children: [{ type: 'text', text: 'dos', format: 0 }] },
            ],
          },
        ])}
      />,
    )
    expect(screen.getByText('uno').closest('ul')).toBeTruthy()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('renderiza enlaces externos con rel de seguridad', () => {
    render(
      <RichTexto
        contenido={doc([
          {
            type: 'link',
            fields: { url: 'https://example.com', newTab: true },
            children: [{ type: 'text', text: 'ir', format: 0 }],
          },
        ])}
      />,
    )
    const a = screen.getByRole('link', { name: 'ir' })
    expect(a.getAttribute('href')).toBe('https://example.com')
    expect(a.getAttribute('rel')).toContain('noopener')
  })

  it('ignora nodos que no conoce en vez de romper la pagina', () => {
    // El panel puede introducir tipos nuevos. Perder un bloque es molesto;
    // tumbar /nosotros con una excepcion es mucho peor.
    const { container } = render(
      <RichTexto contenido={doc([{ type: 'inventado' }, parrafo('sobrevivo')])} />,
    )
    expect(container.textContent).toBe('sobrevivo')
  })
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx vitest run tests/unit/lexical.test.tsx
```

Esperado: FALLA — no existe `@/lib/lexical`.

- [ ] **Step 3: Escribir el conversor**

Crear `src/lib/lexical.tsx`:

```tsx
import React from 'react'

/**
 * Convierte el richText de Payload a JSX, entero en el servidor.
 *
 * No se usa el RichText de @payloadcms/richtext-lexical/react porque sus
 * convertidores por defecto arrastran componentes 'use client' de la cadena
 * de bloques: cada ruta que lo importara se llevaria JavaScript de cliente
 * para renderizar prosa. Aca el contenido es texto, y el presupuesto manda.
 *
 * Los nodos desconocidos se ignoran en silencio: si manana el panel
 * introduce un tipo nuevo, se pierde ese bloque pero la pagina sigue en pie.
 */

// Mapa de bits del formato de texto de Lexical.
const NEGRITA = 1
const ITALICA = 1 << 1
const TACHADO = 1 << 2
const SUBRAYADO = 1 << 3
const CODIGO = 1 << 4

export interface NodoLexical {
  type?: string
  text?: string
  format?: number | string
  tag?: string
  listType?: string
  fields?: { url?: string; newTab?: boolean }
  children?: NodoLexical[]
}

function texto(nodo: NodoLexical, clave: number): React.ReactNode {
  const formato = typeof nodo.format === 'number' ? nodo.format : 0
  let salida: React.ReactNode = nodo.text ?? ''

  if (formato & CODIGO) salida = <code>{salida}</code>
  if (formato & SUBRAYADO) salida = <u>{salida}</u>
  if (formato & TACHADO) salida = <s>{salida}</s>
  if (formato & ITALICA) salida = <em>{salida}</em>
  if (formato & NEGRITA) salida = <strong>{salida}</strong>

  return <React.Fragment key={clave}>{salida}</React.Fragment>
}

function nodos(lista: NodoLexical[] | undefined): React.ReactNode {
  return (lista ?? []).map((n, i) => nodo(n, i))
}

function nodo(n: NodoLexical, clave: number): React.ReactNode {
  switch (n.type) {
    case 'text':
      return texto(n, clave)

    case 'linebreak':
      return <br key={clave} />

    case 'paragraph':
      return <p key={clave}>{nodos(n.children)}</p>

    case 'heading': {
      // Nunca h1: ese lo pone la ruta. Dos h1 en una pagina es una
      // violacion de estructura que axe marca.
      const nivel = n.tag === 'h2' ? 'h2' : n.tag === 'h3' ? 'h3' : 'h4'
      const Etiqueta = nivel as 'h2' | 'h3' | 'h4'
      return <Etiqueta key={clave}>{nodos(n.children)}</Etiqueta>
    }

    case 'list': {
      const Etiqueta = n.listType === 'number' ? 'ol' : 'ul'
      return <Etiqueta key={clave}>{nodos(n.children)}</Etiqueta>
    }

    case 'listitem':
      return <li key={clave}>{nodos(n.children)}</li>

    case 'quote':
      return <blockquote key={clave}>{nodos(n.children)}</blockquote>

    case 'link': {
      const url = n.fields?.url ?? '#'
      const nuevaPestana = n.fields?.newTab === true
      return (
        <a
          key={clave}
          href={url}
          {...(nuevaPestana ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {nodos(n.children)}
        </a>
      )
    }

    default:
      return null
  }
}

export function RichTexto({ contenido }: { contenido: unknown }): React.ReactElement | null {
  if (!contenido || typeof contenido !== 'object') return null

  const raiz = (contenido as { root?: NodoLexical }).root
  if (!raiz || !Array.isArray(raiz.children)) return null

  return <>{nodos(raiz.children)}</>
}
```

Los enlaces internos no llevan `rel`: `noopener` sólo tiene sentido con `target="_blank"`.

- [ ] **Step 4: Verificar**

```bash
npx vitest run tests/unit/lexical.test.tsx
```

Esperado: PASA, 8 pruebas.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: conversor de richText a JSX sin JavaScript de cliente"
```

---

### Task 3: Cabecera de ruta compartida y `/nosotros`

**Files:**
- Create: `src/components/ui/EncabezadoRuta.tsx`, `src/components/ui/SinContenido.tsx`, `src/app/(site)/nosotros/page.tsx`, `src/styles/rutas.css`, `tests/e2e/ayudas.ts`
- Modify: `src/app/(site)/layout.tsx`
- Test: `tests/e2e/nosotros.spec.ts`

**Interfaces:**
- Consumes: `RichTexto` de `@/lib/lexical` (tarea 2); `SplitReveal`, `Reveal`, `Parallax`; `foto` de `@/lib/media`
- Produces:
  - `<EncabezadoRuta titulo={string} entrada?={string} acento?={string} />` — renderiza `<section data-seccion="encabezado" data-theme="dark">` con un `h1`. El `acento` es la palabra final en itálica con degradado.
  - `<SinContenido mensaje={string} />` — renderiza `<p data-vacio>{mensaje}</p>`.
  - `tests/e2e/ayudas.ts` exporta `RUTAS` con las seis rutas públicas. No exporta un helper de scroll: `theme.spec.ts` ya tiene el suyo y nada de esta fase lo necesita.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/nosotros.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la ruta responde', async ({ page }) => {
  const res = await page.goto('/nosotros')
  expect(res?.status()).toBe(200)
})

test('hay exactamente un h1 y nombra a la pareja', async ({ page }) => {
  await page.goto('/nosotros')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('main')).toContainText('Herminia')
  await expect(page.locator('main')).toContainText('Oscar')
})

test('el texto sale de la coleccion paginas, no del codigo', async ({ page, request }) => {
  const res = await request.get('/api/paginas?where[slug][equals]=nosotros&depth=0')
  const { docs } = await res.json()
  expect(docs.length, 'falta la pagina "nosotros" en la base').toBe(1)

  await page.goto('/nosotros')
  // Se compara con el titulo del documento, no con una frase escrita a
  // mano: si alguien edita el texto desde el panel, la prueba lo sigue.
  await expect(page.locator('h1')).toContainText(docs[0].titulo.split(',')[0])
})

test('el contenido llega renderizado en el servidor', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/nosotros')

  const texto = (await page.locator('main').innerText()).trim()
  expect(texto.length, 'el contenido no se renderizo en el servidor').toBeGreaterThan(400)
  await ctx.close()
})

test('la ruta declara su titulo para buscadores', async ({ page }) => {
  await page.goto('/nosotros')
  await expect(page).toHaveTitle(/Nosotros/i)
})

test('no hay formularios', async ({ page }) => {
  await page.goto('/nosotros')
  expect(await page.locator('form, input, textarea').count()).toBe(0)
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/nosotros.spec.ts --project=desktop
```

Esperado: FALLA con 404.

- [ ] **Step 3: Escribir los helpers de prueba**

Crear `tests/e2e/ayudas.ts`:

```ts
/**
 * Las seis rutas publicas del sitio.
 *
 * Las fichas [slug] no estan aca: dependen de que exista un documento, asi
 * que cada prueba de ficha pide su slug a la API en el momento.
 *
 * Este archivo NO termina en .spec.ts a proposito: Playwright solo recoge
 * los que coinciden con su patron, asi que un modulo de apoyo puede vivir
 * en el mismo directorio sin que intente ejecutarlo.
 */
export const RUTAS = [
  '/',
  '/nosotros',
  '/catering',
  '/tortas-y-postres',
  '/eventos',
  '/contacto',
] as const
```

- [ ] **Step 4: Escribir los componentes compartidos**

Crear `src/components/ui/EncabezadoRuta.tsx`:

```tsx
import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'

/**
 * Cabecera comun de las rutas internas.
 *
 * Abre en cacao igual que el hero de la Home, para que entrar a una ruta
 * interna se sienta parte del mismo sitio y no de otro. El h1 lo pone
 * SIEMPRE esta cabecera: el richText del panel nunca genera h1, asi que no
 * hay forma de terminar con dos.
 */
export function EncabezadoRuta({
  titulo,
  acento,
  entrada,
}: {
  titulo: string
  acento?: string
  entrada?: string
}) {
  return (
    <section data-seccion="encabezado" data-theme="dark" className="encabezado-ruta">
      <SplitReveal as="h1" className="encabezado-titulo">
        {titulo}
        {acento ? (
          <>
            {' '}
            <em className="acento">{acento}</em>
          </>
        ) : null}
      </SplitReveal>

      {entrada ? (
        <Reveal>
          <p className="entrada grande">{entrada}</p>
        </Reveal>
      ) : null}
    </section>
  )
}
```

Crear `src/components/ui/SinContenido.tsx`:

```tsx
/**
 * Estado vacio, compartido por los tres listados y por los filtros.
 *
 * No es un caso de borde: platos, tortas y eventos estan vacias en la base
 * real hasta que Herminia y Oscar carguen contenido, asi que esto es lo
 * primero que van a ver al desplegar. Tiene que verse cuidado.
 */
export function SinContenido({ mensaje }: { mensaje: string }) {
  return (
    <p data-vacio className="sin-contenido">
      {mensaje}
    </p>
  )
}
```

- [ ] **Step 5: Escribir la ruta**

Crear `src/app/(site)/nosotros/page.tsx`:

```tsx
import type { Metadata } from 'next'
import Image from 'next/image'
import { getPayload } from 'payload'
import config from '@payload-config'

import { EncabezadoRuta } from '@/components/ui/EncabezadoRuta'
import { Reveal } from '@/components/motion/Reveal'
import { Parallax } from '@/components/motion/Parallax'
import { RichTexto } from '@/lib/lexical'
import { foto } from '@/lib/media'

async function traerPagina() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'paginas',
    where: { slug: { equals: 'nosotros' } },
    limit: 1,
    depth: 0,
  })
  return docs[0]
}

export async function generateMetadata(): Promise<Metadata> {
  const pagina = await traerPagina()
  return {
    title: pagina?.seo?.titulo ?? 'Nosotros — Fusión con Sazón',
    // La descripcion NO puede quedar en undefined: sin ella Next no emite
    // la etiqueta meta y hay una prueba que la exige en las seis rutas.
    description:
      pagina?.seo?.descripcion ??
      'Herminia y Oscar, una pareja con más de 20 años de oficio que lleva el sabor de casa a cada celebración en Montevideo.',
  }
}

export default async function NosotrosPage() {
  const payload = await getPayload({ config })
  const pagina = await traerPagina()
  const portadas = await payload.findGlobal({ slug: 'portadas', depth: 1 })
  const retrato = foto(portadas.nosotrosRetrato)

  return (
    <main id="contenido" tabIndex={-1}>
      <EncabezadoRuta
        titulo={pagina?.titulo ?? 'Nosotros'}
        entrada="Veinte años de oficio entre dos cocinas, en Montevideo desde hace siete."
      />

      <section data-seccion="historia" data-theme="light" className="ruta-historia">
        {retrato ? (
          <Parallax intensidad={6} className="historia-retrato">
            <Image
              src={retrato.url}
              alt="Herminia y Oscar, de Fusión con Sazón"
              width={retrato.width}
              height={retrato.height}
              sizes="(max-width: 900px) 100vw, 40vw"
              priority
            />
          </Parallax>
        ) : null}

        <Reveal className="historia-texto prosa">
          <RichTexto contenido={pagina?.contenido} />
        </Reveal>
      </section>
    </main>
  )
}
```

La entrada es descriptiva del negocio, no inventada: veinte años de oficio y siete en Uruguay son datos del texto que ellos mismos escribieron.

- [ ] **Step 6: Escribir los estilos**

Crear `src/styles/rutas.css`:

```css
/* Estilos de las rutas internas. La Home vive en home.css. */

.encabezado-ruta {
  min-height: 60svh;
  display: grid;
  align-content: end;
  gap: 1.5rem;
  padding: 12rem clamp(1.5rem, 5vw, 6rem) 5rem;
}

.encabezado-titulo {
  margin: 0;
}

.sin-contenido {
  grid-column: 1 / -1;
  padding: 4rem 0;
  max-width: 40ch;
  color: color-mix(in srgb, var(--fg) 60%, transparent);
}

/* Prosa del panel: el editor no controla el ancho de linea, asi que lo
   fija el sitio. Mas de 70 caracteres por linea cansa la lectura. */
.prosa {
  max-width: 62ch;
  display: grid;
  gap: 1.25rem;
}

.prosa p {
  margin: 0;
  color: color-mix(in srgb, var(--fg) 80%, transparent);
}

.prosa h2,
.prosa h3,
.prosa h4 {
  margin: 1.5rem 0 0;
}

.prosa a {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.ruta-historia {
  display: grid;
  gap: 3rem;
  padding: 6rem clamp(1.5rem, 5vw, 6rem);
  align-items: start;
}

.historia-retrato {
  border-radius: 0.75rem;
  aspect-ratio: 4 / 5;
  background: color-mix(in srgb, var(--fg) 8%, transparent);
}

.historia-retrato img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (min-width: 900px) {
  .ruta-historia {
    grid-template-columns: 2fr 3fr;
    gap: 4rem;
  }
}
```

- [ ] **Step 7: Cargar los estilos**

En `src/app/(site)/layout.tsx`, junto a los otros imports de estilo:

```ts
import '@/styles/rutas.css'
```

- [ ] **Step 8: Verificar**

```bash
npx playwright test tests/e2e/nosotros.spec.ts && npx tsc --noEmit
```

Esperado: PASA, 6 pruebas en los tres viewports, y el chequeo de tipos limpio.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: ruta /nosotros con cabecera de ruta compartida"
```

---

### Task 4: `/catering` — mapeadores de carta, tarjeta y grilla

**Files:**
- Create: `src/lib/carta.ts`, `src/components/ui/TarjetaCarta.tsx`, `src/app/(site)/catering/page.tsx`
- Modify: `src/styles/rutas.css`
- Test: `tests/unit/carta.test.ts`, `tests/e2e/catering.spec.ts`

**Interfaces:**
- Consumes: `foto` y `FotoTarjeta` de `@/lib/media`; tipos `Plato`, `Torta`, `Evento` de `@/payload-types`
- Produces:
  - `interface ItemCarta { slug: string; titulo: string; href?: string; foto?: FotoTarjeta; cocina?: 'venezolana' | 'uruguaya' | 'internacional'; descripcion?: string; fecha?: string }`
  - `desdePlato(p: Plato): ItemCarta` · `desdeTorta(t: Torta): ItemCarta` · `desdeEvento(e: Evento): ItemCarta`
  - `ETIQUETA_COCINA: Record<'venezolana' | 'uruguaya' | 'internacional', string>`
  - `<TarjetaCarta item={ItemCarta} indice={number} />` — renderiza `<article data-item data-cocina={...} data-indice={...}>`

Las tareas 5 a 9 consumen exactamente estos nombres.

- [ ] **Step 1: Escribir la prueba unitaria que falla**

Crear `tests/unit/carta.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { desdePlato, desdeTorta, desdeEvento, ETIQUETA_COCINA } from '@/lib/carta'
import type { Plato, Torta, Evento } from '@/payload-types'

const media = {
  id: 1,
  alt: 'Una foto',
  url: '/api/media/file/a.jpg',
  width: 800,
  height: 600,
  updatedAt: '',
  createdAt: '',
}

describe('mapeadores de carta', () => {
  it('un plato lleva a su ficha bajo /catering', () => {
    const p = {
      id: 1,
      nombre: 'Arepa',
      slug: 'arepa',
      categoria: 'venezolana',
      foto: media,
      updatedAt: '',
      createdAt: '',
    } as unknown as Plato

    expect(desdePlato(p)).toMatchObject({
      slug: 'arepa',
      titulo: 'Arepa',
      href: '/catering/arepa',
      cocina: 'venezolana',
    })
  })

  it('una torta lleva a su ficha bajo /tortas-y-postres y no tiene cocina', () => {
    const t = {
      id: 2,
      nombre: 'Tres leches',
      slug: 'tres-leches',
      foto: media,
      updatedAt: '',
      createdAt: '',
    } as unknown as Torta

    const item = desdeTorta(t)
    expect(item.href).toBe('/tortas-y-postres/tres-leches')
    expect(item.cocina).toBeUndefined()
  })

  it('un evento no tiene ficha propia', () => {
    // /eventos no tiene ruta [slug]: la lista muestra el evento entero.
    const e = {
      id: 3,
      titulo: 'Casamiento',
      slug: 'casamiento',
      portada: media,
      fecha: '2026-03-14T00:00:00.000Z',
      updatedAt: '',
      createdAt: '',
    } as unknown as Evento

    const item = desdeEvento(e)
    expect(item.href).toBeUndefined()
    expect(item.titulo).toBe('Casamiento')
    expect(item.fecha).toBe('2026-03-14T00:00:00.000Z')
  })

  it('sobrevive a una foto sin poblar', () => {
    // Con depth 0 Payload entrega solo el id: dejarlo pasar mandaria un
    // numero a next/image donde espera una url.
    const p = {
      id: 4,
      nombre: 'Sin foto',
      slug: 'sin-foto',
      categoria: 'uruguaya',
      foto: 99,
      updatedAt: '',
      createdAt: '',
    } as unknown as Plato

    expect(desdePlato(p).foto).toBeUndefined()
  })

  it('cada cocina tiene su etiqueta en espanol', () => {
    expect(ETIQUETA_COCINA.venezolana).toBe('Venezolana')
    expect(ETIQUETA_COCINA.uruguaya).toBe('Uruguaya')
    expect(ETIQUETA_COCINA.internacional).toBe('Internacional')
  })
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx vitest run tests/unit/carta.test.ts
```

Esperado: FALLA — no existe `@/lib/carta`.

- [ ] **Step 3: Escribir los mapeadores**

Crear `src/lib/carta.ts`:

```ts
import { foto, type FotoTarjeta } from '@/lib/media'
import type { Plato, Torta, Evento } from '@/payload-types'

export type Cocina = 'venezolana' | 'uruguaya' | 'internacional'

export const COCINAS: readonly Cocina[] = ['venezolana', 'uruguaya', 'internacional'] as const

export const ETIQUETA_COCINA: Record<Cocina, string> = {
  venezolana: 'Venezolana',
  uruguaya: 'Uruguaya',
  internacional: 'Internacional',
}

/**
 * Forma unica que consumen las tarjetas.
 *
 * Platos, tortas y eventos tienen campos distintos —nombre contra titulo,
 * foto contra portada, con categoria y sin ella— y una sola tarjeta los
 * muestra a los tres. La traduccion vive aca y no repartida por las rutas.
 */
export interface ItemCarta {
  slug: string
  titulo: string
  /** Ausente cuando la coleccion no tiene ruta de ficha propia. */
  href?: string
  foto?: FotoTarjeta
  cocina?: Cocina
  descripcion?: string
  /** ISO 8601, tal como lo guarda Payload. */
  fecha?: string
}

export function desdePlato(p: Plato): ItemCarta {
  return {
    slug: p.slug,
    titulo: p.nombre,
    href: `/catering/${p.slug}`,
    foto: foto(p.foto),
    cocina: p.categoria,
    descripcion: p.descripcion ?? undefined,
  }
}

export function desdeTorta(t: Torta): ItemCarta {
  return {
    slug: t.slug,
    titulo: t.nombre,
    href: `/tortas-y-postres/${t.slug}`,
    foto: foto(t.foto),
    descripcion: t.descripcion ?? undefined,
  }
}

export function desdeEvento(e: Evento): ItemCarta {
  return {
    slug: e.slug,
    titulo: e.titulo,
    foto: foto(e.portada),
    descripcion: e.descripcion ?? undefined,
    fecha: e.fecha ?? undefined,
  }
}

/**
 * Fecha legible en espanol rioplatense.
 *
 * Se fija timeZone UTC a proposito: Payload guarda la fecha en UTC y sin
 * fijarla el servidor y el navegador podrian resolver meses distintos,
 * que es un desajuste de hidratacion silencioso.
 */
export function fechaLegible(iso: string): string {
  return new Intl.DateTimeFormat('es-UY', {
    year: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(iso))
}
```

- [ ] **Step 4: Verificar la prueba unitaria**

```bash
npx vitest run tests/unit/carta.test.ts
```

Esperado: PASA, 5 pruebas.

- [ ] **Step 5: Escribir la prueba e2e que falla**

Crear `tests/e2e/catering.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la ruta responde y tiene un solo h1', async ({ page }) => {
  const res = await page.goto('/catering')
  expect(res?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveCount(1)
})

test('lista los platos publicados', async ({ page }) => {
  await page.goto('/catering')
  // Cuatro fixtures. La cuenta no se fija a un numero magico: se compara
  // contra lo que responde la API, asi la prueba sigue valiendo cuando
  // Herminia y Oscar carguen platos reales.
  const res = await page.request.get('/api/platos?limit=200&depth=0')
  const { totalDocs } = await res.json()
  await expect(page.locator('[data-item]')).toHaveCount(totalDocs)
})

test('cada tarjeta lleva a su ficha', async ({ page }) => {
  await page.goto('/catering')
  const hrefs = await page
    .locator('[data-item] a')
    .evaluateAll((els) => els.map((e) => e.getAttribute('href')))

  expect(hrefs.length).toBeGreaterThan(0)
  for (const h of hrefs) expect(h).toMatch(/^\/catering\/[^/]+$/)
})

test('cada tarjeta declara su cocina', async ({ page }) => {
  await page.goto('/catering')
  const cocinas = await page
    .locator('[data-item]')
    .evaluateAll((els) => els.map((e) => e.getAttribute('data-cocina')))

  for (const c of cocinas) {
    expect(['venezolana', 'uruguaya', 'internacional']).toContain(c)
  }
})

test('las fotos declaran proporcion, para no mover el layout', async ({ page }) => {
  await page.goto('/catering')
  const sinProporcion = await page.locator('[data-item] img').evaluateAll((els) =>
    els.filter((e) => {
      const img = e as HTMLImageElement
      return !img.getAttribute('width') || !img.getAttribute('height')
    }).length,
  )
  expect(sinProporcion, 'hay imagenes sin width/height').toBe(0)
})

test('el listado se lee con JavaScript desactivado', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/catering')

  // Sin JS no hay filtros funcionando, pero el catalogo entero tiene que
  // estar ahi: es lo que ve un buscador y quien navega con JS bloqueado.
  expect(await page.locator('[data-item]').count()).toBeGreaterThan(0)
  await ctx.close()
})

test('no hay formularios', async ({ page }) => {
  await page.goto('/catering')
  expect(await page.locator('form, input, textarea').count()).toBe(0)
})
```

- [ ] **Step 6: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/catering.spec.ts --project=desktop
```

Esperado: FALLA con 404.

- [ ] **Step 7: Escribir la tarjeta**

Crear `src/components/ui/TarjetaCarta.tsx`:

```tsx
import Image from 'next/image'
import Link from 'next/link'

import { ETIQUETA_COCINA, fechaLegible, type ItemCarta } from '@/lib/carta'

/**
 * Tarjeta de un item de carta. La misma para platos, tortas y eventos.
 *
 * data-cocina y data-indice los lee CartaFiltrable para filtrar con Flip;
 * data-item es el ancla comun de las tres rutas y de las pruebas.
 *
 * Las alturas desiguales de la referencia se resuelven en CSS con
 * data-indice, no aca: la tarjeta no sabe donde la ponen.
 */
export function TarjetaCarta({ item, indice }: { item: ItemCarta; indice: number }) {
  const cuerpo = (
    <>
      <div className="carta-foto">
        {item.foto ? (
          <Image
            src={item.foto.url}
            alt={item.foto.alt}
            width={item.foto.width}
            height={item.foto.height}
            sizes="(max-width: 900px) 90vw, 24rem"
          />
        ) : (
          <span className="carta-vacia" aria-hidden="true" />
        )}
      </div>

      <div className="carta-info">
        <h2 className="carta-titulo">{item.titulo}</h2>

        {item.cocina ? <p className="chip">{ETIQUETA_COCINA[item.cocina]}</p> : null}
        {item.fecha ? <p className="pie">{fechaLegible(item.fecha)}</p> : null}
        {item.descripcion ? <p className="carta-descripcion">{item.descripcion}</p> : null}
      </div>
    </>
  )

  return (
    <article
      data-item
      data-indice={indice}
      {...(item.cocina ? { 'data-cocina': item.cocina } : {})}
      className="carta-item"
    >
      {item.href ? (
        <Link href={item.href} className="carta-enlace">
          {cuerpo}
        </Link>
      ) : (
        cuerpo
      )}
    </article>
  )
}
```

El título de la tarjeta es `h2` y no `h3`: el único `h1` de la ruta lo pone `EncabezadoRuta`, así que `h2` es el nivel correcto y no deja huecos en la jerarquía.

- [ ] **Step 8: Escribir la ruta**

Crear `src/app/(site)/catering/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'

import { EncabezadoRuta } from '@/components/ui/EncabezadoRuta'
import { SinContenido } from '@/components/ui/SinContenido'
import { TarjetaCarta } from '@/components/ui/TarjetaCarta'
import { desdePlato } from '@/lib/carta'

export const metadata: Metadata = {
  title: 'Catering — Fusión con Sazón',
  description:
    'Cocina venezolana, uruguaya e internacional para eventos en Montevideo y alrededores.',
}

export default async function CateringPage() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'platos',
    limit: 200,
    depth: 1,
    sort: 'nombre',
  })

  const items = docs.map(desdePlato)

  return (
    <main id="contenido" tabIndex={-1}>
      <EncabezadoRuta
        titulo="Catering con"
        acento="sazón"
        entrada="Cocina venezolana, uruguaya e internacional. Lo que sale de nuestra cocina para tu mesa."
      />

      <section data-seccion="carta" data-theme="light" className="ruta-carta">
        {items.length === 0 ? (
          <SinContenido mensaje="Todavía no hay platos publicados. Escribinos por WhatsApp y te contamos qué estamos cocinando." />
        ) : (
          <div className="carta-lista">
            {items.map((item, i) => (
              <TarjetaCarta key={item.slug} item={item} indice={i} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
```

- [ ] **Step 9: Escribir los estilos de la carta**

Añadir a `src/styles/rutas.css`:

```css
.ruta-carta {
  padding: 5rem clamp(1.5rem, 5vw, 6rem) 8rem;
}

.carta-lista {
  display: grid;
  gap: 2rem;
}

.carta-item {
  margin: 0;
}

/* El atributo hidden lo pone el filtro. Sin esto, el display:grid de la
   tarjeta le gana a la hoja del navegador y el elemento sigue visible. */
.carta-item[hidden] {
  display: none;
}

.carta-enlace {
  display: block;
  color: inherit;
  text-decoration: none;
}

.carta-foto {
  overflow: hidden;
  border-radius: 0.5rem;
  aspect-ratio: 3 / 4;
  background: color-mix(in srgb, var(--fg) 8%, transparent);
}

.carta-foto img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: scale 0.8s var(--ease);
}

.carta-enlace:hover .carta-foto img,
.carta-enlace:focus-visible .carta-foto img {
  scale: 1.04;
}

.carta-info {
  display: grid;
  gap: 0.5rem;
  margin-top: 1rem;
}

.carta-titulo {
  margin: 0;
  font-size: clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
}

.carta-descripcion {
  margin: 0;
  max-width: 40ch;
  color: color-mix(in srgb, var(--fg) 70%, transparent);
}

.carta-vacia {
  display: block;
  width: 100%;
  height: 100%;
}

@media (min-width: 700px) {
  .carta-lista {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
  }
}

@media (prefers-reduced-motion: reduce) {
  .carta-foto img {
    transition: none;
  }
  .carta-enlace:hover .carta-foto img,
  .carta-enlace:focus-visible .carta-foto img {
    scale: 1;
  }
}
```

- [ ] **Step 10: Verificar**

```bash
npx playwright test tests/e2e/catering.spec.ts && npx vitest run tests/unit/carta.test.ts && npx tsc --noEmit
```

Esperado: PASA, 7 pruebas e2e en tres viewports y 5 unitarias.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat: ruta /catering con tarjetas de carta y mapeadores"
```

---

### Task 5: Filtros por cocina animados con Flip

**Files:**
- Create: `src/components/ui/CartaFiltrable.tsx`
- Modify: `src/app/(site)/catering/page.tsx`, `src/styles/rutas.css`
- Test: `tests/e2e/filtros.spec.ts`

**Interfaces:**
- Consumes: `COCINAS`, `ETIQUETA_COCINA` de `@/lib/carta`; `useReducedMotion()`; `cargarFlip`, `registerGsap`, `gsap`, `EASE_MARCA` de `@/lib/gsap`; `SinContenido`
- Produces: `<CartaFiltrable>{children}</CartaFiltrable>` — cliente. Envuelve HTML ya renderizado en el servidor: los `children` **no** se convierten en cliente. Marca su raíz con `data-filtro="todo" | Cocina`.

Los filtros viven en `/catering`, no en la Home: es donde alguien busca un plato.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/filtros.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('hay un filtro por cocina mas el de todo', async ({ page }) => {
  await page.goto('/catering')
  const grupo = page.getByRole('group', { name: /cocina/i })
  await expect(grupo.getByRole('button')).toHaveCount(4)
  for (const t of ['Todo', 'Venezolana', 'Uruguaya', 'Internacional']) {
    await expect(grupo.getByRole('button', { name: t })).toBeVisible()
  }
})

test('el filtro arranca en todo y lo declara', async ({ page }) => {
  await page.goto('/catering')
  await expect(page.locator('[data-filtro]')).toHaveAttribute('data-filtro', 'todo')
  await expect(page.getByRole('button', { name: 'Todo' })).toHaveAttribute('aria-pressed', 'true')
})

test('filtrar por una cocina deja solo esos platos', async ({ page }) => {
  await page.goto('/catering')
  await page.getByRole('button', { name: 'Venezolana' }).click()

  await expect(page.locator('[data-filtro]')).toHaveAttribute('data-filtro', 'venezolana')

  const visibles = page.locator('[data-item]:not([hidden])')
  await expect(visibles).toHaveCount(2)

  const cocinas = await visibles.evaluateAll((els) =>
    els.map((e) => e.getAttribute('data-cocina')),
  )
  expect(new Set(cocinas)).toEqual(new Set(['venezolana']))
})

test('lo filtrado sale del arbol de accesibilidad, no solo de la vista', async ({ page }) => {
  await page.goto('/catering')
  await page.getByRole('button', { name: 'Uruguaya' }).click()

  // Ocultar con opacidad dejaria los platos anunciables por un lector de
  // pantalla aunque no se vean: el filtro mentiria.
  const ocultos = page.locator('[data-item][hidden]')
  await expect(ocultos.first()).toBeHidden()
})

test('una cocina sin platos muestra el estado vacio', async ({ page }) => {
  await page.goto('/catering')
  await page.getByRole('button', { name: 'Internacional' }).click()

  await expect(page.locator('[data-item]:not([hidden])')).toHaveCount(0)
  await expect(page.locator('[data-vacio]')).toBeVisible()
})

test('volver a todo devuelve el catalogo entero', async ({ page }) => {
  await page.goto('/catering')
  const total = await page.locator('[data-item]').count()

  await page.getByRole('button', { name: 'Uruguaya' }).click()
  await expect(page.locator('[data-item]:not([hidden])')).toHaveCount(2)

  await page.getByRole('button', { name: 'Todo' }).click()
  await expect(page.locator('[data-item]:not([hidden])')).toHaveCount(total)
})

test('los filtros se manejan por teclado', async ({ page }) => {
  await page.goto('/catering')
  await page.getByRole('button', { name: 'Venezolana' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-filtro]')).toHaveAttribute('data-filtro', 'venezolana')
})

test.describe('con reduced-motion', () => {
  test('el filtro funciona igual, sin animar', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/catering')

    // Comprobacion de que la emulacion llego: test.use({ reducedMotion })
    // NO la aplica en Playwright 1.62 con esta configuracion, y sin esto
    // un fallo silencioso pasaria por verde.
    const reducido = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    )
    expect(reducido, 'la emulacion de reduced-motion no llego').toBe(true)

    await page.getByRole('button', { name: 'Venezolana' }).click()
    await expect(page.locator('[data-item]:not([hidden])')).toHaveCount(2)
    await ctx.close()
  })
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/filtros.spec.ts --project=desktop
```

Esperado: FALLA — no hay botones de filtro.

- [ ] **Step 3: Implementar CartaFiltrable**

Crear `src/components/ui/CartaFiltrable.tsx`:

```tsx
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { COCINAS, ETIQUETA_COCINA, type Cocina } from '@/lib/carta'
import { SinContenido } from '@/components/ui/SinContenido'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

type Filtro = 'todo' | Cocina

/**
 * Filtros por cocina de /catering.
 *
 * Es cliente, pero los children llegan ya renderizados por el servidor: la
 * lista de platos sigue siendo HTML de servidor, y este componente solo le
 * pone y le saca el atributo hidden. Es lo que permite tener filtros
 * animados sin convertir el catalogo entero en JavaScript.
 *
 * Sin JavaScript no hay filtros, y el catalogo se ve completo. Es la
 * degradacion correcta: filtrar es una comodidad, ver los platos no.
 */
export function CartaFiltrable({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [filtro, setFiltro] = useState<Filtro>('todo')
  const [vacio, setVacio] = useState(false)
  const reducido = useReducedMotion()

  const aplicar = useCallback(
    (nuevo: Filtro) => {
      const raiz = ref.current
      if (!raiz) return

      const items = [...raiz.querySelectorAll<HTMLElement>('[data-item]')]
      const coincide = (el: HTMLElement) => nuevo === 'todo' || el.dataset.cocina === nuevo

      const mostrar = () => {
        for (const el of items) el.hidden = !coincide(el)
        setVacio(items.every((el) => !coincide(el)))
      }

      if (reducido) {
        mostrar()
        return
      }

      void (async () => {
        const [{ registerGsap, gsap, EASE_MARCA }, Flip] = await Promise.all([
          import('@/lib/gsap'),
          import('@/lib/gsap').then((m) => m.cargarFlip()),
        ])
        registerGsap()

        // Flip mide antes, se aplica el cambio, y Flip interpola entre los
        // dos estados. Los que entran y salen los detecta por display:none,
        // que es lo que produce el atributo hidden.
        const estado = Flip.getState(items)
        mostrar()

        Flip.from(estado, {
          duration: 0.6,
          ease: EASE_MARCA,
          absolute: true,
          scale: true,
          onEnter: (els) =>
            gsap.fromTo(
              els,
              { opacity: 0, scale: 0.94 },
              { opacity: 1, scale: 1, duration: 0.45, ease: EASE_MARCA },
            ),
          onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.25, ease: EASE_MARCA }),
        })
      })()
    },
    [reducido],
  )

  // Si la preferencia de movimiento cambia a mitad de sesion, el estado
  // visible no debe quedar a medio camino.
  useEffect(() => {
    aplicar(filtro)
  }, [aplicar, filtro])

  return (
    <div ref={ref} data-filtro={filtro} className="carta-filtrable">
      <div className="filtros" role="group" aria-label="Filtrar por cocina">
        {(['todo', ...COCINAS] as Filtro[]).map((f) => (
          <button
            key={f}
            type="button"
            className="filtro"
            aria-pressed={filtro === f}
            onClick={() => setFiltro(f)}
          >
            {f === 'todo' ? 'Todo' : ETIQUETA_COCINA[f]}
          </button>
        ))}
      </div>

      {children}

      {vacio ? <SinContenido mensaje="No hay platos de esa cocina publicados todavía." /> : null}
    </div>
  )
}
```

- [ ] **Step 4: Usarlo en la ruta**

En `src/app/(site)/catering/page.tsx`, importar `CartaFiltrable` y envolver la lista. El `SinContenido` de colección vacía se queda fuera del envoltorio: son dos estados vacíos distintos —no hay platos contra no hay platos de esa cocina— y mezclarlos daría un mensaje que miente.

```tsx
        {items.length === 0 ? (
          <SinContenido mensaje="Todavía no hay platos publicados. Escribinos por WhatsApp y te contamos qué estamos cocinando." />
        ) : (
          <CartaFiltrable>
            <div className="carta-lista">
              {items.map((item, i) => (
                <TarjetaCarta key={item.slug} item={item} indice={i} />
              ))}
            </div>
          </CartaFiltrable>
        )}
```

- [ ] **Step 5: Estilos de los filtros**

Añadir a `src/styles/rutas.css`:

```css
.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 2.5rem;
}

.filtro {
  padding: 0.6rem 1.25rem;
  border: 1px solid color-mix(in srgb, var(--fg) 20%, transparent);
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.9375rem;
  cursor: pointer;
  transition:
    background-color 0.4s var(--ease),
    color 0.4s var(--ease);
}

/* El estado activo no se marca solo con color: quien no distingue tonos
   necesita otra senal, y aria-pressed ya la da a los lectores. El borde
   solido la hace visible tambien a la vista. */
.filtro[aria-pressed='true'] {
  background: var(--fg);
  color: var(--bg);
  border-color: var(--fg);
}

@media (prefers-reduced-motion: reduce) {
  .filtro {
    transition: none;
  }
}
```

- [ ] **Step 6: Verificar**

```bash
npx playwright test tests/e2e/filtros.spec.ts tests/e2e/catering.spec.ts && npx tsc --noEmit
```

Esperado: PASA, 8 pruebas de filtros y 7 de catering.

- [ ] **Step 7: Verificar que Flip sigue bajo demanda**

```bash
npx vitest run tests/unit/gsap.test.ts
```

Esperado: PASA. Si falla, es que `Flip` entró por import estático en `@/lib/gsap` y ahora viaja en el bundle de toda visita.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: filtros por cocina animados con Flip"
```

---

### Task 6: Galería horizontal de escritorio con contador

**Files:**
- Create: `src/components/motion/GaleriaPista.tsx`
- Modify: `src/app/(site)/catering/page.tsx`, `src/styles/rutas.css`
- Test: `tests/e2e/galeria.spec.ts`

**Interfaces:**
- Consumes: nada de GSAP
- Produces: `<GaleriaPista total={number}>{children}</GaleriaPista>` — cliente. Renderiza la pista con `data-pista` y el contador con `data-contador`. El contador dice `NN / MM` con dos dígitos.

**La pista horizontal es CSS, no scroll secuestrado.** Se usa `overflow-x` con `scroll-snap` y una media query que la activa desde 1100 px. Así el gesto es el nativo del sistema, las flechas del teclado funcionan solas y un lector de pantalla recorre la lista en orden. Secuestrar el scroll vertical para mover la carta en horizontal es exactamente lo que el spec descartó por hostil. El único JavaScript es el contador, que es adorno: sin él la página sigue completa.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/galeria.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('en escritorio la carta se recorre en horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  const desborde = await page
    .locator('[data-pista]')
    .evaluate((e) => getComputedStyle(e).overflowX)
  expect(['auto', 'scroll']).toContain(desborde)
})

test('en movil la carta es una grilla vertical', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/catering')

  // El scroll horizontal en movil compite con el gesto natural de la
  // pagina y es hostil para lectores de pantalla.
  const desborde = await page
    .locator('[data-pista]')
    .evaluate((e) => getComputedStyle(e).overflowX)
  expect(desborde).toBe('visible')
})

test('el contador muestra la posicion y el total', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  const total = await page.locator('[data-item]').count()
  await expect(page.locator('[data-contador]')).toHaveText(
    `01 / ${String(total).padStart(2, '0')}`,
  )
})

test('el contador avanza al recorrer la pista', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  await page.locator('[data-pista]').evaluate((e) => {
    e.scrollLeft = e.scrollWidth
  })

  const total = await page.locator('[data-item]').count()
  await expect(page.locator('[data-contador]')).toHaveText(
    `${String(total).padStart(2, '0')} / ${String(total).padStart(2, '0')}`,
  )
})

test('el contador no se anuncia dos veces', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  // Es informacion visual redundante: la lista ya se recorre en orden.
  // Anunciarla en cada scroll seria ruido constante.
  await expect(page.locator('[data-contador]')).toHaveAttribute('aria-hidden', 'true')
})

test('la pista deja pasar el scroll nativo', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/catering')

  // Lenis secuestra la rueda del documento. Sin data-lenis-prevent la
  // pista no se puede recorrer con trackpad ni con rueda horizontal.
  await expect(page.locator('[data-pista]')).toHaveAttribute('data-lenis-prevent', '')
})

test('el contador es prescindible sin JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 900 },
  })
  const page = await ctx.newPage()
  await page.goto('/catering')

  expect(await page.locator('[data-item]').count()).toBeGreaterThan(0)
  await ctx.close()
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/galeria.spec.ts --project=desktop
```

Esperado: FALLA — no hay `[data-pista]`.

- [ ] **Step 3: Implementar GaleriaPista**

Crear `src/components/motion/GaleriaPista.tsx`:

```tsx
'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Pista de la carta: horizontal en escritorio, grilla vertical en movil.
 *
 * El cambio de disposicion es CSS, no JavaScript: una media query desde
 * 1100 px convierte la grilla en una pista con scroll-snap. Asi el gesto es
 * el nativo del sistema, las flechas del teclado funcionan sin codigo y un
 * lector de pantalla recorre la lista en orden de documento.
 *
 * Secuestrar el scroll vertical para mover la carta en horizontal —que es
 * lo que hace la referencia— se descarto: compite con el gesto natural de
 * la pagina y deja la carta fuera del alcance de quien no usa el raton.
 *
 * Lo unico que hace este componente es el contador de indice, que es
 * adorno: sin JavaScript la carta se ve entera igual.
 */
export function GaleriaPista({
  total,
  children,
}: {
  total: number
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [indice, setIndice] = useState(1)

  useEffect(() => {
    const pista = ref.current
    if (!pista || total === 0) return

    const alScrollear = () => {
      const recorrido = pista.scrollWidth - pista.clientWidth
      // Sin desborde no hay nada que contar: en movil la pista es una
      // grilla y scrollWidth iguala a clientWidth.
      if (recorrido <= 0) {
        setIndice(1)
        return
      }
      const avance = pista.scrollLeft / recorrido
      setIndice(Math.min(total, Math.max(1, Math.round(avance * (total - 1)) + 1)))
    }

    alScrollear()
    pista.addEventListener('scroll', alScrollear, { passive: true })
    return () => pista.removeEventListener('scroll', alScrollear)
  }, [total])

  const dosDigitos = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="galeria">
      {/* data-lenis-prevent: Lenis secuestra la rueda del documento y sin
          esto la pista no se puede recorrer con trackpad ni rueda. */}
      <div ref={ref} data-pista data-lenis-prevent className="carta-lista">
        {children}
      </div>

      {/* aria-hidden: es informacion visual redundante. La lista ya se
          recorre en orden, y anunciar el indice en cada scroll seria
          ruido constante para un lector de pantalla. */}
      <p data-contador aria-hidden="true" className="galeria-contador">
        {dosDigitos(indice)} / {dosDigitos(total)}
      </p>
    </div>
  )
}
```

- [ ] **Step 4: Usarla en la ruta**

En `src/app/(site)/catering/page.tsx`, reemplazar el `<div className="carta-lista">` por `<GaleriaPista total={items.length}>`, que ya aporta esa clase:

```tsx
          <CartaFiltrable>
            <GaleriaPista total={items.length}>
              {items.map((item, i) => (
                <TarjetaCarta key={item.slug} item={item} indice={i} />
              ))}
            </GaleriaPista>
          </CartaFiltrable>
```

- [ ] **Step 5: Estilos de la pista**

Añadir a `src/styles/rutas.css`:

```css
.galeria-contador {
  margin: 1.5rem 0 0;
  font-size: 0.875rem;
  letter-spacing: 0.12em;
  font-variant-numeric: tabular-nums;
  color: color-mix(in srgb, var(--fg) 55%, transparent);
}

/* Desde 1100 px la grilla pasa a pista horizontal. Debajo de ese ancho no
   hay espacio para que el recorrido lateral se lea como una decision. */
@media (min-width: 1100px) {
  [data-pista] {
    display: flex;
    grid-template-columns: none;
    gap: 1.5rem;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding-bottom: 1.5rem;
    /* El scrollbar nativo rompe la composicion, pero quitarlo del todo
       esconde la unica senal de que hay mas contenido a la derecha. Se
       adelgaza en vez de ocultarlo. */
    scrollbar-width: thin;
  }

  [data-pista] > .carta-item {
    flex: 0 0 22rem;
    scroll-snap-align: start;
  }

  /* Alturas desiguales y desfasadas: es lo que da el aire editorial. En
     una pista horizontal el desfase no se lee como error de maquetado,
     porque las tarjetas no comparten linea de base. */
  [data-pista] > .carta-item:nth-child(3n + 1) .carta-foto {
    aspect-ratio: 3 / 4;
  }
  [data-pista] > .carta-item:nth-child(3n + 2) {
    margin-top: 3rem;
  }
  [data-pista] > .carta-item:nth-child(3n + 2) .carta-foto {
    aspect-ratio: 4 / 5;
  }
  [data-pista] > .carta-item:nth-child(3n + 3) {
    margin-top: 1.25rem;
  }
  [data-pista] > .carta-item:nth-child(3n + 3) .carta-foto {
    aspect-ratio: 2 / 3;
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-pista] {
    scroll-behavior: auto;
  }
}
```

- [ ] **Step 6: Verificar**

```bash
npx playwright test tests/e2e/galeria.spec.ts tests/e2e/filtros.spec.ts && npx tsc --noEmit
```

Esperado: PASA, 7 pruebas de galería y 8 de filtros. Los filtros con `Flip` siguen funcionando dentro de la pista: `Flip` interpola posiciones, no le importa si el contenedor es grilla o flex.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: galeria horizontal de escritorio con contador de indice"
```

---

### Task 7: Ruta `/tortas-y-postres`

**Files:**
- Create: `src/app/(site)/tortas-y-postres/page.tsx`
- Test: `tests/e2e/tortas.spec.ts`

**Interfaces:**
- Consumes: `EncabezadoRuta`, `SinContenido`, `TarjetaCarta`, `GaleriaPista`, `desdeTorta`
- Produces: la ruta `/tortas-y-postres`

Sin filtros: las tortas no se clasifican por cocina, y la colección no tiene el campo. Ponerles filtros vacíos sería copiar la ruta anterior sin leerla.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/tortas.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la ruta responde y tiene un solo h1', async ({ page }) => {
  const res = await page.goto('/tortas-y-postres')
  expect(res?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveCount(1)
})

test('lista las tortas publicadas', async ({ page }) => {
  await page.goto('/tortas-y-postres')
  const res = await page.request.get('/api/tortas?limit=200&depth=0')
  const { totalDocs } = await res.json()
  await expect(page.locator('[data-item]')).toHaveCount(totalDocs)
})

test('cada tarjeta lleva a su ficha', async ({ page }) => {
  await page.goto('/tortas-y-postres')
  const hrefs = await page
    .locator('[data-item] a')
    .evaluateAll((els) => els.map((e) => e.getAttribute('href')))

  expect(hrefs.length).toBeGreaterThan(0)
  for (const h of hrefs) expect(h).toMatch(/^\/tortas-y-postres\/[^/]+$/)
})

test('NO hay filtros por cocina', async ({ page }) => {
  await page.goto('/tortas-y-postres')
  // Las tortas no se clasifican por cocina y la coleccion no tiene el
  // campo. Un filtro aca seria copiar /catering sin leerlo.
  await expect(page.getByRole('group', { name: /cocina/i })).toHaveCount(0)
})

test('las tarjetas no declaran cocina', async ({ page }) => {
  await page.goto('/tortas-y-postres')
  expect(await page.locator('[data-item][data-cocina]').count()).toBe(0)
})

test('tambien se recorre en horizontal en escritorio', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/tortas-y-postres')
  const desborde = await page
    .locator('[data-pista]')
    .evaluate((e) => getComputedStyle(e).overflowX)
  expect(['auto', 'scroll']).toContain(desborde)
})

test('se lee con JavaScript desactivado y sin formularios', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/tortas-y-postres')

  expect(await page.locator('[data-item]').count()).toBeGreaterThan(0)
  expect(await page.locator('form, input, textarea').count()).toBe(0)
  await ctx.close()
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/tortas.spec.ts --project=desktop
```

Esperado: FALLA con 404.

- [ ] **Step 3: Escribir la ruta**

Crear `src/app/(site)/tortas-y-postres/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'

import { EncabezadoRuta } from '@/components/ui/EncabezadoRuta'
import { SinContenido } from '@/components/ui/SinContenido'
import { TarjetaCarta } from '@/components/ui/TarjetaCarta'
import { GaleriaPista } from '@/components/motion/GaleriaPista'
import { desdeTorta } from '@/lib/carta'

export const metadata: Metadata = {
  title: 'Tortas y Postres — Fusión con Sazón',
  description: 'Tortas y mesa dulce para celebraciones en Montevideo y alrededores.',
}

export default async function TortasPage() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'tortas',
    limit: 200,
    depth: 1,
    sort: 'nombre',
  })

  const items = docs.map(desdeTorta)

  return (
    <main id="contenido" tabIndex={-1}>
      <EncabezadoRuta
        titulo="Tortas y postres con"
        acento="memoria"
        entrada="La mesa dulce que se acuerda de cada celebración."
      />

      <section data-seccion="carta" data-theme="light" className="ruta-carta">
        {items.length === 0 ? (
          <SinContenido mensaje="Todavía no hay tortas ni postres publicados. Escribinos por WhatsApp y te mostramos lo que hacemos." />
        ) : (
          <GaleriaPista total={items.length}>
            {items.map((item, i) => (
              <TarjetaCarta key={item.slug} item={item} indice={i} />
            ))}
          </GaleriaPista>
        )}
      </section>
    </main>
  )
}
```

- [ ] **Step 4: Verificar**

```bash
npx playwright test tests/e2e/tortas.spec.ts && npx tsc --noEmit
```

Esperado: PASA, 7 pruebas en tres viewports.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: ruta /tortas-y-postres"
```

---

### Task 8: Fichas `/catering/[slug]` y `/tortas-y-postres/[slug]`

**Files:**
- Create: `src/components/sections/FichaProducto.tsx`, `src/app/(site)/catering/[slug]/page.tsx`, `src/app/(site)/tortas-y-postres/[slug]/page.tsx`
- Modify: `src/styles/rutas.css`
- Test: `tests/e2e/ficha.spec.ts`

**Interfaces:**
- Consumes: `ItemCarta`, `ETIQUETA_COCINA`, `foto` de `@/lib/media`, `Reveal`, `SplitReveal`, `Parallax`
- Produces: `<FichaProducto item={ItemCarta} galeria={FotoTarjeta[]} volver={{ href: string; texto: string }} />`

Las fichas **terminan en foto, descripción y categoría, sin llamada a la acción propia**: lo dice el spec. El botón flotante de WhatsApp ya está en todas las rutas.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/ficha.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

/** Toma el primer slug real que devuelva la API de esa coleccion. */
async function primerSlug(
  request: { get: (url: string) => Promise<{ json: () => Promise<unknown> }> },
  coleccion: string,
): Promise<string> {
  const res = await request.get(`/api/${coleccion}?limit=1&depth=0`)
  const { docs } = (await res.json()) as { docs: { slug: string }[] }
  if (!docs[0]) throw new Error(`no hay documentos en ${coleccion}`)
  return docs[0].slug
}

const CASOS = [
  { base: '/catering', coleccion: 'platos', conCocina: true },
  { base: '/tortas-y-postres', coleccion: 'tortas', conCocina: false },
] as const

for (const caso of CASOS) {
  test(`la ficha de ${caso.coleccion} responde`, async ({ page, request }) => {
    const slug = await primerSlug(request, caso.coleccion)
    const res = await page.goto(`${caso.base}/${slug}`)
    expect(res?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
  })

  test(`la ficha de ${caso.coleccion} muestra foto y descripcion`, async ({ page, request }) => {
    const slug = await primerSlug(request, caso.coleccion)
    await page.goto(`${caso.base}/${slug}`)

    await expect(page.locator('[data-ficha-foto] img')).toBeVisible()
    await expect(page.locator('[data-ficha-descripcion]')).toBeVisible()
  })

  test(`la ficha de ${caso.coleccion} vuelve a su listado`, async ({ page, request }) => {
    const slug = await primerSlug(request, caso.coleccion)
    await page.goto(`${caso.base}/${slug}`)
    await expect(page.getByRole('link', { name: /volver/i })).toHaveAttribute('href', caso.base)
  })

  test(`la ficha de ${caso.coleccion} NO tiene llamada a la accion propia`, async ({
    page,
    request,
  }) => {
    const slug = await primerSlug(request, caso.coleccion)
    await page.goto(`${caso.base}/${slug}`)

    // Lo dice el spec: la ficha termina en foto, descripcion y categoria.
    // El boton flotante de WhatsApp ya esta en todas las rutas.
    const enlacesWhatsapp = await page.locator('main a[href*="wa.me"]').count()
    expect(enlacesWhatsapp, 'la ficha metio su propia llamada a la accion').toBe(0)
  })

  test(`un slug inexistente en ${caso.coleccion} devuelve 404`, async ({ page }) => {
    const res = await page.goto(`${caso.base}/no-existe-este-slug-jamas`)
    expect(res?.status()).toBe(404)
  })

  test(`la ficha de ${caso.coleccion} declara su titulo para buscadores`, async ({
    page,
    request,
  }) => {
    const slug = await primerSlug(request, caso.coleccion)
    await page.goto(`${caso.base}/${slug}`)
    const titulo = await page.title()
    expect(titulo).toContain('Fusión con Sazón')
    expect(titulo.length).toBeGreaterThan('Fusión con Sazón'.length)
  })
}

test('la ficha de un plato muestra su cocina', async ({ page, request }) => {
  const res = await request.get('/api/platos?limit=1&depth=0')
  const { docs } = await res.json()
  await page.goto(`/catering/${docs[0].slug}`)
  await expect(page.locator('[data-ficha-cocina]')).toBeVisible()
})

test('la ficha de una torta NO muestra cocina', async ({ page, request }) => {
  const res = await request.get('/api/tortas?limit=1&depth=0')
  const { docs } = await res.json()
  await page.goto(`/tortas-y-postres/${docs[0].slug}`)
  await expect(page.locator('[data-ficha-cocina]')).toHaveCount(0)
})

test('la ficha se lee con JavaScript desactivado', async ({ browser, request }) => {
  const res = await request.get('/api/platos?limit=1&depth=0')
  const { docs } = await res.json()

  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto(`/catering/${docs[0].slug}`)

  await expect(page.locator('h1')).toContainText(docs[0].nombre)
  await ctx.close()
})

test('la navegacion por teclado recorre la ficha', async ({ page, request }) => {
  const res = await request.get('/api/platos?limit=1&depth=0')
  const { docs } = await res.json()
  await page.goto(`/catering/${docs[0].slug}`)

  await page.keyboard.press('Tab')
  const enfocado = await page.evaluate(() => document.activeElement?.tagName)
  expect(enfocado, 'el primer Tab no llego a ningun elemento').not.toBe('BODY')
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/ficha.spec.ts --project=desktop
```

Esperado: FALLA con 404 en las fichas.

- [ ] **Step 3: Implementar FichaProducto**

Crear `src/components/sections/FichaProducto.tsx`:

```tsx
import Image from 'next/image'
import Link from 'next/link'

import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'
import { Parallax } from '@/components/motion/Parallax'
import { ETIQUETA_COCINA, type ItemCarta } from '@/lib/carta'
import type { FotoTarjeta } from '@/lib/media'

/**
 * Cuerpo compartido de las fichas de plato y de torta.
 *
 * Termina en foto, descripcion y categoria, SIN llamada a la accion propia:
 * lo dice el spec. El boton flotante de WhatsApp ya esta en todas las rutas
 * y duplicarlo aca compite consigo mismo.
 */
export function FichaProducto({
  item,
  galeria,
  volver,
}: {
  item: ItemCarta
  galeria: FotoTarjeta[]
  volver: { href: string; texto: string }
}) {
  return (
    <>
      <section data-seccion="ficha" data-theme="dark" className="ficha-cabecera">
        <Link href={volver.href} className="ficha-volver">
          <span aria-hidden="true">←</span> Volver a {volver.texto}
        </Link>

        <SplitReveal as="h1" className="ficha-titulo">
          {item.titulo}
        </SplitReveal>

        {item.cocina ? (
          <p data-ficha-cocina className="chip">
            {ETIQUETA_COCINA[item.cocina]}
          </p>
        ) : null}
      </section>

      <section data-seccion="ficha-cuerpo" data-theme="light" className="ficha-cuerpo">
        {item.foto ? (
          // El data-* va en un div propio y NO en el Parallax: Parallax
          // acepta children, intensidad y className, y pasarle un atributo
          // suelto es error de tipos, no una propiedad que se reenvie sola.
          <div data-ficha-foto className="ficha-foto">
            <Parallax intensidad={5}>
              <Image
                src={item.foto.url}
                alt={item.foto.alt}
                width={item.foto.width}
                height={item.foto.height}
                sizes="(max-width: 900px) 100vw, 55vw"
                priority
              />
            </Parallax>
          </div>
        ) : null}

        {item.descripcion ? (
          <Reveal className="ficha-texto">
            <p data-ficha-descripcion className="entrada grande">
              {item.descripcion}
            </p>
          </Reveal>
        ) : null}
      </section>

      {galeria.length > 0 ? (
        <section data-seccion="ficha-galeria" data-theme="light" className="ficha-galeria">
          <ul className="ficha-galeria-lista">
            {galeria.map((f, i) => (
              <li key={`${f.url}-${i}`}>
                <Image
                  src={f.url}
                  alt={f.alt}
                  width={f.width}
                  height={f.height}
                  sizes="(max-width: 900px) 45vw, 30vw"
                  loading="lazy"
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  )
}
```

- [ ] **Step 4: Escribir la página de no encontrado del grupo**

Crear `src/app/(site)/not-found.tsx`. Sin ella, un `notFound()` cae en la página global de Next, que se renderiza fuera del layout de `(site)` —donde vive el `<html>`— y el resultado es una página sin estilos ni idioma declarado.

```tsx
import Link from 'next/link'

export default function NoEncontrado() {
  return (
    <main id="contenido" tabIndex={-1}>
      <section data-seccion="no-encontrado" data-theme="dark" className="encabezado-ruta">
        <h1>No encontramos esta página</h1>
        <p className="entrada">
          Puede que la hayamos movido o que el enlace esté mal escrito.
        </p>
        <Link href="/" className="cta-boton">
          Volver al inicio
        </Link>
      </section>
    </main>
  )
}
```

- [ ] **Step 5: Escribir la ficha de plato**

Crear `src/app/(site)/catering/[slug]/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

import { FichaProducto } from '@/components/sections/FichaProducto'
import { desdePlato } from '@/lib/carta'
import { foto, type FotoTarjeta } from '@/lib/media'

/**
 * cache() de React memoiza por peticion: generateMetadata y el componente
 * piden el mismo plato, y sin esto serian dos viajes a la base por render.
 * No es unstable_cache de Next: no queremos que sobreviva a la peticion.
 */
const traerPlato = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'platos',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return docs[0]
})

export async function generateStaticParams() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'platos', limit: 200, depth: 0 })
  return docs.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const plato = await traerPlato(slug)
  if (!plato) return { title: 'No encontrado — Fusión con Sazón' }

  return {
    title: `${plato.nombre} — Fusión con Sazón`,
    description: plato.descripcion ?? undefined,
  }
}

export default async function PlatoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const plato = await traerPlato(slug)
  if (!plato) notFound()

  const galeria = (plato.galeria ?? [])
    .map((g) => foto(g))
    .filter((f): f is FotoTarjeta => Boolean(f))

  return (
    <main id="contenido" tabIndex={-1}>
      <FichaProducto
        item={desdePlato(plato)}
        galeria={galeria}
        volver={{ href: '/catering', texto: 'Catering' }}
      />
    </main>
  )
}
```

- [ ] **Step 6: Escribir la ficha de torta**

Crear `src/app/(site)/tortas-y-postres/[slug]/page.tsx`. Es la misma forma sobre otra colección — se repite entera en vez de abstraerse: son dos archivos de cuarenta líneas cuyo único parecido es el andamiaje de Next, y una fábrica compartida haría más difícil leer cualquiera de los dos.

```tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

import { FichaProducto } from '@/components/sections/FichaProducto'
import { desdeTorta } from '@/lib/carta'
import { foto, type FotoTarjeta } from '@/lib/media'

/** Memoizada por peticion, igual que en la ficha de plato. */
const traerTorta = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'tortas',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return docs[0]
})

export async function generateStaticParams() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'tortas', limit: 200, depth: 0 })
  return docs.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const torta = await traerTorta(slug)
  if (!torta) return { title: 'No encontrado — Fusión con Sazón' }

  return {
    title: `${torta.nombre} — Fusión con Sazón`,
    description: torta.descripcion ?? undefined,
  }
}

export default async function TortaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const torta = await traerTorta(slug)
  if (!torta) notFound()

  const galeria = (torta.galeria ?? [])
    .map((g) => foto(g))
    .filter((f): f is FotoTarjeta => Boolean(f))

  return (
    <main id="contenido" tabIndex={-1}>
      <FichaProducto
        item={desdeTorta(torta)}
        galeria={galeria}
        volver={{ href: '/tortas-y-postres', texto: 'Tortas y Postres' }}
      />
    </main>
  )
}
```

- [ ] **Step 7: Estilos de la ficha**

Añadir a `src/styles/rutas.css`:

```css
.ficha-cabecera {
  min-height: 55svh;
  display: grid;
  align-content: end;
  justify-items: start;
  gap: 1rem;
  padding: 10rem clamp(1.5rem, 5vw, 6rem) 4rem;
}

.ficha-volver {
  color: inherit;
  text-decoration: none;
  font-size: 0.875rem;
  letter-spacing: 0.06em;
  opacity: 0.75;
}

.ficha-volver:hover,
.ficha-volver:focus-visible {
  opacity: 1;
}

.ficha-titulo {
  margin: 0;
}

.chip {
  margin: 0;
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--fg) 12%, transparent);
  font-size: 0.8125rem;
}

.ficha-cuerpo {
  display: grid;
  gap: 3rem;
  padding: 5rem clamp(1.5rem, 5vw, 6rem);
  align-items: start;
}

.ficha-foto {
  border-radius: 0.75rem;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: color-mix(in srgb, var(--fg) 8%, transparent);
}

.ficha-foto img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ficha-galeria {
  padding: 0 clamp(1.5rem, 5vw, 6rem) 8rem;
}

.ficha-galeria-lista {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr));
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ficha-galeria-lista img {
  width: 100%;
  height: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: 0.5rem;
}

@media (min-width: 900px) {
  .ficha-cuerpo {
    grid-template-columns: 3fr 2fr;
    gap: 4rem;
  }
}
```

- [ ] **Step 8: Verificar**

```bash
npx playwright test tests/e2e/ficha.spec.ts && npx tsc --noEmit
```

Esperado: PASA, 16 pruebas.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: fichas de plato y de torta"
```

---

### Task 9: Ruta `/eventos`

**Files:**
- Create: `src/app/(site)/eventos/page.tsx`
- Modify: `src/styles/rutas.css`
- Test: `tests/e2e/eventos.spec.ts`

**Interfaces:**
- Consumes: `EncabezadoRuta`, `SinContenido`, `TarjetaCarta`, `desdeEvento`, `fechaLegible`
- Produces: la ruta `/eventos`

`/eventos` no tiene ruta de ficha: el spec lista seis destinos y sólo dos llevan `[slug]`. La tarjeta muestra el evento entero.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/eventos.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la ruta responde y tiene un solo h1', async ({ page }) => {
  const res = await page.goto('/eventos')
  expect(res?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveCount(1)
})

test('lista los eventos publicados', async ({ page }) => {
  await page.goto('/eventos')
  const res = await page.request.get('/api/eventos?limit=200&depth=0')
  const { totalDocs } = await res.json()
  await expect(page.locator('[data-item]')).toHaveCount(totalDocs)
})

test('los eventos NO llevan a una ficha propia', async ({ page }) => {
  await page.goto('/eventos')
  // El spec lista seis destinos y solo dos llevan [slug]. La tarjeta
  // muestra el evento entero.
  expect(await page.locator('[data-item] a').count()).toBe(0)
})

test('cada evento muestra su fecha en espanol', async ({ page }) => {
  await page.goto('/eventos')
  const fechas = await page.locator('[data-item] .pie').allTextContents()
  expect(fechas.length).toBeGreaterThan(0)
  // Los fixtures son de marzo y mayo de 2026.
  for (const f of fechas) expect(f).toMatch(/\b(de )?\d{4}\b/)
})

test('los eventos van del mas reciente al mas viejo', async ({ page }) => {
  await page.goto('/eventos')
  const res = await page.request.get('/api/eventos?limit=200&depth=0&sort=-fecha')
  const { docs } = await res.json()

  const titulos = await page.locator('[data-item] .carta-titulo').allTextContents()
  expect(titulos).toEqual(docs.map((d: { titulo: string }) => d.titulo))
})

test('se lee con JavaScript desactivado y sin formularios', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/eventos')

  expect(await page.locator('[data-item]').count()).toBeGreaterThan(0)
  expect(await page.locator('form, input, textarea').count()).toBe(0)
  await ctx.close()
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/eventos.spec.ts --project=desktop
```

Esperado: FALLA con 404.

- [ ] **Step 3: Escribir la ruta**

Crear `src/app/(site)/eventos/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'

import { EncabezadoRuta } from '@/components/ui/EncabezadoRuta'
import { SinContenido } from '@/components/ui/SinContenido'
import { TarjetaCarta } from '@/components/ui/TarjetaCarta'
import { desdeEvento } from '@/lib/carta'

export const metadata: Metadata = {
  title: 'Eventos — Fusión con Sazón',
  description:
    'Cumpleaños, casamientos y eventos de empresa que atendimos en Montevideo y alrededores.',
}

export default async function EventosPage() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'eventos',
    limit: 200,
    depth: 1,
    sort: '-fecha',
  })

  const items = docs.map(desdeEvento)

  return (
    <main id="contenido" tabIndex={-1}>
      <EncabezadoRuta
        titulo="Eventos con"
        acento="sabor a hogar"
        entrada="Cumpleaños, casamientos y celebraciones de empresa. Esto es lo que hicimos."
      />

      <section data-seccion="carta" data-theme="light" className="ruta-carta">
        {items.length === 0 ? (
          <SinContenido mensaje="Todavía no hay eventos publicados. Escribinos por WhatsApp y te contamos qué venimos haciendo." />
        ) : (
          <div className="carta-lista eventos-lista">
            {items.map((item, i) => (
              <TarjetaCarta key={item.slug} item={item} indice={i} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
```

- [ ] **Step 4: Estilos**

Añadir a `src/styles/rutas.css`:

```css
/* Los eventos van en grilla vertical siempre: no son un catalogo que se
   hojea buscando algo, son un registro de trabajo hecho. */
@media (min-width: 900px) {
  .eventos-lista {
    grid-template-columns: repeat(2, 1fr);
    gap: 3rem;
  }

  .eventos-lista .carta-foto {
    aspect-ratio: 16 / 10;
  }
}
```

- [ ] **Step 5: Verificar**

```bash
npx playwright test tests/e2e/eventos.spec.ts && npx tsc --noEmit
```

Esperado: PASA, 6 pruebas en tres viewports.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: ruta /eventos"
```

---

### Task 10: Ruta `/contacto`

**Files:**
- Create: `src/app/(site)/contacto/page.tsx`
- Modify: `src/styles/rutas.css`
- Test: `tests/e2e/contacto.spec.ts`

**Interfaces:**
- Consumes: `EncabezadoRuta`, `RichTexto`, colección `paginas` con slug `contacto`
- Produces: la ruta `/contacto`

**Sin formularios.** El único contacto es WhatsApp al +598 91 842 491, sin texto precargado. Sobre el mapa: se embebe Google Maps apuntando a **La Unión, Montevideo** —el barrio, que es dato real del negocio— y **no a una dirección de calle, que nadie facilitó y no se inventa**. El `iframe` va con `loading="lazy"` y `title`, y debajo queda el enlace en texto para quien lo tenga bloqueado. Es la única pieza de terceros del sitio; si se decide sacarla, se cae el `iframe` y el enlace queda solo.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/contacto.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la ruta responde y tiene un solo h1', async ({ page }) => {
  const res = await page.goto('/contacto')
  expect(res?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveCount(1)
})

test('NO hay formularios de ningun tipo', async ({ page }) => {
  await page.goto('/contacto')
  // Decision explicita del cliente. Es la ruta donde mas tienta ponerlo.
  expect(await page.locator('form, input, textarea, select').count()).toBe(0)
})

test('el telefono se puede tocar desde el celular', async ({ page }) => {
  await page.goto('/contacto')
  await expect(page.locator('a[href="tel:+59891842491"]')).toBeVisible()
})

test('el enlace de WhatsApp va al numero correcto y sin texto precargado', async ({ page }) => {
  await page.goto('/contacto')
  const href = await page
    .locator('main a[href*="wa.me"]')
    .first()
    .getAttribute('href')

  expect(href).toBe('https://wa.me/59891842491')
  expect(href, 'el enlace lleva texto precargado').not.toContain('text=')
})

test('estan las dos redes del negocio', async ({ page }) => {
  await page.goto('/contacto')
  await expect(page.locator('main a[href*="instagram.com/fusionconsazon"]')).toBeVisible()
  await expect(page.locator('main a[href*="facebook.com/FusionconSazon"]')).toBeVisible()
})

test('la zona de cobertura esta declarada', async ({ page }) => {
  await page.goto('/contacto')
  await expect(page.locator('[data-cobertura]')).toContainText(/Montevideo/i)
})

test('el mapa es accesible y no bloquea la carga', async ({ page }) => {
  await page.goto('/contacto')
  const mapa = page.locator('[data-mapa] iframe')

  await expect(mapa).toHaveAttribute('loading', 'lazy')
  const titulo = await mapa.getAttribute('title')
  expect(titulo, 'el iframe del mapa no tiene title').toBeTruthy()
})

test('hay alternativa en texto si el mapa no carga', async ({ page }) => {
  await page.goto('/contacto')
  // El iframe es de terceros y puede estar bloqueado. La direccion tiene
  // que llegar igual.
  await expect(page.locator('[data-mapa] a')).toBeVisible()
})

test('se lee con JavaScript desactivado', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/contacto')

  await expect(page.locator('a[href="tel:+59891842491"]')).toBeVisible()
  await ctx.close()
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/contacto.spec.ts --project=desktop
```

Esperado: FALLA con 404.

- [ ] **Step 3: Escribir la ruta**

Crear `src/app/(site)/contacto/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

import { EncabezadoRuta } from '@/components/ui/EncabezadoRuta'
import { Reveal } from '@/components/motion/Reveal'
import { RichTexto } from '@/lib/lexical'

const WHATSAPP = 'https://wa.me/59891842491'
const MAPA_CONSULTA = 'La Unión, Montevideo, Uruguay'

/**
 * cache() de React memoiza por peticion: generateMetadata y el componente
 * piden la misma pagina, y sin esto serian dos viajes a la base por render.
 * No es unstable_cache de Next: no queremos que sobreviva a la peticion.
 */
const traerPagina = cache(async () => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'paginas',
    where: { slug: { equals: 'contacto' } },
    limit: 1,
    depth: 0,
  })
  return docs[0]
})

export async function generateMetadata(): Promise<Metadata> {
  const pagina = await traerPagina()
  return {
    title: pagina?.seo?.titulo ?? 'Contacto — Fusión con Sazón',
    description:
      pagina?.seo?.descripcion ??
      'Catering, tortas y postres y eventos en Montevideo. Escribinos por WhatsApp.',
  }
}

/**
 * Contacto.
 *
 * No hay formularios en todo el sitio: es decision explicita del cliente, y
 * esta es la ruta donde mas tienta ponerlo. Todo pasa por WhatsApp, sin
 * texto precargado, para que quien escribe diga lo suyo y no lo nuestro.
 *
 * El mapa apunta al barrio —La Union, Montevideo—, que es dato real del
 * negocio. Nadie facilito una direccion de calle y no se inventa.
 */
export default async function ContactoPage() {
  const pagina = await traerPagina()

  return (
    <main id="contenido" tabIndex={-1}>
      <EncabezadoRuta
        titulo={pagina?.titulo ?? 'Escribinos'}
        entrada="La forma más rápida de llegar a nosotros es por WhatsApp."
      />

      <section data-seccion="contacto" data-theme="light" className="ruta-contacto">
        <div className="contacto-datos">
          <Reveal className="prosa">
            <RichTexto contenido={pagina?.contenido} />
          </Reveal>

          <ul className="contacto-lista">
            <li>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="cta-boton">
                Escribinos por WhatsApp
              </a>
            </li>
            <li>
              <a href="tel:+59891842491">091 842 491</a>
            </li>
            <li data-cobertura>Montevideo y alrededores · base en La Unión</li>
            <li>
              <a
                href="https://www.instagram.com/fusionconsazon/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>{' '}
              ·{' '}
              <a
                href="https://www.facebook.com/FusionconSazonUruguay"
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
            </li>
          </ul>
        </div>

        <div data-mapa className="contacto-mapa">
          <iframe
            title="Mapa de la zona de cobertura: La Unión, Montevideo"
            src={`https://www.google.com/maps?q=${encodeURIComponent(MAPA_CONSULTA)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          {/* El iframe es de terceros y puede estar bloqueado. La zona
              tiene que llegar igual. */}
          <a
            href={`https://www.google.com/maps/search/${encodeURIComponent(MAPA_CONSULTA)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver La Unión, Montevideo en Google Maps
          </a>
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 4: Estilos**

Añadir a `src/styles/rutas.css`:

```css
.ruta-contacto {
  display: grid;
  gap: 3rem;
  padding: 5rem clamp(1.5rem, 5vw, 6rem) 8rem;
  align-items: start;
}

.contacto-datos {
  display: grid;
  gap: 2rem;
}

.contacto-lista {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
  justify-items: start;
}

.contacto-lista a {
  color: inherit;
}

.contacto-mapa {
  display: grid;
  gap: 0.75rem;
}

/* aspect-ratio declarado: el iframe carga en diferido y sin proporcion
   fija empujaria el contenido al aparecer. */
.contacto-mapa iframe {
  width: 100%;
  aspect-ratio: 4 / 3;
  border: 0;
  border-radius: 0.75rem;
  background: color-mix(in srgb, var(--fg) 8%, transparent);
}

.contacto-mapa a {
  font-size: 0.875rem;
  color: color-mix(in srgb, var(--fg) 70%, transparent);
}

@media (min-width: 900px) {
  .ruta-contacto {
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
  }
}
```

- [ ] **Step 5: Verificar**

```bash
npx playwright test tests/e2e/contacto.spec.ts && npx tsc --noEmit
```

Esperado: PASA, 9 pruebas en tres viewports.

- [ ] **Step 6: Verificar que el mapa no rompe el CLS**

```bash
PROD=1 npx playwright test tests/e2e/presupuesto.spec.ts --project=desktop
```

Esperado: PASA. El presupuesto se mide sobre `/`, que no lleva mapa, pero conviene confirmar que nada de esta tarea movió los números antes de seguir.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: ruta /contacto sin formularios"
```

---

### Task 11: Transición entre páginas

**Files:**
- Create: `src/components/motion/Transicion.tsx`, `src/app/(site)/template.tsx`
- Modify: `src/styles/rutas.css`
- Test: `tests/e2e/transicion.spec.ts`

**Interfaces:**
- Consumes: `useReducedMotion()`, `@/lib/gsap`
- Produces: `<Transicion />` — cliente. Marca `document.documentElement` con `data-transicion="corriendo" | "lista"`.

**Barba.js no sirve:** asume que controla el DOM y choca con React. Se resuelve con un `template.tsx`, que Next vuelve a montar en cada navegación dentro del grupo `(site)`.

La cortina se descubre **al montar la ruta nueva**, no antes de salir de la vieja: en el App Router no hay un gancho fiable de "voy a navegar" que no implique interceptar cada clic. Descubrir al llegar da la lectura correcta —la página nueva aparece detrás de una cortina que se abre— con una fracción de la maquinaria.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/transicion.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la cortina termina abierta y no tapa el contenido', async ({ page }) => {
  await page.goto('/catering')
  await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')

  // Una cortina que se queda puesta deja el sitio inutilizable. Es el
  // fallo mas caro posible de esta tarea, asi que se comprueba solo.
  const tapando = await page.evaluate(() => {
    const el = document.querySelector('[data-cortina]')
    if (!el) return false
    const cs = getComputedStyle(el)
    return cs.pointerEvents !== 'none' || parseFloat(cs.opacity) > 0.01
  })
  expect(tapando, 'la cortina quedo tapando la pagina').toBe(false)
})

test('navegar entre rutas la ejecuta y la termina', async ({ page }) => {
  await page.goto('/')
  await page.locator('header nav').getByRole('link', { name: 'Catering' }).click()

  await expect(page).toHaveURL(/\/catering$/)
  await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')
  await expect(page.locator('h1')).toBeVisible()
})

test('la cortina no roba el foco ni se anuncia', async ({ page }) => {
  await page.goto('/catering')
  const cortina = page.locator('[data-cortina]')
  if ((await cortina.count()) > 0) {
    await expect(cortina).toHaveAttribute('aria-hidden', 'true')
  }
})

test('el contenido queda utilizable despues de navegar', async ({ page }) => {
  await page.goto('/')
  await page.locator('header nav').getByRole('link', { name: 'Eventos' }).click()
  await expect(page).toHaveURL(/\/eventos$/)

  // Si la cortina siguiera capturando clics, esto no llegaria.
  await page.locator('header nav').getByRole('link', { name: 'Nosotros' }).click()
  await expect(page).toHaveURL(/\/nosotros$/)
})

test.describe('con reduced-motion', () => {
  test('no hay transicion en absoluto', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/catering')

    const reducido = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    )
    expect(reducido, 'la emulacion de reduced-motion no llego').toBe(true)

    await expect(page.locator('html')).toHaveAttribute('data-transicion', 'lista')
    await expect(page.locator('h1')).toBeVisible()
    await ctx.close()
  })
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/transicion.spec.ts --project=desktop
```

Esperado: FALLA — `data-transicion` no existe.

- [ ] **Step 3: Implementar Transicion**

Crear `src/components/motion/Transicion.tsx`:

```tsx
'use client'

import { useEffect, useRef, useState } from 'react'

import { useReducedMotion } from '@/lib/motion/useReducedMotion'

/**
 * Modulo, no estado de React: sobrevive al remontaje de template.tsx, que
 * es exactamente lo que hace falta para distinguir "primera carga" de
 * "navegacion". En la primera carga manda la entrada del lazo y esta
 * cortina no debe correr encima.
 */
let primeraCarga = true

/**
 * Cortina de transicion entre paginas.
 *
 * Barba.js no sirve: asume que controla el DOM y choca con React. Next
 * vuelve a montar template.tsx en cada navegacion del grupo (site), asi
 * que ese remontaje es el gancho.
 *
 * La cortina se DESCUBRE al llegar, no se corre antes de salir: en el App
 * Router no hay un gancho fiable de "voy a navegar" sin interceptar cada
 * clic. Descubrir al llegar da la misma lectura con una fraccion de la
 * maquinaria.
 *
 * Si algo falla, la cortina se quita igual: quedarse puesta dejaria el
 * sitio inutilizable, y ese es el peor final posible de esta pieza.
 */
export function Transicion() {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useReducedMotion()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const root = document.documentElement

    // Primera carga de la sesion: la entrada del lazo se ocupa de recibir.
    if (primeraCarga) {
      primeraCarga = false
      root.dataset.transicion = 'lista'
      return
    }

    if (reducido) {
      root.dataset.transicion = 'lista'
      return
    }

    setVisible(true)
    root.dataset.transicion = 'corriendo'

    let cancelado = false
    const terminar = () => {
      setVisible(false)
      root.dataset.transicion = 'lista'
    }

    // Red de seguridad: si GSAP no llega a cargar, la cortina se va igual.
    const seguro = window.setTimeout(terminar, 1500)

    void (async () => {
      const { registerGsap, gsap, EASE_MARCA } = await import('@/lib/gsap')
      if (cancelado) return
      registerGsap()

      const el = ref.current
      if (!el) return

      gsap.fromTo(
        el,
        { scaleY: 1 },
        {
          scaleY: 0,
          duration: 0.7,
          ease: EASE_MARCA,
          transformOrigin: 'top center',
          onComplete: () => {
            window.clearTimeout(seguro)
            terminar()
          },
        },
      )
    })()

    return () => {
      cancelado = true
      window.clearTimeout(seguro)
      terminar()
    }
  }, [reducido])

  if (!visible) return null

  return <div ref={ref} data-cortina aria-hidden="true" className="cortina" />
}
```

- [ ] **Step 4: Montarla en el template**

Crear `src/app/(site)/template.tsx`:

```tsx
import { Transicion } from '@/components/motion/Transicion'

/**
 * Next vuelve a montar este archivo en cada navegacion dentro del grupo
 * (site) —a diferencia de layout.tsx, que persiste—. Ese remontaje es el
 * gancho de la transicion entre paginas.
 *
 * No se pone nada mas aca: todo lo que viva en template se reconstruye en
 * cada navegacion, y eso incluye tirar y rehacer su estado.
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Transicion />
      {children}
    </>
  )
}
```

- [ ] **Step 5: Estilos de la cortina**

Añadir a `src/styles/rutas.css`:

```css
/* pointer-events: none siempre. La cortina es decorado: aunque se quedara
   puesta por un fallo, nunca puede impedir usar el sitio. */
.cortina {
  position: fixed;
  inset: 0;
  z-index: 90;
  pointer-events: none;
  background: var(--color-cacao);
  transform-origin: top center;
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .cortina {
    display: none;
  }
}
```

Sobre el apilado: el header está en `z-index: 50` y el enlace de salto en `100`. La cortina en `90` queda **encima del header** durante la transición, que es lo correcto, y **por debajo del enlace de salto**, que nunca debe quedar tapado.

- [ ] **Step 6: Verificar**

```bash
npx playwright test tests/e2e/transicion.spec.ts && npx tsc --noEmit
```

Esperado: PASA, 5 pruebas.

- [ ] **Step 7: Verificar que no rompió lo anterior**

```bash
npx playwright test tests/e2e/header.spec.ts tests/e2e/theme.spec.ts tests/e2e/a11y.spec.ts --project=desktop
```

Esperado: PASA. La cortina se monta en todas las rutas y es lo primero que puede romper el tema por sección o el escaneo de axe.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: transicion entre paginas con cortina propia"
```

---

### Task 12: Entrada con el trazo del lazo

**Files:**
- Create: `src/components/motion/LoopDraw.tsx`
- Modify: `src/app/(site)/layout.tsx`, `src/styles/rutas.css`
- Test: `tests/e2e/entrada.spec.ts`

**Interfaces:**
- Consumes: `useReducedMotion()`, `@/lib/gsap`
- Produces: `<LoopDraw />` — cliente. Marca `document.documentElement` con `data-entrada="corriendo" | "lista"`. Usa `sessionStorage` con la clave `fcs-entrada`.

El logotipo es un lazo infinito que une lo salado y lo dulce. En la primera visita de la sesión se dibuja una vez como trazo SVG, **en menos de 800 ms**, y no se repite.

- [ ] **Step 1: Escribir la prueba que falla**

Crear `tests/e2e/entrada.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('la entrada corre en la primera visita y termina', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-entrada', 'lista', { timeout: 5000 })
})

test('la entrada dura menos de 800 ms', async ({ page }) => {
  await page.goto('/')

  const duracion = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const inicio = performance.now()
        const root = document.documentElement
        if (root.dataset.entrada === 'lista') return resolve(0)

        const obs = new MutationObserver(() => {
          if (root.dataset.entrada === 'lista') {
            obs.disconnect()
            resolve(performance.now() - inicio)
          }
        })
        obs.observe(root, { attributes: true, attributeFilter: ['data-entrada'] })
        setTimeout(() => {
          obs.disconnect()
          resolve(9999)
        }, 5000)
      }),
  )

  expect(duracion, 'la entrada tarda mas de 800 ms').toBeLessThan(800)
})

test('no se repite en la misma sesion', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-entrada', 'lista')

  expect(await page.evaluate(() => sessionStorage.getItem('fcs-entrada'))).toBe('vista')

  await page.goto('/catering')
  // Ya vista: nunca llega a montar el velo.
  expect(await page.locator('[data-entrada-velo]').count()).toBe(0)
})

test('el velo no roba el foco ni se anuncia', async ({ page }) => {
  await page.goto('/')
  const velo = page.locator('[data-entrada-velo]')
  if ((await velo.count()) > 0) {
    await expect(velo).toHaveAttribute('aria-hidden', 'true')
  }
})

test('el contenido esta ahi aunque la entrada este corriendo', async ({ page }) => {
  await page.goto('/')
  // La entrada es un velo encima, no una pantalla de carga: el HTML del
  // servidor ya llego y el h1 existe desde el primer byte.
  await expect(page.locator('h1')).toContainText('Fusión con')
})

test.describe('con reduced-motion', () => {
  test('la entrada se salta entera', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')

    const reducido = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    )
    expect(reducido, 'la emulacion de reduced-motion no llego').toBe(true)

    await expect(page.locator('html')).toHaveAttribute('data-entrada', 'lista')
    expect(await page.locator('[data-entrada-velo]').count()).toBe(0)
    await ctx.close()
  })
})
```

- [ ] **Step 2: Ejecutar y verificar que falla**

```bash
npx playwright test tests/e2e/entrada.spec.ts --project=desktop
```

Esperado: FALLA — `data-entrada` no existe.

- [ ] **Step 3: Implementar LoopDraw**

Crear `src/components/motion/LoopDraw.tsx`:

```tsx
'use client'

import { useEffect, useRef, useState } from 'react'

import { useReducedMotion } from '@/lib/motion/useReducedMotion'

const CLAVE = 'fcs-entrada'

/** Lemniscata: el lazo infinito del logotipo, que une lo salado y lo dulce. */
const LAZO =
  'M100,50 C100,10 190,10 190,50 C190,90 100,90 100,50 C100,10 10,10 10,50 C10,90 100,90 100,50 Z'

/**
 * Entrada del sitio: el lazo se dibuja una vez, en menos de 800 ms.
 *
 * Es un velo ENCIMA del contenido, no una pantalla de carga: el HTML del
 * servidor ya llego y el titular existe desde el primer byte. Si el
 * JavaScript nunca cargara, no pasaria absolutamente nada.
 *
 * Una vez por sesion, con sessionStorage: repetirla en cada navegacion la
 * convertiria de gesto en peaje.
 *
 * El velo se monta solo despues del primer render del cliente, asi que no
 * participa del HTML del servidor y no puede retrasar el LCP.
 */
export function LoopDraw() {
  const ref = useRef<SVGPathElement>(null)
  const reducido = useReducedMotion()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const root = document.documentElement

    const terminar = () => {
      setVisible(false)
      root.dataset.entrada = 'lista'
      try {
        sessionStorage.setItem(CLAVE, 'vista')
      } catch {
        // Modo privado o almacenamiento bloqueado: se repite la entrada,
        // que es molesto pero inocuo. No es motivo para tumbar la pagina.
      }
    }

    let yaVista = false
    try {
      yaVista = sessionStorage.getItem(CLAVE) === 'vista'
    } catch {
      yaVista = false
    }

    if (reducido || yaVista) {
      root.dataset.entrada = 'lista'
      return
    }

    setVisible(true)
    root.dataset.entrada = 'corriendo'

    let cancelado = false
    // Red de seguridad: si GSAP no llega, el velo se va igual.
    const seguro = window.setTimeout(terminar, 1200)

    void (async () => {
      const { registerGsap, gsap, EASE_MARCA } = await import('@/lib/gsap')
      if (cancelado) return
      registerGsap()

      const path = ref.current
      if (!path) return

      const largo = path.getTotalLength()

      // 700 ms de trazo mas 150 de desvanecido: el presupuesto del spec
      // es 800 ms y los dos tramos se solapan.
      const tl = gsap.timeline({
        onComplete: () => {
          window.clearTimeout(seguro)
          terminar()
        },
      })

      tl.fromTo(
        path,
        { strokeDasharray: largo, strokeDashoffset: largo },
        { strokeDashoffset: 0, duration: 0.55, ease: EASE_MARCA },
      ).to('[data-entrada-velo]', { opacity: 0, duration: 0.2, ease: EASE_MARCA }, '-=0.05')
    })()

    return () => {
      cancelado = true
      window.clearTimeout(seguro)
    }
  }, [reducido])

  if (!visible) return null

  return (
    <div data-entrada-velo aria-hidden="true" className="entrada-velo">
      <svg viewBox="0 0 200 100" className="entrada-lazo" focusable="false">
        <path
          ref={ref}
          d={LAZO}
          fill="none"
          stroke="var(--color-crema)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}
```

- [ ] **Step 4: Montarla en el layout**

En `src/app/(site)/layout.tsx`, importar `LoopDraw` y renderizarla **después** de `<Cursor />`. Va en el layout y no en el template: es una vez por sesión, no por navegación.

```tsx
        <Cursor />
        <LoopDraw />
```

- [ ] **Step 5: Estilos del velo**

Añadir a `src/styles/rutas.css`:

```css
/* z-index 95: encima de la cortina de transicion (90) y del header (50),
   por debajo del enlace de salto (100), que nunca debe quedar tapado. */
.entrada-velo {
  position: fixed;
  inset: 0;
  z-index: 95;
  display: grid;
  place-items: center;
  pointer-events: none;
  background: var(--color-cacao);
}

.entrada-lazo {
  width: min(40vw, 18rem);
  height: auto;
}

@media (prefers-reduced-motion: reduce) {
  .entrada-velo {
    display: none;
  }
}
```

- [ ] **Step 6: Verificar**

```bash
npx playwright test tests/e2e/entrada.spec.ts && npx tsc --noEmit
```

Esperado: PASA, 6 pruebas.

- [ ] **Step 7: Verificar que no hundió el LCP**

```bash
PROD=1 npx playwright test tests/e2e/presupuesto.spec.ts --project=desktop
```

Esperado: PASA. El LCP venía en 216 ms con 2500 de presupuesto. Si subió por encima de 2500, la entrada está bloqueando el pintado y hay que revisarla antes de seguir; si subió mucho pero sigue dentro, anotarlo en el commit.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: entrada con el trazo del lazo, una vez por sesion"
```

---

### Task 13: Barrera de accesibilidad, presupuesto y sin-JavaScript en las seis rutas

**Files:**
- Modify: `tests/e2e/a11y.spec.ts`, `tests/e2e/presupuesto.spec.ts`
- Create: `tests/e2e/rutas.spec.ts`
- Test: los tres archivos anteriores

**Interfaces:**
- Consumes: `RUTAS` de `tests/e2e/ayudas.ts`
- Produces: nada de producción. Es la barrera que cierra la fase.

La fase 2 cerró con una barrera equivalente sobre la Home. Ésta la extiende a las seis rutas: sin ella, las fases anteriores están protegidas y las nuevas no.

- [ ] **Step 1: Escribir la prueba transversal**

Crear `tests/e2e/rutas.spec.ts`:

```ts
import { test, expect } from '@playwright/test'
import { RUTAS } from './ayudas'

for (const ruta of RUTAS) {
  test(`${ruta} responde 200`, async ({ page }) => {
    const res = await page.goto(ruta)
    expect(res?.status()).toBe(200)
  })

  test(`${ruta} tiene exactamente un h1`, async ({ page }) => {
    await page.goto(ruta)
    await expect(page.locator('h1')).toHaveCount(1)
  })

  test(`${ruta} declara titulo y descripcion para buscadores`, async ({ page }) => {
    await page.goto(ruta)
    expect((await page.title()).length).toBeGreaterThan(5)

    const desc = await page.locator('meta[name="description"]').getAttribute('content')
    expect(desc, `${ruta} no declara meta description`).toBeTruthy()
  })

  test(`${ruta} NO tiene formularios`, async ({ page }) => {
    await page.goto(ruta)
    // Decision explicita del cliente: sin formularios en todo el sitio.
    expect(await page.locator('form, input, textarea, select').count()).toBe(0)
  })

  test(`${ruta} tiene el boton flotante de WhatsApp`, async ({ page }) => {
    await page.goto(ruta)
    const boton = page.locator('a[href="https://wa.me/59891842491"]').first()
    await expect(boton).toBeAttached()
  })

  test(`${ruta} se lee con JavaScript desactivado`, async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false })
    const page = await ctx.newPage()
    await page.goto(ruta)

    const texto = (await page.locator('main').innerText()).trim()
    expect(texto.length, `${ruta} no se renderizo en el servidor`).toBeGreaterThan(120)
    await ctx.close()
  })

  test(`${ruta} llega al contenido por teclado`, async ({ page }) => {
    await page.goto(ruta)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await expect(page.locator('main')).toBeFocused()
  })
}

test('la navegacion del header alcanza las cinco rutas internas', async ({ page }) => {
  await page.goto('/')
  const nav = page.locator('header nav')

  for (const [texto, href] of [
    ['Catering', '/catering'],
    ['Tortas y Postres', '/tortas-y-postres'],
    ['Eventos', '/eventos'],
    ['Nosotros', '/nosotros'],
    ['Contacto', '/contacto'],
  ] as const) {
    await expect(nav.getByRole('link', { name: texto })).toHaveAttribute('href', href)
  }
})
```

- [ ] **Step 2: Ejecutar y verificar**

```bash
npx playwright test tests/e2e/rutas.spec.ts --project=desktop
```

Esperado: PASA, 43 pruebas. Si alguna falla, **es un hallazgo real**: arreglar la ruta, no la prueba.

- [ ] **Step 3: Extender la barrera de accesibilidad**

En `tests/e2e/a11y.spec.ts`, reemplazar **la línea de imports y la primera prueba** (`la home no tiene violaciones de accesibilidad detectables`) por este bloque. Las otras cuatro pruebas del archivo se dejan intactas.

```ts
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { RUTAS } from './ayudas'

for (const ruta of RUTAS) {
  test(`${ruta} no tiene violaciones de accesibilidad detectables`, async ({ page }) => {
    await page.goto(ruta)

    // Analizar a mitad de una animacion da falsos positivos de contraste:
    // un texto en opacidad 0,4 sobre su fondo no cumple, aunque su estado
    // final si. Se espera a que no quede ningun reveal en curso.
    await page.evaluate(() =>
      document.querySelectorAll('[data-reveal]').forEach((e) => e.scrollIntoView()),
    )
    await expect
      .poll(() => page.locator('[data-reveal="pendiente"]').count(), { timeout: 15_000 })
      .toBe(0)

    // Tambien se espera a la entrada del lazo: escanear con el velo puesto
    // mide el contraste contra el velo y no contra la pagina.
    await expect(page.locator('html')).toHaveAttribute('data-entrada', 'lista')

    // NO se vuelve al tope antes de escanear. El hero esta fijado sin
    // espaciado, asi que arriba de todo queda superpuesto sobre las
    // secciones siguientes —ese es el efecto buscado—, y axe entonces
    // calcula el contraste de esas secciones contra el hero.

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze()

    const detalle = violations.flatMap((v) =>
      v.nodes.map(
        (n) => `${v.id} → ${n.target.join(' ')} :: ${n.failureSummary?.split('\n')[1] ?? ''}`,
      ),
    )
    expect(detalle, `violaciones en ${ruta}`).toEqual([])
  })
}
```

Las otras cuatro pruebas del archivo se dejan como están: siguen midiendo la Home, y `rutas.spec.ts` ya cubre las demás.

- [ ] **Step 4: Ejecutar la accesibilidad**

```bash
npx playwright test tests/e2e/a11y.spec.ts
```

Esperado: PASA. Los tres puntos donde es más probable que aparezca una violación real: el contraste del chip de cocina sobre crema, el del botón de filtro activo, y el `iframe` del mapa. Si axe marca alguno, **corregir el CSS**, no relajar la prueba.

- [ ] **Step 5: Extender el presupuesto a las rutas nuevas**

Reemplazar el contenido de `tests/e2e/presupuesto.spec.ts` por esto. Los comentarios que explican por qué se movieron los límites y por qué se mide comprimido se conservan enteros: son la memoria de dos decisiones que costaron discutirse.

```ts
import { test, expect } from '@playwright/test'
import { RUTAS } from './ayudas'

/**
 * El limite total era 200 KB y se subio a 240 el 2026-08-04, con decision
 * explicita del cliente y este razonamiento:
 *
 * Lo que percibe alguien buscando catering desde el celular es cuando puede
 * leer y tocar la pagina, y eso lo gobierna el JS BLOQUEANTE y el LCP, no el
 * total. Los 43 KB de GSAP y Lenis llegan despues de que la pagina ya es
 * usable. La alternativa era rehacer la arquitectura de movimiento entera
 * —IntersectionObserver y CSS en lugar de GSAP— perdiendo el revelado linea
 * por linea y degradando el parallax en Firefox, todo para defender un
 * numero redondo elegido a ojo.
 */
const LIMITE_JS_KB = 240

/**
 * LCP: el momento en que aparece el elemento mas grande de la pantalla. Es
 * el numero del spec y lo que de verdad percibe alguien buscando catering
 * desde el celular.
 *
 * Reemplaza a la metrica anterior de "JS bloqueante", que se descarto el
 * 2026-08-04 por no medir lo que decia medir. Clasificaba los archivos
 * segun cayeran antes o despues del evento load, y eso resulto ser un
 * accidente de temporizacion: al agregar el hero fijado, el fragmento de
 * GSAP paso de "diferido" a "bloqueante" sin que el codigo cambiara, solo
 * porque termino de bajar unos milisegundos antes.
 */
const LIMITE_LCP_MS = 2500

// Estas pruebas solo tienen sentido contra un build de produccion: en
// desarrollo el bundle incluye HMR y codigo sin minificar.
test.skip(process.env.PROD !== '1', 'requiere PROD=1 (build de produccion)')

for (const ruta of RUTAS) {
  test(`el JS de ${ruta} no supera el presupuesto`, async ({ page }) => {
    test.setTimeout(120_000)

    // 'networkidle' no se asienta con imagenes en carga diferida. Se espera
    // a 'load' y despues a que deje de aparecer JS nuevo, que es
    // exactamente la condicion que interesa medir.
    await page.goto(ruta, { waitUntil: 'load' })
    await expect
      .poll(
        async () =>
          page.evaluate(
            () =>
              performance
                .getEntriesByType('resource')
                .filter((e) => e.name.includes('/_next/static') && e.name.endsWith('.js')).length,
          ),
        { intervals: [500, 500, 500, 500, 500], timeout: 20_000 },
      )
      .toBeGreaterThan(0)
    await page.waitForTimeout(2500)

    // encodedBodySize es el peso COMPRIMIDO, que es lo que realmente viaja.
    // Medir el cuerpo decodificado daria un numero dos o tres veces mayor y
    // no comparable con un presupuesto expresado en KB comprimidos.
    const archivos = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .filter((e): e is PerformanceResourceTiming => 'initiatorType' in e)
        .filter((e) => e.name.includes('/_next/static') && e.name.endsWith('.js'))
        .map((e) => ({
          nombre: e.name.split('/').pop() ?? e.name,
          comprimido: e.encodedBodySize,
          descomprimido: e.decodedBodySize,
        })),
    )

    const kb = (n: number) => n / 1024
    const total = kb(archivos.reduce((a, f) => a + f.comprimido, 0))
    const sinComprimir = kb(archivos.reduce((a, f) => a + f.descomprimido, 0))

    console.log(
      `  ${ruta} — JS total: ${total.toFixed(1)} KB comprimido ` +
        `(${sinComprimir.toFixed(1)} KB sin comprimir) en ${archivos.length} archivos`,
    )
    for (const f of [...archivos].sort((a, b) => b.comprimido - a.comprimido).slice(0, 6)) {
      console.log(`    ${kb(f.comprimido).toFixed(1).padStart(6)} KB  ${f.nombre}`)
    }

    expect(total, `presupuesto total de ${LIMITE_JS_KB} KB comprimidos en ${ruta}`).toBeLessThan(
      LIMITE_JS_KB,
    )
  })

  test(`el contenido de ${ruta} aparece dentro del presupuesto de LCP`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto(ruta, { waitUntil: 'load' })

    const lcp = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let ultimo = 0
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) ultimo = e.startTime
          }).observe({ type: 'largest-contentful-paint', buffered: true })
          setTimeout(() => resolve(ultimo), 3000)
        }),
    )

    console.log(`  ${ruta} — LCP: ${lcp.toFixed(0)} ms`)
    expect(lcp, `presupuesto de LCP de ${LIMITE_LCP_MS} ms en ${ruta}`).toBeLessThan(LIMITE_LCP_MS)
  })

  test(`no hay desplazamiento de layout al cargar ${ruta}`, async ({ page }) => {
    await page.goto(ruta)

    const cls = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0
          new PerformanceObserver((list) => {
            for (const e of list.getEntries() as unknown as Array<{
              value: number
              hadRecentInput: boolean
            }>) {
              if (!e.hadRecentInput) total += e.value
            }
          }).observe({ type: 'layout-shift', buffered: true })
          setTimeout(() => resolve(total), 3000)
        }),
    )

    console.log(`  ${ruta} — CLS: ${cls.toFixed(4)}`)
    expect(cls, `CLS en ${ruta}`).toBeLessThan(0.1)
  })
}
```

El CLS es el que más importa en `/contacto`: el `iframe` del mapa carga en diferido y sin la proporción declarada empujaría el contenido al aparecer.

- [ ] **Step 6: Medir contra build de producción**

```bash
PROD=1 npx playwright test tests/e2e/presupuesto.spec.ts --project=desktop
```

Esperado: PASA en las seis rutas. Anotar los números que imprime.

Si el JS total se pasa de 240 KB, recortar **en este orden**: verificar que `SplitText` y `Flip` siguen bajo demanda → que GSAP y Lenis siguen importándose dentro de efectos → reducir componentes cliente → quitar el cursor propio, que es el de menor valor por kilobyte. **No subir el límite.**

- [ ] **Step 7: Suite completa**

```bash
npm run test:unit && npm run test:e2e && npx tsc --noEmit
```

Verificar con `&&`, nunca con `;`: `npx tsc --noEmit; echo "ok"` imprime "ok" aunque falle.

Esperado: todo en verde. La suite pasa de 315 a unas 460 pruebas e2e y de 32 a unas 45 unitarias.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "test: barrera de accesibilidad y presupuesto de la fase 3"
```

- [ ] **Step 9: Actualizar el traspaso**

En `docs/TRASPASO.md`:

- Marcar la fase 3 como ✅ completa en la tabla del §2.
- Actualizar el recuento de pruebas y los números de rendimiento medidos en el paso 6.
- Añadir a `§8 Cosas que cuestan encontrar` lo que haya costado encontrar en esta fase.
- Añadir `npm run fixtures:sembrar` y `npm run fixtures:limpiar` a la tabla de comandos del §3, con la nota de que la suite los ejecuta sola.
- Vaciar el bloque «Fase 3 — rutas internas» del §11 y dejar la fase 4 como lo único pendiente.
- Añadir este plan a la tabla del §12.

```bash
git add -A
git commit -m "docs: traspaso al cierre de la fase 3"
```

- [ ] **Step 10: Cerrar la rama**

```bash
git checkout main && git merge --no-ff fase-3-rutas && git push
```

---

## Notas de ejecución

**Antes de empezar:** crear la rama.

```bash
git checkout -b fase-3-rutas
```

**Reiniciar el servidor** tras cualquier cambio en `payload.config.ts`, colecciones o globales. Esta fase no toca ninguno, pero si aparece la necesidad: sin reinicio las rutas nuevas dan 404 sin ningún error en el log.

**Los fixtures escriben en la base real.** Se borran en el teardown y la siembra limpia primero, así que no se acumulan. Si una ejecución se interrumpe y quedan documentos con prefijo `e2e-` a la vista en el panel:

```bash
npm run fixtures:limpiar
```

**Orden de dependencias entre tareas:** 1 y 2 son independientes. 3 depende de 2. 4 depende de 1. 5, 6 y 7 dependen de 4. 8 depende de 4. 9 y 10 dependen de 3. 11 y 12 son independientes de todo lo anterior. 13 depende de todas.
