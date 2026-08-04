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
