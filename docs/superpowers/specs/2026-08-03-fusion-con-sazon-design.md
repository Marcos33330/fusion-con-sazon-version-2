# Fusión con Sazón — Diseño del nuevo sitio

**Fecha:** 2026-08-03
**Estado:** aprobado en brainstorming, pendiente de plan de implementación

---

## 1. Contexto

Fusión con Sazón es un negocio de catering, tortas y postres, y eventos, con base en
Montevideo (La Unión), Uruguay. Lo llevan dos personas con veinte años de oficio, que
combinan cocina venezolana, uruguaya e internacional. El sitio actual corre sobre WordPress
6.7.1 y usa un widget de Joinchat para derivar consultas a WhatsApp.

El objetivo es reconstruirlo con el nivel de acabado de https://estrela.studio/, tomada como
referencia técnica y de movimiento, sin copiar su contenido ni sus assets.

**Objetivo de negocio:** que el sitio comunique el oficio y derive consultas a WhatsApp.
No vende en línea.

---

## 2. Qué tomamos de la referencia y qué no

La referencia se inspeccionó en vivo el 2026-08-03. Sus decisiones reales:

| Aspecto | Estrela | Nosotros |
|---|---|---|
| Framework | Astro 5.13.5 estático | **Next.js 15 App Router** |
| Animación | GSAP 3.13 + ScrollTrigger + SplitText + CustomEase + Observer + Flip | **igual** |
| Smooth scroll | Lenis | **igual** |
| Easing | `cubic-bezier(.16, 1, .3, 1)`, único en todo el sitio | **igual** |
| Tema por sección | `data-theme` en cada `<section>`, el header invierte su color | **igual** |
| Transiciones de página | Barba.js | **overlay propio con GSAP** (Barba no es compatible con React) |
| 3D / WebGL | ninguno | **ninguno** |
| Preloader | contador 0→99 | ~~trazo del lazo del logo, una vez por sesión~~ **cancelado, 2026-08-06** — sin preloader, sin animación de llegada en la primera visita |
| Estilos | CSS propio | **Tailwind v4 con los tokens en `@theme`** |
| Tamaño de raíz | `font-size` en `vw` puro | **`clamp()` con suelo en `rem`** (ver §8) |
| Bundle JS | 990 KB sin comprimir (≈250 KB comprimido) | **objetivo < 200 KB comprimido** (ver §8) |

Dos decisiones de la referencia se descartan deliberadamente:

1. **`html { font-size: 0.6944vw }`** escala todo con el viewport pero ignora el tamaño de
   letra que el usuario configuró en su navegador. Es un incumplimiento de WCAG 1.4.4. Se
   consigue el mismo escalado fluido con `clamp()` y un suelo en `rem`.
2. **Su bundle único de 990 KB** mete GSAP completo, Lottie, Plyr y Barba en un solo archivo.
   Nosotros cargamos sólo los plugins en uso.

---

## 3. Stack

- **Next.js 15**, App Router, TypeScript
- **Payload CMS 3**, montado dentro de la misma app en `/admin`
- **Postgres** (Neon) como base de datos
- **UploadThing** para imágenes (`@payloadcms/storage-uploadthing`)

  Se evaluaron antes dos alternativas y se descartaron por motivos concretos, que conviene
  dejar escritos para no repetir el análisis:

  - **Vercel Blob:** la opción no aparece disponible en el panel de la cuenta.
  - **Cloudflare R2:** exige habilitar R2 en el panel aceptando términos y cargando un
    método de pago, incluso para el plan gratuito de 10 GB. Además, su adaptador nativo
    `@payloadcms/storage-r2` requiere un *binding* del entorno de Cloudflare Workers y no
    funciona desplegado en Vercel; habría que consumirlo por su API compatible con S3.

  UploadThing tiene plan gratuito sin tarjeta y adaptador oficial de Payload.

  **El proveedor de almacenamiento es intercambiable.** Es un plugin en `payload.config.ts`
  y un par de variables de entorno; el resto del sistema —colección Media, tamaños
  derivados, migración— no depende de cuál sea. Si más adelante el volumen de fotografía
  justifica mover a R2 o S3, el cambio es local y de bajo riesgo.
