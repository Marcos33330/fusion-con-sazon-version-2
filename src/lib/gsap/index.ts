import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'

/**
 * Nombre del unico easing del sitio.
 * Equivale a cubic-bezier(.16, 1, .3, 1), el mismo de --ease en tokens.css.
 * Toda animacion usa este valor; no se introduce ningun otro.
 */
export const EASE_MARCA = 'fcs'

let registrado = false

/**
 * Registro base: solo lo que necesita TODA pagina.
 *
 * SplitText y Flip se quedan fuera a proposito. Pesan 16 y 47 KB sin
 * comprimir, y registrarlos aqui los meteria en el bundle de cada
 * visitante aunque la pagina no los use. Se cargan bajo demanda con las
 * funciones de abajo.
 *
 * Idempotente: se puede llamar desde cualquier componente sin coordinar.
 *
 * Desde GSAP 3.13 todos los plugins son gratuitos; no hace falta licencia
 * del Club GreenSock.
 */
export function registerGsap(): void {
  if (registrado) return
  gsap.registerPlugin(ScrollTrigger, CustomEase)
  CustomEase.create(EASE_MARCA, 'M0,0 C0.16,1 0.3,1 1,1')
  registrado = true
}

/** Carga SplitText bajo demanda. Para reveals de texto linea por linea. */
export async function cargarSplitText() {
  const { SplitText } = await import('gsap/SplitText')
  gsap.registerPlugin(SplitText)
  return SplitText
}

/** Carga Flip bajo demanda. Para los filtros animados de la carta. */
export async function cargarFlip() {
  const { Flip } = await import('gsap/Flip')
  gsap.registerPlugin(Flip)
  return Flip
}

/** Carga Observer bajo demanda. Para gestos de arrastre y rueda. */
export async function cargarObserver() {
  const { Observer } = await import('gsap/Observer')
  gsap.registerPlugin(Observer)
  return Observer
}

export { gsap, ScrollTrigger }
