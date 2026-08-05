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