- **Tailwind CSS v4**, tokens de marca declarados en `@theme`
- **GSAP 3.13** — ScrollTrigger, SplitText, CustomEase, Observer, Flip
- **Lenis** para smooth scroll
- **Playwright** para pruebas de navegador
- Despliegue en **Vercel**

---

## 4. Identidad visual

### Color

Extraído por muestreo directo del logotipo, no aproximado. Los dos primeros ya figuran en el
CSS del WordPress actual, lo que confirma que son los oficiales.

```css
--cacao:     #33180A;  /* "Fusión", contorno del lazo infinito */
--frambuesa: #E80541;  /* "con sazón", lóbulo dulce (batidor) */
--ambar:     #F8A010;  /* lóbulo salado (gorro de chef) */
--crema:     #FDF8F2;  /* base cálida de fondo */
```

Más una escala neutra de siete pasos derivada del cacao, para bordes, textos secundarios y
fondos intermedios.

**Regla de uso:** el sitio respira en crema y cacao. Frambuesa y ámbar son acento y nunca
ocupan fondo de sección; aparecen donde hay que mirar o actuar.

### Tipografía

- **Display: Fraunces.** Serif variable con ejes de suavidad y carácter; cálida y editorial
  en lugar de rígida, que es el registro correcto para comida.
- **Cuerpo: Nunito Sans.** Hace eco de las terminaciones redondeadas del logotipo sin
  competir con él.
- Ambas gratuitas. Se sirven en `.woff2` subsetteado a latín con `font-display: swap`.
- El Nunito actual del sitio queda únicamente en el logotipo.

### Movimiento

El logotipo es un **lazo infinito** que une un lóbulo salado y uno dulce: la fusión de platos
y postres, y de las dos cocinas. Ese lazo es el lenguaje de movimiento del sitio, no un
adorno suelto. Aparece como transición entre secciones, como trayectoria de los reveals y
como recorrido del cursor sobre la carta.

- Un solo easing en todo el sitio: `cubic-bezier(.16, 1, .3, 1)`.
- **Entrada: cancelada** (2026-08-06, decisión explícita del cliente). Se había planeado que en
  la primera visita de la sesión el lazo se dibujara una vez como trazo SVG en menos de 800 ms.
  No va a implementarse. La primera carga de una sesión queda **sin animación de llegada**: la
  cortina de la transición de página tampoco corre ahí a propósito, porque taparía el hero justo
  cuando se mide el LCP.
- **Transiciones de página:** overlay dirigido por GSAP desde `template.tsx`.
- **Reveals:** `SplitText` por línea en títulos, desplazamiento y opacidad en bloques.
- **Tema por sección:** un único `IntersectionObserver` escribe custom properties; no se
  recalcula layout en cada scroll.

---

## 5. Arquitectura

```
/src
  /app
    /(site)           → rutas públicas; layout con Lenis y capa de movimiento
    /(payload)/admin  → panel de edición
  /components
    /ui               → botón, nav, acordeón, filtros, cursor, botón flotante de WhatsApp
    /sections         → Hero, Reel, Carta, Nosotros, Servicios, Resenas, Cta
    /motion           → SplitReveal, Parallax, Marquee, PageTransition, LoopDraw
  /lib
    /gsap             → registro de plugins, CustomEase, timelines reutilizables
    /lenis            → smooth scroll y puente con ScrollTrigger
    /theme            → observer de data-theme por sección
  /collections        → definiciones de Payload
  /styles             → tokens.css
/public/fonts         → .woff2 subsetteados
/docs/superpowers/specs
```

**Principio de aislamiento:** los componentes de `/sections` no saben animar; reciben
comportamiento envolviéndose en los de `/motion`. Los de `/motion` no saben de contenido.
Eso permite apagar el movimiento entero (ver §8) sin tocar una sola sección.

---

## 6. Modelo de contenido

