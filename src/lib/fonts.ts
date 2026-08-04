import { Fraunces, Nunito_Sans } from 'next/font/google'

/**
 * Display. Serif variable; los ejes SOFT y WONK la vuelven calida y
 * editorial en vez de rigida, que es el registro correcto para comida.
 */
export const fraunces = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
  axes: ['SOFT', 'WONK', 'opsz'],
})

/**
 * Cuerpo. Hace eco de las terminaciones redondeadas del logotipo
 * sin competir con el.
 */
export const nunito = Nunito_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
})
