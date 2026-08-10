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
| 3 — Rutas internas | ✅ completa |
| 4 — Cierre y despliegue | 🔄 **empezada** — ver §14 |

---

## 0. Dónde retomar — leer esto primero

Estado al **2026-08-06**. La fase 3 está mergeada en `main` y subida. La fase 4 arrancó por
su bloqueante principal y quedó a medias, en la rama **`fase-4-revalidacion`**.

**Lo primero que hay que hacer:** terminar de etiquetar las rutas para que el panel regenere
el sitio. El detalle exacto está en el **§14**, al final de este documento.

Ramas vivas:

| Rama | Estado |
|---|---|
| `main` | Fase 3 completa, en `0bbdc85`, subida a GitHub |
| `fase-4-revalidacion` | Un commit, `aa3daa3`. **Sin mergear.** |

**Verificado contra build de producción, en las seis rutas** (`/`, `/nosotros`, `/catering`,
`/tortas-y-postres`, `/eventos`, `/contacto`) — números actualizados el 2026-08-06 tras retirar la
galería horizontal (`GaleriaPista`), ver §10: JS total 218,4 KB de 240 en cinco rutas y 227,4 KB
en `/catering` (la única con filtros por `Flip`) · LCP entre 112 y 240 ms · **CLS 0,0000 en las
seis rutas.** El bloqueador de CLS que había en `/catering` (0,3791, por encima del límite de 0,1)
**está cerrado**: no se investigó a fondo la causa, pero desapareció al quitar la pista horizontal.
Axe sigue sin violaciones WCAG 2 A/AA en ninguna ruta.