Colecciones en Payload, todas editables desde `/admin`:

| Colección | Campos |
|---|---|
| **Platos** | nombre, slug, foto, galería, categoría (venezolana · uruguaya · internacional), descripción, destacado |
| **Tortas** | nombre, slug, foto, galería, descripción, destacado |
| **Eventos** | título, slug, foto de portada, galería, descripción, fecha |
| **Reseñas** | texto, autor, fecha, estrellas, fuente, destacada, orden |
| **Páginas** | título, slug, bloques de contenido, SEO |
| **Media** | archivo, texto alternativo, tamaños derivados |

**Acceso:** un solo rol de administrador, autenticación por correo y contraseña con la
implementación propia de Payload. Sin registro público.

**Revalidación:** al guardar cualquier documento, Payload dispara revalidación por etiqueta
de las rutas afectadas. El sitio público permanece estático entre ediciones.

---

## 7. Rutas y secciones

### Rutas

| Ruta | Contenido |
|---|---|
| `/` | Home |
| `/nosotros` | La historia de la pareja, los veinte años de oficio |
| `/catering` | Carta de platos con filtros por cocina |
| `/catering/[slug]` | Ficha de plato |
| `/tortas-y-postres` | Carta de tortas y postres |
| `/tortas-y-postres/[slug]` | Ficha de torta |
| `/eventos` | Eventos realizados |
| `/contacto` | Teléfono, zona de cobertura, redes, mapa |

Son seis destinos de navegación, los mismos que el sitio actual ya tiene funcionando.

### Secciones de la Home

`hero` → `reel` → `carta destacada` → `nosotros` → `servicios` → `reseñas` → `cta`

**Reseñas** reemplaza al acordeón de preguntas frecuentes de la referencia. Para un catering
la prueba social pesa mucho más que un FAQ: se contrata por confianza.

El negocio tiene **5,0 en Google** y la ficha está marcada como *"Se identifica como mujer
empresaria"*, un sello que hoy no aparece en ninguna parte del sitio y que conviene mostrar.

Las reseñas se cargan **curadas desde el panel**, no por la API de Google Places. La API exige
facturación habilitada con tarjeta, devuelve como máximo cinco reseñas elegidas por Google sin
posibilidad de escoger, y sus términos prohíben cachearlas más de 30 días, lo que obligaría a
sacar esa sección del renderizado estático. Cargarlas a mano da control editorial, cero costo y
la misma credibilidad, siempre que se acompañe del enlace a la ficha real.

**Regla de contenido, sin excepciones:** sólo texto literal de reseñas reales. No se editan,
no se resumen y no se inventan. Si en algún momento no hay suficientes para llenar la sección,
se muestran menos.

- **reel** es la sección que en la referencia ocupa el showreel en vídeo. Fusión con Sazón hoy
  no tiene vídeo propio, así que se resuelve como **mosaico fotográfico en movimiento** sobre
  el texto de presentación. Si más adelante aparece un vídeo, la sección lo acepta sin
  rediseño: mismo espacio, mismo encuadre.
**La Home es una puerta de entrada, no un muestrario.** No lleva galería de fotos: lleva
**tarjetas que conducen a las otras páginas**, igual que "Featured Work" en la referencia, que
no muestra los proyectos sino que invita a entrar. Tres tarjetas — Catering, Tortas y Postres,
Eventos — cada una con una foto de portada y su enlace. La carta completa vive en su propia
ruta, que es donde alguien la consulta buscando un plato.

- **carta destacada** en la Home son esas tres tarjetas. Los filtros por cocina
  (Todo · Venezolana · Uruguaya · Internacional, animados con `Flip`) viven en `/catering`,
  no en la Home.

**Composición exacta de esa sección**, calcada de la referencia:

- **Columna izquierda en cacao**, alrededor de un tercio del ancho: título en Fraunces grande
  y un párrafo corto de descripción. Debajo, separada por un espacio, una **segunda tarjeta**
  con el enlace de "ver todo" y un punto de acento.
