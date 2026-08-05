import { describe, it, expect, vi } from 'vitest'

vi.mock('next/cache', () => ({ revalidateTag: vi.fn() }))

const { Portadas } = await import('@/globals/Portadas')

const nombres = Portadas.fields
  .map((f) => ('name' in f ? f.name : undefined))
  .filter((n): n is string => Boolean(n))

describe('global de portadas', () => {
  it('declara las cinco fotos que consume la Home', () => {
    expect(nombres.sort()).toEqual(
      ['catering', 'eventos', 'nosotrosFondo', 'nosotrosRetrato', 'tortas'].sort(),
    )
  })

  it('todos los campos apuntan a la coleccion media', () => {
    for (const f of Portadas.fields) {
      expect(f.type, JSON.stringify(f)).toBe('upload')
      expect('relationTo' in f ? f.relationTo : undefined).toBe('media')
    }
  })

  it('la lectura es publica y la escritura exige sesion', () => {
    expect(Portadas.access?.read?.({} as never)).toBe(true)
    expect(Portadas.access?.update?.({ req: {} } as never)).toBe(false)
    expect(Portadas.access?.update?.({ req: { user: { id: 1 } } } as never)).toBe(true)
  })

  it('revalida al guardar', () => {
    expect(Portadas.hooks?.afterChange?.length).toBeGreaterThan(0)
  })
})
