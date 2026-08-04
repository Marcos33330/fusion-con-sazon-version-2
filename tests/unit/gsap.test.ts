import { describe, it, expect } from 'vitest'
import gsap from 'gsap'
import { registerGsap, EASE_MARCA, cargarSplitText, cargarFlip } from '@/lib/gsap'

describe('setup de GSAP', () => {
  it('registra el easing de marca bajo un nombre reutilizable', () => {
    registerGsap()
    expect(gsap.parseEase(EASE_MARCA)).toBeTypeOf('function')
  })

  it('es idempotente: llamarlo dos veces no rompe nada', () => {
    registerGsap()
    registerGsap()
    expect(gsap.parseEase(EASE_MARCA)).toBeTypeOf('function')
  })

  it('el easing arranca y termina donde debe', () => {
    registerGsap()
    const ease = gsap.parseEase(EASE_MARCA)!
    expect(ease(0)).toBeCloseTo(0, 3)
    expect(ease(1)).toBeCloseTo(1, 3)
  })

  it('desacelera al final, como corresponde a un expo-out', () => {
    registerGsap()
    const ease = gsap.parseEase(EASE_MARCA)!
    // A mitad de tiempo ya deberia haber recorrido bastante mas de la mitad.
    expect(ease(0.5)).toBeGreaterThan(0.75)
  })

  it('el modulo base NO exporta SplitText ni Flip', async () => {
    // Pesan 16 y 47 KB sin comprimir. Solo se importan dentro de funciones
    // async, para que el empaquetador los separe en su propio archivo. Si
    // alguien los sube a un import estatico del modulo base, vuelven al
    // bundle de todos los visitantes aunque ninguna pagina los use.
    const base = await import('@/lib/gsap')
    expect(Object.keys(base)).not.toContain('SplitText')
    expect(Object.keys(base)).not.toContain('Flip')
    expect(Object.keys(base)).not.toContain('Observer')
  })

  it('SplitText y Flip se pueden cargar bajo demanda', async () => {
    const SplitText = await cargarSplitText()
    const Flip = await cargarFlip()
    expect(SplitText).toBeTruthy()
    expect(Flip).toBeTruthy()
  })
})