- **Fila de tarjetas a la derecha**, en formato vertical. Van con **alturas distintas y
  desfasadas verticalmente entre sí**: no es una grilla pareja, y ese desfase es justamente lo
  que da el aire editorial.
- Fondo de la sección en crema. Las tarjetas no muestran etiqueta hasta el hover, momento en
  que aparecen los chips y el botón que sigue al cursor (recursos 7 del apartado anterior).
- En móvil el desfase se anula y las tarjetas se apilan: mantener alturas desiguales en una
  columna angosta se lee como un error de maquetado, no como una decisión.
- **servicios** va numerada: 01 Catering · 02 Tortas y Postres · 03 Eventos.
- Los temas alternan crema y cacao por sección; el header invierte su color al cruzarlas.

---

## 7 bis. Composición y microinteracciones (alcance de la fase 2)

Detectado por inspección visual de la referencia el 2026-08-04. Son decisiones de composición
que no se ven en el código, y son las que separan un sitio correcto de uno que se siente caro.

| # | Recurso | Adaptación |
|---|---|---|
| 1 | **Header en píldoras segmentadas**, flotante y centrado: tres bloques — logo · navegación · menú `•••` | Igual, con el logotipo en el primer bloque |
| 2 | **El header colapsa al hacer scroll**: desaparecen los enlaces y quedan logo y `•••` | Mismo comportamiento |
| 3 | **Titular del hero partido hacia los bordes**, con el objeto visual en el centro | "Fusión" ← → "con Sazón". Ver nota abajo |
| 4 | **Hero fijado que escala**: la imagen crece hasta llenar la pantalla mientras la sección siguiente entra por encima | Con la fotografía de plato principal |
| 5 | **Palabra acentuada en itálica con degradado** | Itálica de Fraunces con degradado ámbar → frambuesa |
| 6 | **Galería de carta con scroll horizontal**, tarjetas de altura desigual y desfasadas, con contador de índice | ~~La carta de platos y tortas. Ver nota abajo~~ **cancelado, 2026-08-06** — decisión del cliente al ver la pista en el navegador: *"que sí se pueda hacer scroll y no quede tan ancho la página, así es peor para el usuario"*. Motivo técnico detrás: la pista llevaba `data-lenis-prevent` para que Lenis no le robara la rueda, pero una rueda de mouse vertical no mueve un contenedor horizontal — sin trackpad o shift+rueda, no había forma de recorrerla. El contador de índice se retira con ella, porque contaba posición dentro de la pista. La carta queda como grilla vertical a cualquier ancho, igual que ya era en móvil |
| 7 | **Hover de tarjeta**: chips apilados con las etiquetas y botón que sigue al cursor | Chips de cocina + "Ver plato" |
| 8 | **Servicios como filas apiladas**, cada una con su tono de fondo, numeradas, con miniatura | 01 Catering · 02 Tortas y Postres · 03 Eventos |
| 9 | **Cursor propio con la marca** | El lazo infinito del logotipo |

Dos observaciones registradas al aprobarse la lista:

- **Galería horizontal (6).** ~~Se construye, pero sólo en escritorio. En móvil pasa a grilla
  vertical con filtros: el scroll horizontal ahí compite con el gesto natural de la página y es
  hostil para lectores de pantalla. La carta se consulta buscando un plato concreto, no
  paseando. Ambas vistas leen la misma colección.~~ **Cancelado, 2026-08-06** (ver fila 6 de la
  tabla arriba): el razonamiento sobre lectores de pantalla resultó incompleto, porque no cubría
  el mouse común. La carta es grilla vertical a cualquier ancho.
- **Titular partido (3).** "Fusión con Sazón" tiene 16 caracteres frente a los 28 de la
  referencia. Separarlo a los bordes extremos rompería la lectura como frase única, así que la
  separación se limita a lo que mantenga legible la línea, en lugar de anclarla al viewport.

