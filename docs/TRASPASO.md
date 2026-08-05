# Traspaso — Fusión con Sazón v2

Estado al 2026-08-05. Todo lo necesario para retomar el proyecto en una sesión nueva.

---

## 1. Qué es

Reconstrucción del sitio de **Fusión con Sazón** — catering, tortas y postres, y eventos en
Montevideo (La Unión), Uruguay. Lo llevan **Herminia y Oscar**, una pareja con más de 20 años
de oficio que emigró de Venezuela a Uruguay hace 7 años.

El sitio actual corre en WordPress: https://fusionconsazon.uy

**Referencia de acabado:** https://estrela.studio — sólo visual y técnica, sin copiar contenido
ni assets.

**Objetivo de negocio:** comunicar el oficio y derivar consultas a WhatsApp. No vende en línea.

---

## 2. Estado

| Fase | Estado |
|---|---|
| 0 — Fundaciones | ✅ completa |
| 1 — Contenido y panel | ✅ completa |
| 2 — Home | ✅ completa |
| 3 — Rutas internas | ⬜ sin planificar |
| 4 — Cierre y despliegue | ⬜ sin planificar |

**Verificado contra build de producción:** LCP 216 ms · CLS 0,0000 · JS total 198,1 KB de 240 ·
axe sin violaciones WCAG 2 A/AA.

**Suite:** 315 pruebas e2e en tres viewports (375, 768, 1440) + 32 unitarias.

`main` está limpio y subido a https://github.com/Marcos33330/fusion-con-sazon-version-2

---

## 3. Cómo arrancar

```bash
cd C:\Users\niera\OneDrive\Documents\fusion-con-sazon-version-2
npm install
npm run dev
```

Sitio en http://localhost:3000 · panel en http://localhost:3000/admin

### Variables de entorno

`.env` ya existe y está completo (y en `.gitignore`). Tres variables:

| Variable | Origen |
|---|---|
| `DATABASE_URI` | Neon, Postgres |
| `PAYLOAD_SECRET` | generado localmente |
| `UPLOADTHING_TOKEN` | UploadThing, token V7 |

### Comandos

```bash
npm run dev                      # desarrollo
npm run build                    # build de produccion
npm run test:unit                # vitest
npm run test:e2e                 # playwright, contra dev
npx tsc --noEmit                 # chequeo de tipos
npm run generate:importmap       # tras agregar plugins de Payload
npm run migrate:wp               # migracion desde WordPress (ya ejecutada)
npm run verificar:almacenamiento # sube una imagen real a UploadThing y la borra
```

**Medición de presupuesto y rendimiento** — obligatorio `PROD=1`, que construye en `.next-prod`
para no chocar con el servidor de desarrollo:

```bash
PROD=1 npx playwright test tests/e2e/presupuesto.spec.ts --project=desktop
```

---

## 4. Stack

Next.js 16.3 · React 19.2 · TypeScript · Payload 3.87 · Postgres (Neon) · UploadThing 7.3 ·
Tailwind 4.3 · GSAP 3.15 · Lenis 1.3 · Playwright 1.62 · Vitest 4.1

---

## 5. Identidad visual

Colores muestreados **del logotipo**, no aproximados:

```
--color-cacao:     #33180A   "Fusión", contorno del lazo
--color-frambuesa: #E80541   "con sazón", lóbulo dulce
--color-ambar:     #F8A010   lóbulo salado
--color-crema:     #FDF8F2   base cálida
```

Más una escala neutra de 7 pasos (`--color-n-0` a `--color-n-6`) derivada del cacao.

**Frambuesa y ámbar son acento y nunca ocupan fondo de sección.**

- **Tipografía:** Fraunces (display) + Nunito Sans (cuerpo), vía `next/font`.
- **Un solo easing en todo el sitio:** `cubic-bezier(.16, 1, .3, 1)`, en GSAP como `EASE_MARCA`.
- **Concepto de movimiento:** el logotipo es un **lazo infinito** que une lo salado y lo dulce.
  Aparece en el cursor propio y es el lenguaje de las transiciones.

---

