import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'

/**
 * Cabecera comun de las rutas internas.
 *
 * Abre en cacao igual que el hero de la Home, para que entrar a una ruta
 * interna se sienta parte del mismo sitio y no de otro. El h1 lo pone
 * SIEMPRE esta cabecera: el richText del panel nunca genera h1, asi que no
 * hay forma de terminar con dos.
 */
export function EncabezadoRuta({
  titulo,
  acento,
  entrada,
}: {
  titulo: string
  acento?: string
  entrada?: string
}) {
  return (
    <section data-seccion="encabezado" data-theme="dark" className="encabezado-ruta">
      <SplitReveal as="h1" className="encabezado-titulo">
        {titulo}
        {acento ? (
          <>
            {' '}
            <em className="acento">{acento}</em>
          </>
        ) : null}
      </SplitReveal>

      {entrada ? (
        <Reveal>
          <p className="entrada grande">{entrada}</p>
        </Reveal>
      ) : null}
    </section>
  )
}
