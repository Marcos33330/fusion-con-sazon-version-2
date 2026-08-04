import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

describe('useReducedMotion', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('devuelve true cuando el usuario pidio menos movimiento', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(true)
  })

  it('devuelve false cuando no hay preferencia', () => {
    mockMatchMedia(false)
    const { result } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(false)
  })

  it('consulta exactamente la media query del spec', () => {
    mockMatchMedia(false)
    renderHook(() => useReducedMotion())
    expect(window.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  })

  it('se desuscribe al desmontar', () => {
    mockMatchMedia(false)
    const { unmount } = renderHook(() => useReducedMotion())
    const mql = (window.matchMedia as ReturnType<typeof vi.fn>).mock.results[0].value
    unmount()
    expect(mql.removeEventListener).toHaveBeenCalled()
  })
})