## 6. Decisiones tomadas, con su motivo

Estas ya se discutieron y cerraron. **No re-litigar sin motivo nuevo.**

| Decisión | Motivo |
|---|---|
| **Sin formularios en todo el sitio** | Decisión explícita del cliente. Único contacto: botón flotante de WhatsApp al +598 91 842 491, **sin texto precargado**. Hay pruebas que fallan si aparece un `form` o un `input`. |
| **Reseñas curadas, no API de Google** | La API exige tarjeta, devuelve máximo 5 elegidas por Google y prohíbe cachear más de 30 días. |
| **Sin sección de FAQs** | Reemplazada por reseñas: para un catering la prueba social pesa más. Hay una prueba que verifica que `/api/faqs` devuelva 404. |
| **UploadThing en vez de R2 o Vercel Blob** | Blob no aparece en el panel de Vercel; R2 exige habilitar con tarjeta. UploadThing tiene plan gratuito sin tarjeta. |
| **La Home es una puerta de entrada** | Lleva tarjetas hacia las rutas internas, no galerías. Hay una prueba que falla con más de 6 imágenes en `main`. |
| **Sin 3D ni WebGL** | La referencia tampoco tiene: su objeto del hero es una imagen pre-renderizada. |
| **Sólo español** | Sin i18n. |
| **Presupuesto: 160 KB bloqueante / 240 KB total** | Empezó en 140/200. React 19 + Next 16 ocupan 111 KB de piso. Ver §8. |
| **Región de UploadThing: `sea1` (Singapur)** | Cambiarla es pago. Las subidas desde Montevideo son lentas; la entrega la resuelve el CDN. |

---

## 7. Reglas de contenido

**Nunca inventar contenido para este negocio.** Es un negocio real.

- **Las reseñas se copian literales** de Google. No se editan, no se resumen, no se inventan.
  Si no alcanzan para llenar la sección, se muestran menos. La colección lo dice en el panel.
- **Los platos y tortas no tienen nombre en el sitio actual** — son fotos sueltas en una
  galería. No inventarles nombres: los cargan Herminia y Oscar desde el panel.
- **El texto de Nosotros es literal** del sitio actual. Es la voz de ellos.

---

## 8. Cosas que cuestan encontrar

Aprendidas a los golpes. Leer antes de depurar.

### Payload

- **Agregar una colección o un global exige reiniciar el servidor.** Payload carga la
  configuración al arrancar y empuja el esquema a Postgres. Sin reinicio las rutas nuevas dan
  **404 sin ningún error en el log**.
- **Tras instalar un plugin hay que correr `npm run generate:importmap`.** Si no, el panel
  responde 200 **pero sin formulario**, y el único rastro es una línea perdida en el log.
- **Los hooks de colección y de global tienen tipos distintos.** Por eso existen
  `revalidarColeccion` y `revalidarGlobal` por separado; uno no se puede pasar donde va el otro.
- **`GET /api/globals/portadas` devuelve `{}` hasta que alguien guarde.** Payload devuelve los
  datos, no la forma. Los campos se verifican en `tests/unit/portadas.test.ts`.
- **`revalidateTag` falla fuera de una petición de Next** (por ejemplo en un script suelto). El
  hook lo captura y el guardado se completa igual: una caché vieja es mejor que un editor que
  pierde su cambio.

### Next 16

- **`revalidateTag(tag, profile)` exige dos argumentos.** En Next 15 recibía sólo la etiqueta.
  Se usa `'max'`.
- **`next dev` genera `AGENTS.md` y `CLAUDE.md` solos.** Están commiteados a propósito.

### Pruebas

- **`test.use({ reducedMotion })` NO aplica la emulación** en Playwright 1.62 con esta
  configuración. Hay que crear el contexto a mano con
  `browser.newContext({ reducedMotion: 'reduce' })`. Hay una prueba que verifica que la
  emulación llegó, para que un fallo silencioso no pase por verde.
- **El presupuesto se mide en KB comprimidos** (`encodedBodySize`), no con `res.body()`, que
  devuelve el cuerpo descomprimido. Comparar unidades distintas da un fallo falso de 3x.