**Intensidad del movimiento.** La fase 2 lleva movimiento ligado al scroll de forma
deliberada y densa, no decorativa: reveals de texto línea por línea al entrar en viewport,
parallax en las fotos de las tarjetas, el hero fijado que escala, las filas de servicios que
se apilan, y el desfase de las tarjetas acentuándose con el scroll. Todo con el mismo easing
y todo apagable con `prefers-reduced-motion`. El presupuesto de JS bloqueante de §8 sigue
mandando: si una animación no entra en él, no entra.

El **cursor propio (9)** sólo se activa en dispositivos con puntero fino (`hover: hover` y
`pointer: fine`) y se desactiva bajo `prefers-reduced-motion`. Nunca reemplaza el foco de teclado.

**El hero abre en cacao, no en crema.** En la referencia el fondo claro empieza recién en la
segunda sección.

Corrección al análisis técnico de §2: la referencia **sí muestra un objeto tridimensional** en
el hero, pero como **imagen pre-renderizada**, no como WebGL. La lectura del código era correcta
—no hay canvas ni shaders— pero incompleta. Nuestro equivalente es fotografía, que ya existe.

---

## 8. Rendimiento y accesibilidad

Presupuestos concretos, verificables:

- **JavaScript de la ruta pública:** menos de 240 KB comprimido. Se cargan sólo los plugins
  GSAP en uso; nada de Lottie ni de reproductor de vídeo de terceros.

  Empezó en 200 KB y se subió a 240 el 2026-08-04, con decisión explícita del cliente. El
  motivo: lo que percibe alguien buscando catering desde el celular es **cuándo puede leer y
  tocar** la página, y eso lo gobierna el JS bloqueante y el LCP, no el total. Los 43 KB de
  GSAP y Lenis llegan después de que la página ya es usable. La alternativa era rehacer la
  arquitectura de movimiento entera —`IntersectionObserver` y CSS en lugar de GSAP— perdiendo
  el revelado línea por línea y degradando el parallax en Firefox, todo para defender un
  número redondo elegido a ojo. **El límite que protege la experiencia real es el LCP.**

  Se adopta además una regla estructural que sostiene el presupuesto: **las secciones son
  componentes de servidor**, y sólo los envoltorios de movimiento y los componentes con estado
  propio llevan `'use client'`.
- **LCP por debajo de 2,5 s**, medido sobre build de producción.

  Esta métrica reemplazó al presupuesto de "JS bloqueante" el 2026-08-04. Aquel límite —140 KB,
  luego 160— **no medía lo que decía medir**: clasificaba los archivos según cayeran antes o
  después del evento `load`, y al agregar el hero fijado el fragmento de GSAP pasó de
  "diferido" a "bloqueante" sin que el código cambiara, sólo porque terminó de bajar unos
  milisegundos antes. Llamarlo "diferido" era además un halago: GSAP se carga en toda visita,
  no bajo demanda. El LCP mide directamente cuándo aparece el contenido, que es lo que percibe
  una persona.
- **CLS:** por debajo de 0.1. Toda imagen declara proporción.
- **Lighthouse en móvil:** 90 o más en Rendimiento y en Accesibilidad.

Reglas:

- **Escalado tipográfico** con `clamp()` y suelo en `rem`, para conservar el escalado fluido
  sin romper el zoom del navegador.
- **`prefers-reduced-motion: reduce`** desactiva Lenis, salta la entrada del lazo, colapsa
  las timelines a su estado final y elimina el parallax. La referencia sólo respeta esta
  preferencia dentro de su reproductor de vídeo; nosotros la respetamos en todo el sitio.
- **Imágenes** con `next/image` en AVIF y WebP responsivos, `loading="lazy"` nativo salvo la
  del hero.
- **Sin vídeo** en la versión inicial (ver §7). Si más adelante se incorpora uno, va con
  póster estático y descarga sólo tras interacción, nunca reproducción automática en móvil.
- **Navegación por teclado** completa, con foco visible y respetando el orden del documento.
- El contenido debe ser legible **con JavaScript desactivado**.

---

## 9. Contacto

