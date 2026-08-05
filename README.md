# Fusión con Sazón

Sitio de **Fusión con Sazón** — catering, tortas y postres, y eventos en Montevideo (La Unión),
Uruguay. Lo llevan Herminia y Oscar.

Reemplaza al sitio actual en WordPress: https://fusionconsazon.uy

## Arrancar

```bash
npm install
npm run dev
```

Sitio en http://localhost:3000 · panel en http://localhost:3000/admin

Requiere un `.env` con `DATABASE_URI`, `PAYLOAD_SECRET` y `UPLOADTHING_TOKEN`. Ver
`.env.example`.

## Estado

Fases 0, 1 y 2 completas: fundaciones, contenido con panel de administración, y la Home.
Faltan las rutas internas (fase 3) y el despliegue (fase 4).

LCP 216 ms · CLS 0,0000 · 315 pruebas e2e + 32 unitarias.

## Documentación

**Si vas a trabajar en esto, empezá por [docs/TRASPASO.md](docs/TRASPASO.md).** Tiene el estado
completo, las decisiones tomadas con su motivo, y una lista de cosas que cuestan encontrar
—reiniciar Payload al agregar colecciones, `revalidateTag` con dos argumentos en Next 16,
Playwright ignorando `test.use({ reducedMotion })`— que ahorran horas de depuración.

| Documento | Qué es |
|---|---|
| [docs/TRASPASO.md](docs/TRASPASO.md) | Estado, decisiones, trampas conocidas, pendientes |
| [Spec de diseño](docs/superpowers/specs/2026-08-03-fusion-con-sazon-design.md) | Identidad, arquitectura, presupuestos |
| [Plan fases 0-1](docs/superpowers/plans/2026-08-03-fusion-con-sazon-fases-0-1.md) | Ejecutado |
| [Plan fase 2](docs/superpowers/plans/2026-08-04-fusion-con-sazon-fase-2-home.md) | Ejecutado |

## Stack

Next.js 16 · React 19 · TypeScript · Payload 3 · Postgres (Neon) · UploadThing · Tailwind 4 ·
GSAP · Lenis · Playwright · Vitest

## Comandos

```bash
npm run dev                      # desarrollo
npm run build                    # build de produccion
npm run test:unit                # vitest
npm run test:e2e                 # playwright
npx tsc --noEmit                 # tipos
npm run generate:importmap       # tras agregar plugins de Payload
npm run verificar:almacenamiento # prueba real de subida a UploadThing
```

Para medir rendimiento y presupuesto hace falta `PROD=1`, que construye en `.next-prod` para no
chocar con el servidor de desarrollo:

```bash
PROD=1 npx playwright test tests/e2e/presupuesto.spec.ts --project=desktop
```