- **Medir sólo el JS total esconde el efecto de diferir código.** Diferir no baja el total,
  cambia cuándo llega. Por eso se mide bloqueante y diferido por separado.
- **Axe con animaciones en curso da falsos positivos de contraste:** un texto en opacidad 0,4
  no cumple aunque su estado final sí. La prueba espera a que no quede ningún reveal pendiente.
- **El hero fijado sin espaciado tapa las secciones siguientes cuando la página está arriba.**
  Es el efecto buscado, pero axe calcula entonces el contraste contra el hero. La prueba escanea
  con la página abajo.
- **`scrollIntoViewIfNeeded` no mueve nada en las secciones finales** porque la página ya está
  al fondo: la prueba mide la sección equivocada **sin avisar**. Usar la función `centrar()` de
  `tests/e2e/theme.spec.ts`.
- **La suite falla bajo carga si no se precalienta.** `tests/global-setup.ts` pide `/` y `/admin`
  una vez antes de arrancar los workers: sin eso los tres piden `/admin` en frío a la vez.
- **Verificar con `&&`, nunca con `;`.** `npx tsc --noEmit; echo "ok"` imprime "ok" aunque falle.

### Windows

- El build de producción escribe en `.next-prod` (via `PROD=1`) porque compartir `.next` con el
  servidor de desarrollo da `EPERM`: Windows mantiene los archivos bloqueados.

---

## 9. Arquitectura

```
/src
  /app/(site)        rutas públicas — componentes de SERVIDOR
  /app/(payload)     panel de administración
  /components
    /motion          Reveal, SplitReveal, Parallax, HeroPin — cliente
    /sections        Hero, Tarjetas, Servicios, Nosotros, Resenas, Cta — servidor
    /ui              Header, Cursor, BotonWhatsapp, TarjetaSeccion
  /collections       Users, Media, Platos, Tortas, Eventos, Resenas, Paginas
  /globals           Portadas
  /lib
    /gsap            registro de plugins y EASE_MARCA
    /lenis           SmoothScroll
    /motion          useReducedMotion
    /theme           ThemeObserver
    media.ts         normaliza campos de subida de Payload
    revalidate.ts    revalidarColeccion y revalidarGlobal
  /scripts           migrate-wordpress, seed-contenido, verificar-uploadthing
  /styles            tokens.css, typography.css, home.css
```

**Dos reglas que sostienen todo:**

1. **Las secciones son componentes de servidor.** Sólo los envoltorios de `/motion` y los
   componentes de `/ui` con estado llevan `'use client'`. Es lo que sostiene el presupuesto.
2. **Las secciones no saben animar.** Reciben comportamiento envolviéndose en `/motion`, que
   consulta `useReducedMotion()`. Eso permite apagar el movimiento entero sin tocarlas.

**`useReducedMotion()` es la única fuente de verdad.** Ningún otro módulo llama a `matchMedia`
para esto.

**`SplitText` y `Flip` se cargan bajo demanda** con `cargarSplitText()` y `cargarFlip()`. Hay
una prueba que falla si vuelven a un import estático del módulo base.

---

## 10. Presupuesto de rendimiento

| Métrica | Límite | Actual |
|---|---|---|
| JS **bloqueante** | 160 KB | ~142 KB |
| JS total | 240 KB | 198,1 KB |
| LCP | 2500 ms | 216 ms |
| CLS | 0,1 | 0,0000 |

**Los límites se movieron dos veces, con motivo:**

- Bloqueante 140 → 160 KB: React 19 + Next 16 ocupan **111 KB de piso** que no se recorta sin
  cambiar de framework.
- Total 200 → 240 KB: lo que percibe quien busca catering desde el celular es **cuándo puede
  leer y tocar**, y eso lo gobierna el bloqueante y el LCP. Los 43 KB de GSAP y Lenis llegan
  después de que la página ya es usable. La alternativa era rehacer la arquitectura de
  movimiento entera para defender un número redondo elegido a ojo.

**El límite que protege la experiencia real es el bloqueante.**

