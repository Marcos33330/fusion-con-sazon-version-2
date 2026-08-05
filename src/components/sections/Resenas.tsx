import { SplitReveal } from '@/components/motion/SplitReveal'
import { Reveal } from '@/components/motion/Reveal'

export interface Resena {
  id: string | number
  texto: string
  autor: string
  estrellas: number
}

const FICHA_GOOGLE =
  'https://www.google.com/maps/place/Fusi%C3%B3n+con+Saz%C3%B3n/@-32.6205075,-55.7846446,7z'

/**
 * Reseñas reales. Reemplaza al acordeón de preguntas frecuentes de la
 * referencia: para un catering la prueba social pesa más, porque se
 * contrata por confianza.
 *
 * Se muestran las que haya cargadas. Si no hay ninguna, no se rellena con
 * texto inventado — el spec lo prohíbe expresamente. El 5,0 y el enlace a
 * la ficha siguen dando la prueba social aunque la lista esté vacía.
 */
export function Resenas({ items }: { items: Resena[] }) {
  return (
    <section data-seccion="resenas" data-theme="dark" className="seccion-resenas">
      <SplitReveal as="h2">Lo que dicen</SplitReveal>

      <Reveal>
        <p className="resenas-nota">
          <strong className="resenas-puntaje">5,0</strong> en Google · Se identifica como mujer
          empresaria
        </p>
      </Reveal>

      {items.length > 0 ? (
        <ul className="resenas-lista">
          {items.map((r) => (
            <li key={r.id} data-resena className="resena">
              <blockquote>
                <p>{r.texto}</p>
                <footer className="resena-pie">
                  <cite>{r.autor}</cite>
                  <span aria-label={`${r.estrellas} de 5 estrellas`}>
                    {'★'.repeat(r.estrellas)}
                  </span>
                </footer>
              </blockquote>
            </li>
          ))}
        </ul>
      ) : null}

      <a
        href={FICHA_GOOGLE}
        target="_blank"
        rel="noopener noreferrer"
        className="resenas-todo cta-boton"
      >
        Ver las reseñas en Google
      </a>
    </section>
  )
}
