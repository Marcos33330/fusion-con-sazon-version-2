import { describe, it, expect } from 'vitest'
import { foto } from '@/lib/media'

describe('foto', () => {
  it('devuelve undefined cuando el campo esta vacio', () => {
    expect(foto(null)).toBeUndefined()
    expect(foto(undefined)).toBeUndefined()
  })

  it('devuelve undefined cuando viene solo el id, sin poblar', () => {
    // Con depth 0 Payload entrega el id, no el documento. Si esto pasara
    // como valido, next/image recibiria un id donde espera una url.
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

  it('nunca devuelve alt indefinido', () => {
    expect(foto({ url: '/a.jpg' })?.alt).toBe('')
  })
})
