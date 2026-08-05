import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Registra los matchers de jest-dom Y aumenta los tipos de vitest de una
// sola vez. La alternativa —expect.extend con los matchers sueltos— deja a
// TypeScript sin conocerlos, y obliga a declarar un array "types" en el
// tsconfig que apaga la inclusion automatica de todos los @types del
// proyecto para arreglar una sola prueba.
import '@testing-library/jest-dom/vitest'

// Desmonta lo que haya renderizado la prueba anterior. Sin esto, dos
// pruebas que rendericen el mismo texto se pisan: la segunda encuentra dos
// coincidencias y falla por una razon que no tiene que ver con lo que mide.
afterEach(() => {
  cleanup()
})

// jsdom no implementa window.matchMedia, y ScrollTrigger lo necesita al
// registrarse. Se define un stub inerte; las pruebas que dependen del valor
// lo sustituyen por su propio mock.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}
