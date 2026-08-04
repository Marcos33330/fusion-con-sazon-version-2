import { describe, it, expect, vi, beforeEach } from 'vitest'

const revalidateTag = vi.fn()
vi.mock('next/cache', () => ({ revalidateTag }))

const { revalidarColeccion } = await import('@/lib/revalidate')

describe('revalidarColeccion', () => {
  beforeEach(() => revalidateTag.mockClear())

  it('invalida la etiqueta de la coleccion al guardar', async () => {
    const hook = revalidarColeccion('platos')
    await hook({ doc: { id: 1 } } as never)
    expect(revalidateTag).toHaveBeenCalledWith('platos', 'max')
  })

  it('devuelve el documento sin modificarlo', async () => {
    const hook = revalidarColeccion('tortas')
    const doc = { id: 7, nombre: 'Tres leches' }
    const salida = await hook({ doc } as never)
    expect(salida).toBe(doc)
  })

  it('cada coleccion invalida solo su propia etiqueta', async () => {
    await revalidarColeccion('resenas')({ doc: {} } as never)
    expect(revalidateTag).toHaveBeenCalledTimes(1)
    expect(revalidateTag).toHaveBeenCalledWith('resenas', 'max')
  })

  it('un fallo al revalidar no rompe el guardado', async () => {
    // Si revalidar explota, el editor no debe perder su cambio: la cache
    // desactualizada es un problema menor que un guardado fallido.
    revalidateTag.mockImplementationOnce(() => {
      throw new Error('cache no disponible')
    })
    const doc = { id: 3 }
    expect(revalidarColeccion('eventos')({ doc } as never)).toBe(doc)
  })
})