Si aprieta, recortar en este orden: verificar que SplitText y Flip sigan bajo demanda → que GSAP
y Lenis sigan importándose dentro de efectos → reducir componentes cliente → quitar el cursor
propio, que es el de menor valor por kilobyte.

---

## 11. Pendiente

### Acciones del cliente

1. **Crear la cuenta de administrador.** Hoy no existe ningún usuario, así que la pantalla de
   alta está abierta: **al desplegar, quien llegue primero a `/admin` se queda con la cuenta.**
   Hay que crearla en el momento del despliegue.
2. **Elegir las cinco fotos** en *Portadas de la página de inicio*: Catering, Tortas, Eventos,
   el retrato de Herminia y Oscar, y el paisaje de fondo. Mientras tanto se usan reservas.
3. **Cargar las reseñas de Google**, literales.
4. **Describir 258 imágenes.** De las 261 migradas, sólo 2 traían texto alternativo. Las demás
   dicen `PENDIENTE DE DESCRIPCION` en el panel. **No se usó el nombre del archivo como
   descripción a propósito:** `CATERING-17` leído por un lector de pantalla es peor que admitir
   que falta el dato. Es trabajo humano.
5. **Cargar platos y tortas** con sus nombres reales.

### Fase 3 — rutas internas (sin planificar)

`/catering` · `/tortas-y-postres` · `/eventos` · `/nosotros` · `/contacto`, más las fichas
`/catering/[slug]` y `/tortas-y-postres/[slug]`.

Incluye lo que se difirió a propósito:
- **Galería con scroll horizontal y contador de índice** — sólo en escritorio; en móvil, grilla
  vertical. El scroll horizontal compite con el gesto natural y es hostil para lectores de
  pantalla.
- **Filtros por cocina animados con `Flip`** — viven en `/catering`, no en la Home.
- **Transiciones entre páginas** — con overlay propio en `template.tsx`. **Barba.js no sirve:**
  asume que controla el DOM y choca con React.
- **Entrada con el trazo del lazo**, una vez por sesión, menos de 800 ms.

### Fase 4 — cierre y despliegue

- Despliegue en Vercel **primero en un subdominio de pruebas**, y recién después apuntar
  `fusionconsazon.uy`. El WordPress sigue intacto hasta entonces.
- **Conservar las URLs existentes** (`/nosotros/`, `/catering/`, `/tortas-y-postres/`,
  `/eventos/`) para no perder posicionamiento.
- Quedan **5 vulnerabilidades moderadas** en `esbuild → @esbuild-kit → drizzle-kit →
  @payloadcms/db-postgres`. Son herramientas de compilación, no llegan al runtime, y no se
  resuelven hasta que Payload actualice `drizzle-kit`. Hay un override de `undici` en
  `package.json` con nota para revisarlo.

### Fuera de alcance

E-commerce · formularios · 3D/WebGL · multi-idioma · blog · los 20 videos MP4 del WordPress.

---

## 12. Documentos

| Archivo | Qué es |
|---|---|
| `docs/superpowers/specs/2026-08-03-fusion-con-sazon-design.md` | Spec de diseño. **Leer primero.** |
| `docs/superpowers/plans/2026-08-03-fusion-con-sazon-fases-0-1.md` | Plan de fases 0 y 1, ejecutado |
| `docs/superpowers/plans/2026-08-04-fusion-con-sazon-fase-2-home.md` | Plan de fase 2, ejecutado |

El apartado **7 bis** del spec tiene los nueve recursos de composición detectados en la
referencia, con la traducción de cada uno.

---

## 13. Cómo seguir

1. Leer el spec, sobre todo §7 bis y §8.
2. Leer el §8 de este documento antes de depurar cualquier cosa.
3. Para la fase 3: usar la skill `superpowers:writing-plans` con el spec como entrada, igual que
   se hizo con las fases anteriores.
4. Rama nueva por fase (`fase-3-rutas`), commit por tarea, merge a `main` al cerrar.
5. Cada tarea: prueba que falla primero, implementación, verificación con `&&`, commit.
