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
