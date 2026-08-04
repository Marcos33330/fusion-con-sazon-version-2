import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'
import { SplitText } from 'gsap/SplitText'
import { Observer } from 'gsap/Observer'
import { Flip } from 'gsap/Flip'

/**
 * Nombre del unico easing del sitio.
 * Equivale a cubic-bezier(.16, 1, .3, 1), el mismo de --ease en tokens.css.
 * Toda animacion usa este valor; no se introduce ningun otro.
 */
export const EASE_MARCA = 'fcs'

let registrado = false

/**
 * Registra los plugins de GSAP y el easing de marca.
 * Idempotente: se puede llamar desde cualquier componente sin coordinar.
 *
 * Desde GSAP 3.13 todos los plugins son gratuitos; no hace falta licencia
 * del Club GreenSock para SplitText ni CustomEase.
 */
export function registerGsap(): void {
  if (registrado) return
  gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText, Observer, Flip)
  CustomEase.create(EASE_MARCA, 'M0,0 C0.16,1 0.3,1 1,1')
  registrado = true
}

export { gsap, ScrollTrigger, SplitText, Observer, Flip }
