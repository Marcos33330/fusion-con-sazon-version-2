import { describe, it, expect } from 'vitest'
import { slugificar, textoAlternativo } from '@/scripts/wordpress-datos'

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

  it('no deja separadores al principio ni al final', () => {
    expect(slugificar('  ¡Pabellón!  ')).toBe('pabellon')
  })
})

describe('textoAlternativo', () => {
  it('usa el texto alternativo real cuando existe', () => {
    const r = textoAlternativo({ source_url: '', alt_text: 'Torta de tres leches' })
    expect(r).toEqual({ alt: 'Torta de tres leches', revisar: false })
  })

  it('usa el titulo cuando es descriptivo, pero lo marca para revisar', () => {
    const r = textoAlternativo({
      source_url: '',
      title: { rendered: 'Mesa dulce para casamiento' },
    })
    expect(r.alt).toBe('Mesa dulce para casamiento')
    expect(r.revisar).toBe(true)
  })

  it('NO usa el titulo cuando es un nombre de archivo', () => {
    // "CATERING-17" como texto alternativo es ruido para un lector de
    // pantalla: es peor que admitir que falta la descripcion.
    for (const basura of ['CATERING-17', 'IMG_2043', 'DSC00123', 'foto_12']) {
      const r = textoAlternativo({ source_url: '', title: { rendered: basura } })
      expect(r.alt, basura).toBe('PENDIENTE DE DESCRIPCION')
      expect(r.revisar, basura).toBe(true)
    }
  })

  it('limpia el HTML del titulo', () => {
    const r = textoAlternativo({
      source_url: '',
      title: { rendered: '<b>Torta</b> de&amp;cumpleaños' },
    })
    expect(r.alt).toBe('Torta de&cumpleaños')
  })

  it('marca para revisar todo lo que no tenga alt real', () => {
    expect(textoAlternativo({ source_url: '' }).revisar).toBe(true)
    expect(textoAlternativo({ source_url: '', alt_text: '   ' }).revisar).toBe(true)
  })
})