**Suite:** 461 pruebas e2e en tres viewports (375, 768, 1440) + 45 unitarias.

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
npm run crear:admin              # crea la cuenta de administrador, una sola vez
npm run fixtures:sembrar         # crea documentos e2e- de prueba en la base real
npm run fixtures:limpiar         # los borra
```

**La suite de e2e siembra y limpia los fixtures sola** (`tests/global-setup.ts` /
`global-teardown.ts` llaman a `fixtures:sembrar` y `fixtures:limpiar`); los comandos de arriba
son para correrlos a mano si una ejecución se interrumpe y quedan documentos `e2e-` sueltos.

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
- **Un `node` viejo colgado del puerto 3000 hace que `reuseExistingServer` de Playwright se
  enganche a él en vez de levantar uno nuevo.** Las peticiones a la API entonces devuelven la
  página HTML de error en lugar de JSON, y el síntoma es un `SyntaxError: Unexpected token '<'`
  que no tiene nada que ver con el código que se está probando. Revisar
  `netstat -ano | findstr :3000` antes de sospechar de la prueba.
- **`cursor.spec.ts` en el proyecto `movil` y `smoke.spec.ts` en `desktop` fallan a veces bajo
  carga paralela** y pasan limpio en aislamiento. Si fallan, repetirlos solos antes de dar por
  real el fallo.
- **`transicion.spec.ts` mide el modo de movimiento reducido con un umbral de 400 ms**, no con
  una garantía estructural. Es la prueba más propensa a flaquear bajo carga; si falla, repetirla
  aislada.

### Extendiendo la barrera de accesibilidad a las seis rutas (fase 3)

- **`color-mix(in srgb, var(--fg) 55%, transparent)` da 3,73 de contraste sobre crema, por debajo
  del 4,5 que exige AA.** Lo usaban `.pie` (fecha en las tarjetas de carta) y `.galeria-contador`
  (el índice "3 / 12" de la galería). Axe lo marcó en `/catering`, `/tortas-y-postres` y
  `/eventos` en cuanto la barrera se extendió más allá de la Home, donde ninguna de las dos
  clases se usa. Subido a 65% (contraste 5,13) en `src/styles/tokens.css` y
  `src/styles/rutas.css`.
- **El botón de WhatsApp de `/contacto` se veía cacao sobre frambuesa (3,55 de contraste) en vez
  del blanco documentado junto a `.cta-boton` en `home.css` (4,66).** No era un problema de la
  fusión con el fondo de la sección: `.contacto-lista a { color: inherit }` en `rutas.css`
  compite por especificidad con `.cta-boton { color: #fff }` sobre el mismo `<a>` — clase+tipo
  (0,0,1,1) le gana a clase sola (0,0,1,0) — y `.cta-boton` sólo se usa dentro de esa lista en
  `/contacto`, así que nunca se disparaba en la Home. Arreglado acotando el selector genérico a
  `.contacto-lista a:not(.cta-boton)`.
- **`prefers-reduced-motion` NO evita que se descarguen GSAP, Lenis y SplitText.** Verificado con
  traza de red: bajan igual, en la Home y en las rutas internas, aunque la preferencia esté
  activa. La causa: `useReducedMotion()` devuelve `false` en el primer render — es un hook de
  React, no puede conocer `matchMedia` antes de montar — y recién su propio efecto lo corrige
  después. Para entonces el `import()` dinámico dentro de `SmoothScroll.tsx` y equivalentes ya
  salió; cancelarlo en el cleanup no recupera el byte que ya viajó. El comentario de
  `src/lib/lenis/SmoothScroll.tsx` ("Bajo prefers-reduced-motion no se descargan nunca") es
  **falso** y este documento lo repetía; ambos quedan corregidos acá, pero el código no se toca
  en esta fase — ver §11, fase 4.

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

Medido con `PROD=1 npx playwright test tests/e2e/presupuesto.spec.ts --project=desktop`, que
desde la fase 3 recorre las seis rutas (antes sólo medía `/`).

**Corrección post-fase-3 (revisión final antes del merge a `main`):** la primera medición de la
tarea 13 (225,1 KB idéntico en las seis, CLS 0,0000 en todas) se hizo con `/catering`,
`/tortas-y-postres` y `/eventos` **vacías**. Playwright arranca `webServer.command` antes de
`globalSetup`, y en `PROD` ese comando era `next build && next start`: el build prerenderizaba
esas tres rutas contra las colecciones reales de `platos`/`tortas`/`eventos`, que están vacías
hasta que el cliente cargue contenido — antes de que `globalSetup` sembrara los fixtures de
prueba. Verificado contra los artefactos del build: `.next-prod/server/app/{catering,
tortas-y-postres, eventos}.html` no tenían ni una sola `<img>`, ni `[data-item]`, sólo el bloque
de `SinContenido`. Por eso el JS salía igual en las seis rutas (`CartaFiltrable` y `GaleriaPista`
nunca se montaban, caen en la rama `items.length === 0` de cada página) y el CLS salía en 0,0000
en rutas que en producción real sí van a tener imágenes. Corregido sembrando los fixtures dentro
del propio `webServer.command` de `PROD`, antes de `next build`, en `playwright.config.ts`.

Con esa corrección, la siguiente medición (contenido real en las seis rutas) encontró que
`/catering` no pasaba el presupuesto de CLS: 0,3791 sobre un límite de 0,1. El cliente rechazó la
galería horizontal por otro motivo — un mouse común no la podía recorrer, ver §7 bis del spec de
diseño — y al retirarla (`GaleriaPista` eliminado, la carta vuelve a ser grilla vertical siempre,
2026-08-06) el CLS de `/catering` bajó a 0,0000. **El bloqueador de CLS queda cerrado como efecto
colateral de esa decisión, no de una investigación de causa raíz.** La hipótesis que se había
registrado aquí (que `CartaFiltrable` dispara `Flip.from({ absolute: true })` también en el
montaje inicial, y que ese `position: absolute` temporal cuenta como layout shift real) no se
descartó ni se confirmó: sigue corriendo ese mismo efecto en el primer render y el CLS de
`/catering` de todos modos sale en 0. Lo más probable es que el shift medido dependiera de la
pista en `flex` con `overflow-x`, no del `Flip` en sí — pero eso no se verificó, y no hace falta
verificarlo ahora que el número pasa.

| Ruta | JS total (límite 240 KB) | LCP (límite 2500 ms) | CLS (límite 0,1) |
|---|---|---|---|
| `/` | 218,4 KB | 240 ms | 0,0000 |
| `/nosotros` | 218,4 KB | 112 ms | 0,0000 |
| `/catering` | 227,4 KB | 120 ms | 0,0000 |
| `/tortas-y-postres` | 218,4 KB | 116 ms | 0,0000 |
| `/eventos` | 218,4 KB | 156 ms | 0,0000 |
| `/contacto` | 218,4 KB | 112 ms | 0,0000 |

**Todas las rutas pasan las tres métricas.** Retirar `GaleriaPista` bajó el JS **6,7 KB en las
seis rutas por igual** (225,1 → 218,4 KB en cinco; 234,1 → 227,4 KB en `/catering`) — no sólo en
`/catering` y `/tortas-y-postres`, que eran las únicas que la montaban. El componente debía estar
cayendo en un chunk compartido entre rutas (el bundler de Next agrupa código cliente usado en más
de una ruta), así que su peso se pagaba en todas aunque sólo dos lo usaran. No se investigó cuál
chunk exactamente. Queda **~13 KB de margen** sobre el límite de 240 en `/catering`, la ruta más
pesada, y ~22 KB en el resto. `Flip` en sí sigue sin entrar en esta medición porque
`cargarFlip()` se dispara al interactuar, no al cargar. **Revisar antes de sumar peso a
`/catering`.**

**Los límites se movieron dos veces, con motivo:**

- Bloqueante 140 → 160 KB (fase 2): React 19 + Next 16 ocupan **111 KB de piso** que no se
  recorta sin cambiar de framework. Esta métrica se **descartó el 2026-08-04**, antes de la fase
  3: clasificaba archivos según cayeran antes o después del evento `load`, y eso resultó ser un
  accidente de temporización, no una medida real de lo que bloquea. La reemplazó el LCP.
- Total 200 → 240 KB: lo que percibe quien busca catering desde el celular es **cuándo puede
  leer y tocar**, y eso lo gobierna el LCP, no el total. Los 43 KB de GSAP y Lenis llegan después
  de que la página ya es usable. La alternativa era rehacer la arquitectura de movimiento entera
  para defender un número redondo elegido a ojo.

**El límite que protege la experiencia real es el LCP.**

Si el JS total aprieta, recortar en este orden: verificar que SplitText y Flip sigan bajo demanda
→ que GSAP y Lenis sigan importándose dentro de efectos → reducir componentes cliente → quitar el
cursor propio, que es el de menor valor por kilobyte. No hizo falta recortar nada en la fase 3.

---

## 11. Pendiente

### Acciones del cliente

1. ~~**Crear la cuenta de administrador.**~~ ✅ **Hecha el 2026-08-06.** El cliente la creó
   desde `/admin`; se verificó que la pantalla de alta se cerró y que el panel pide login.
   El riesgo de que un tercero se quedara con la cuenta al desplegar está cerrado.

   **No hay recuperación por correo configurada.** Si se pierde el acceso hay que borrar el
   usuario en la base a mano. Para crear cuentas adicionales, se hace desde el panel, en
   *Administradores*.

   Hay un script para no depender de ganar esa carrera a mano. Se agregan dos variables a
   `.env` — que está en `.gitignore`, así que **nunca suben al repositorio** — y se corre una
   vez:

   ```
   ADMIN_EMAIL=alguien@ejemplo.com
   ADMIN_PASSWORD=una-contrasena-larga-y-propia
   ADMIN_NOMBRE=Herminia            # opcional
   ```

   ```bash
   npm run crear:admin
   ```

   En cuanto existe ese usuario, `/admin` deja de mostrar la pantalla de alta y pasa a pedir
   login. En Vercel las mismas variables van en el panel de entorno del proyecto.

   El script se niega a correr si falta alguna variable, si el correo no lo parece, si la
   contraseña tiene menos de 12 caracteres, o **si ya existe un administrador** — en ese caso
   no crea un segundo ni pisa el que hay: las dos cosas se resuelven desde el panel.

   **Las credenciales no van en el código.** El repositorio está en GitHub y una contraseña
   escrita en un archivo versionado queda en el historial para siempre, aunque después se
   borre del archivo. No hay recuperación por correo configurada: si se pierde el acceso, hay
   que borrar el usuario en la base a mano.
2. **Elegir las cinco fotos** en *Portadas de la página de inicio*: Catering, Tortas, Eventos,
   el retrato de Herminia y Oscar, y el paisaje de fondo. Mientras tanto se usan reservas.
3. **Cargar las reseñas de Google**, literales.
4. **Describir 258 imágenes.** De las 261 migradas, sólo 2 traían texto alternativo. Las demás
   dicen `PENDIENTE DE DESCRIPCION` en el panel. **No se usó el nombre del archivo como
   descripción a propósito:** `CATERING-17` leído por un lector de pantalla es peor que admitir
   que falta el dato. Es trabajo humano.
5. **Cargar platos y tortas** con sus nombres reales.

### Fase 4 — cierre y despliegue

- **El punto más consecuente de esta lista: cuando el cliente publique su primer plato, el
  sitio en vivo NO va a cambiar.** Las seis rutas públicas se generan estáticas en el build y
  no leen con `next: { tags: [...] } }`, así que `revalidarColeccion`/`revalidarGlobal`
  (`src/lib/revalidate.ts`) invalidan una etiqueta que ningún `fetch` está escuchando todavía.
  Las rutas `[slug]` de `/catering` y `/tortas-y-postres` quedan cacheadas indefinidamente una
  vez generadas. Esto no es un defecto de esta rama — el plan de fase 3 dejó el ajuste de ISR
  fuera de alcance a propósito — pero **Herminia y Oscar van a cargar contenido desde el panel
  esperando verlo publicado, y no va a pasar nada visible hasta el próximo `next build`**. Hay
  que conectar la revalidación (tags en los `fetch` de las rutas, o pasar esas rutas a
  `dynamic`/ISR con un intervalo) antes de entregar el sitio, o al menos avisarles del hueco.
- Despliegue en Vercel **primero en un subdominio de pruebas**, y recién después apuntar
  `fusionconsazon.uy`. El WordPress sigue intacto hasta entonces.
- **Conservar las URLs existentes** (`/nosotros/`, `/catering/`, `/tortas-y-postres/`,
  `/eventos/`) para no perder posicionamiento.
- Quedan **5 vulnerabilidades moderadas** en `esbuild → @esbuild-kit → drizzle-kit →
  @payloadcms/db-postgres`. Son herramientas de compilación, no llegan al runtime, y no se
  resuelven hasta que Payload actualice `drizzle-kit`. Hay un override de `undici` en
  `package.json` con nota para revisarlo.
- **Arreglar que `prefers-reduced-motion` no evite la descarga de GSAP, Lenis y SplitText.**
  El mecanismo está en el §8. Son unos 48 KB que bajan a alguien que pidió explícitamente
  menos movimiento; no rompe nada visible, pero incumple una promesa escrita. El arreglo va en
  `src/lib/motion/useReducedMotion.ts`, que **comparten siete componentes de movimiento**, así
  que quiere su propio ciclo de prueba sobre todos ellos. Diferido acá por decisión explícita
  del cliente el 2026-08-06, con la fase 3 a mitad de camino.
- **No hay navegación en móvil.** Por debajo de 1100 px el `nav` del header está en
  `display: none` y **no existe ningún menú alternativo**: ni hamburguesa, ni desplegable, ni
  enlaces en el pie. Desde un celular sólo se llega a las otras rutas por los enlaces que
  aparecen dentro del contenido. No lo introdujo la fase 3 —viene del header de la fase 2— pero
  la barrera de esta fase lo dejó a la vista, porque la prueba que recorre los cinco destinos
  falla en móvil y en tablet. Es la carencia más seria que queda abierta: el negocio se consulta
  desde el teléfono.
- **Revisar el presupuesto antes de sumar nada.** Tras retirar la galería horizontal (2026-08-06)
  la fase 3 cierra en 218,4 KB de 240 en cinco rutas y 227,4 KB en `/catering`: quedan ~13 KB de
  margen en la ruta más pesada. El orden de recorte, si aprieta, está en el §10.
- **Decidir qué hacer con el `iframe` del mapa de `/contacto`.** Es el único elemento de
  terceros del sitio. Hoy va con `loading="lazy"`, `title` y un enlace de texto debajo por si
  está bloqueado, pero sigue siendo una petición a Google en una página que por lo demás no
  hace ninguna.

### Fuera de alcance

E-commerce · formularios · 3D/WebGL · multi-idioma · blog · los 20 videos MP4 del WordPress.

---

## 12. Documentos

| Archivo | Qué es |
|---|---|
| `docs/superpowers/specs/2026-08-03-fusion-con-sazon-design.md` | Spec de diseño. **Leer primero.** |
| `docs/superpowers/plans/2026-08-03-fusion-con-sazon-fases-0-1.md` | Plan de fases 0 y 1, ejecutado |
| `docs/superpowers/plans/2026-08-04-fusion-con-sazon-fase-2-home.md` | Plan de fase 2, ejecutado |
| `docs/superpowers/plans/2026-08-05-fusion-con-sazon-fase-3-rutas.md` | Plan de fase 3, ejecutado. Su tarea 12 es el registro de la entrada del lazo cancelada, con el diseño recuperable del historial |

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

---

## 14. Fase 4 — dónde quedó, y qué sigue

Empezada el 2026-08-06. Rama **`fase-4-revalidacion`**, un commit `aa3daa3`, sin mergear.

### Lo que ya está hecho

**El bloqueante principal, resuelto en una ruta y probado.**

Las rutas públicas consultan Payload por su **API local** (`payload.find()`), no por `fetch`.
Next cachea `fetch` y sabe etiquetarlo; una llamada a la API local le es invisible. Resultado:
las seis rutas se construían estáticas **sin ninguna etiqueta**, y los `revalidateTag(slug, 'max')`
que los hooks de las colecciones disparan al guardar no encontraban nada que invalidar.
Herminia y Oscar podían cargar un plato, guardar, recargar el sitio y no ver el cambio **nunca**.

El puente es `src/lib/cache.ts`, que envuelve la consulta en `unstable_cache` con la etiqueta
de la colección. Aplicado a `/catering` y verificado en los artefactos del build:

```
.next-prod/server/app/catering.meta
  x-next-cache-tags: ..., _N_T_/catering, platos
```

**No se usa `cacheTag`**, el reemplazo moderno, porque exige la directiva `use cache` y con ella
el flag experimental `cacheComponents`, que cambia el modelo de renderizado de la aplicación
entera. El proyecto está por desplegarse para un cliente real. La migración, el día que
convenga, queda acotada a `src/lib/cache.ts`.

### Lo que falta — en orden

**1. Terminar de etiquetar las rutas.** Es lo primero, y es mecánico salvo los dos últimos casos.

| Ruta | Etiqueta | Nota |
|---|---|---|
| `/tortas-y-postres` | `tortas` | Copiar lo de `/catering` |
| `/eventos` | `eventos` | Copiar lo de `/catering` |
| `/nosotros` | `paginas` | Ya usa `cache()` de React; hay que **combinar** ambos |
| `/contacto` | `paginas` | Igual que `/nosotros` |
| `/` | `portadas`, `resenas` | Varias consultas, una etiqueta por cada una |
| `/catering/[slug]` | `platos` | Ya usa `cache()`; combinar |
| `/tortas-y-postres/[slug]` | `tortas` | Ya usa `cache()`; combinar |

`cache()` de React memoiza **por petición**; `unstable_cache` cachea **entre** peticiones. Son
capas distintas y se complementan: la primera evita consultar dos veces en un mismo render, la
segunda evita reconstruir la página hasta que alguien edite.

**Verificación de cada ruta**, y no hay atajo:

```bash
PROD=1 npm run build
```

y confirmar que su `.meta` en `.next-prod/server/app/` lista la etiqueta. Una ruta sin
etiqueta se ve exactamente igual que una con ella hasta que el cliente guarda algo y no pasa
nada — el síntoma es silencioso, por eso se verifica en el artefacto y no a ojo.

**2. Navegación en móvil.** Por debajo de 1100 px el `nav` del header está en `display: none`
y **no hay reemplazo**. Desde un teléfono no se llega a ninguna ruta desde el header. Ya se
quitó el botón de tres puntos, que prometía un menú y era un enlace a WhatsApp. Hay que decidir
qué va: desplegable, hamburguesa, o enlaces en el pie. Cambia el header de la fase 2 y el
presupuesto, que está en 227,4 KB de 240.

**3. Despliegue en un subdominio de pruebas de Vercel**, conservando las URLs del WordPress
(`/nosotros/`, `/catering/`, `/tortas-y-postres/`, `/eventos/`) para no perder posicionamiento.
El WordPress sigue intacto hasta que se valide.

**4. Deuda técnica**, toda documentada en el §8 y en el §11:

- `prefers-reduced-motion` no evita que bajen GSAP, Lenis y SplitText (~48 KB).
- La causa del CLS de 0,3791 que había en `/catering` **nunca se identificó**. Desapareció al
  quitar la galería horizontal, pero hubo tres atribuciones distintas en el camino. Si vuelve
  una pista horizontal, puede volver el problema.
- Cinco vulnerabilidades moderadas en herramientas de compilación.
- Tres pruebas que fallan sólo bajo carga y pasan aisladas.

### Cómo trabajar esta fase

Igual que las anteriores, y por los mismos motivos:

1. Leer el spec, sobre todo §7 bis y §8, y el §8 de este documento antes de depurar nada.
2. Usar `superpowers:writing-plans` con el spec como entrada.
3. Rama nueva, commit por tarea, merge a `main` al cerrar.
4. Cada tarea: prueba que falla primero, implementación, verificación con `&&`, commit.

### Lo que esta fase enseñó sobre verificar

Tres veces en la fase 3 un verde resultó ser una medición sobre nada: un tercio de la suite
llamado "suite completa", tres pruebas de la cortina que nunca vieron una cortina, y el
presupuesto entero medido contra páginas prerenderizadas **vacías**, porque Playwright
construía antes de sembrar los fixtures.

Las dos únicas defensas que funcionaron:

- **Romper el código a propósito** y confirmar que la prueba falla. Es la única evidencia real
  de que una prueba no es vacua.
- **Mirar la salida, no el código de retorno.** Verificar con `&&`, nunca con `;`.

Y un corolario: cuando un número salga sospechosamente bien, **mirar qué había en la página**.
Un CLS de 0,0000 con cero tarjetas renderizadas no dice nada.
