import { SplitReveal } from '@/components/motion/SplitReveal'

export function Cta() {
  return (
    <section data-seccion="cta" data-theme="light" className="seccion-cta">
      <SplitReveal as="h2" className="cta-titulo">
        Cada celebración tiene <em className="acento">sabor a hogar</em>
      </SplitReveal>

      <a
        href="https://wa.me/59891842491"
        target="_blank"
        rel="noopener noreferrer"
        className="cta-boton"
      >
        Escribinos por WhatsApp
      </a>

      <footer className="pie-sitio">
        <p>Montevideo · La Unión · 091 842 491</p>
        <p>
          <a
            href="https://www.instagram.com/fusionconsazon/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>{' '}
          ·{' '}
          <a
            href="https://www.facebook.com/FusionconSazonUruguay"
            target="_blank"
            rel="noopener noreferrer"
          >
            Facebook
          </a>
        </p>
      </footer>
    </section>
  )
}