**No hay formularios en el sitio.** Todo el contacto pasa por un **botón flotante de
WhatsApp**, presente en todas las rutas, que abre el chat con el +598 91 842 491 sin texto
precargado. Reemplaza al widget de Joinchat actual, integrado al diseño en lugar de inyectado
por un plugin.

Las fichas de plato y de torta terminan en foto, descripción y categoría, sin llamada a la
acción propia.

Esto deja fuera del proyecto: rutas de API de contacto, envío de correo, protección
antispam, validación de formularios y almacenamiento de consultas.

---

## 10. Pruebas

Con Playwright, mediante la skill `webapp-testing`:

- Viewports de 375, 768 y 1440 px.
- Una pasada completa con `prefers-reduced-motion: reduce`.
- Una pasada con JavaScript desactivado, verificando que el contenido se lee.
- Recorrido de navegación por teclado en Home y en una ficha.
- Verificación de que el panel `/admin` rechaza el acceso sin sesión.

---

## 11. Migración y despliegue

1. Las fotos y textos actuales se importan del WordPress a Payload mediante un script de
   migración de un solo uso, que lee la API REST de WordPress.
2. Las imágenes se reprocesan a AVIF y WebP en tamaños responsivos. Se documentan cuáles no
   alcanzan la calidad necesaria, para una eventual sesión fotográfica posterior.
3. El sitio se publica primero en **un subdominio de pruebas en Vercel**, para validación con
   los dueños.
4. El dominio `fusionconsazon.uy` se apunta al nuevo sitio sólo tras esa validación. El
   WordPress actual permanece intacto hasta ese momento.
5. Se conservan las URLs existentes (`/nosotros/`, `/catering/`, `/tortas-y-postres/`,
   `/eventos/`) para no perder posicionamiento.

---

## 12. Fases

| Fase | Entrega | Criterio de aceptación |
|---|---|---|
| **0 — Fundaciones** | Tokens, fuentes, layout, Lenis, setup GSAP, tema por sección | Una página de demostración alterna temas al hacer scroll y respeta `prefers-reduced-motion` |
| **1 — Contenido** | Colecciones, panel con login, migración desde WordPress | Un editor no técnico reemplaza una foto y edita un texto sin ayuda |
| **2 — Home** | Las ocho secciones con el movimiento completo | Cumple los presupuestos de §8 con contenido real |
| **3 — Rutas internas** | Nosotros, Catering, Tortas y Postres, Eventos, Contacto y fichas | Las seis rutas navegan con transición y sin salto de layout |
| **4 — Cierre** | Rendimiento, accesibilidad, Playwright, despliegue en paralelo | Toda la suite de §10 en verde y sitio publicado en subdominio |

**Orden confirmado:** 0 → 1 → 2 → 3 → 4. La Home se construye ya conectada a datos reales,
para no rehacerla al reemplazar contenido de prueba.

---

## 13. Fuera de alcance

- Comercio electrónico, carrito y pagos en línea.
- Formularios de cualquier tipo.
- 3D, WebGL y shaders.
- Multi-idioma. El sitio es sólo en español.
- Blog.
- Producción fotográfica. Se arranca con el material existente reprocesado. Se irán
  agregando más fotos con el tiempo, cargadas desde el panel: el diseño no debe depender de
  ninguna imagen concreta ni requerir cambios de código para incorporarlas.

---

## 14. Riesgos

| Riesgo | Mitigación |
|---|---|
| El movimiento fiel a la referencia infla el JS y hunde el rendimiento en móvil | Presupuesto de §8 medido al cerrar cada fase, no sólo al final |
| La calidad de las fotos actuales no sostiene un diseño de este nivel | Se irán sumando fotos nuevas con el tiempo. Cada espacio de imagen define proporción y encuadre fijos, de modo que reemplazar una foto sea sólo subirla desde el panel |
| Los dueños no adoptan el panel nuevo tras años de WordPress | El criterio de aceptación de la fase 1 es que editen sin ayuda, no que el panel exista |
| Perder posicionamiento al cambiar de plataforma | Se conservan URLs y se valida en paralelo antes de mover el dominio |
