import Image from 'next/image'
import { HeroPin } from '@/components/motion/HeroPin'
import type { FotoTarjeta } from '@/lib/media'

/**
 * Hero sobre cacao, con el titular partido y la foto de fondo que escala.
 *
 * Componente de servidor: sólo HeroPin es cliente.
 */
export function Hero({ foto }: { foto?: FotoTarjeta }) {
  return (
    <HeroPin>
      <section data-seccion="hero" data-theme="dark" className="hero">
        {foto ? (
          <div data-hero-fondo className="hero-fondo">
            <Image
              src={foto.url}
              alt=""
              width={foto.width}
              height={foto.height}
              priority
              sizes="100vw"
            />
          </div>
        ) : null}

        {/* El espacio final del primer bloque es deliberado: sin el, el texto
            accesible queda "Fusióncon Sazón" y asi lo anuncia un lector de
            pantalla, ademas de copiarse pegado. Visualmente se colapsa. */}
        <h1 className="hero-titular">
          <span data-hero-izq className="hero-parte">
            {'Fusión '}
          </span>
          <span data-hero-der className="hero-parte">
            con <em className="acento">Sazón</em>
          </span>
        </h1>

        <p className="hero-pie">Montevideo · La Unión</p>
      </section>
    </HeroPin>
  )
}
