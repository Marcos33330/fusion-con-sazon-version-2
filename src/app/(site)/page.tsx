/**
 * Banco de pruebas de las fundaciones.
 * Las secciones reales de la Home llegan en la fase 2; esto existe para
 * verificar el cambio de tema, el scroll y la tipografia con contenido real.
 */
export default function Home() {
  return (
    <main id="contenido" tabIndex={-1}>
      <section data-theme="light" className="seccion">
        <h1>Fusión con Sazón</h1>
        <p className="entrada">
          Cada plato es una experiencia y cada evento un motivo para celebrar.
        </p>
      </section>

      <section id="seccion-oscura" data-theme="dark" className="seccion">
        <h2>Nuestra carta</h2>
        <p className="entrada">
          Cocina venezolana, uruguaya e internacional. Veinte años de oficio en cada plato.
        </p>
      </section>

      <section id="seccion-clara-2" data-theme="light" className="seccion">
        <h2>Quiénes somos</h2>
        <p className="entrada">
          Somos una pareja que desde que nos conocimos ha tenido pasión por la comida y los
          postres, y por los sabores que se pueden fusionar.
        </p>
      </section>

      <section data-theme="dark" className="seccion">
        <h2>Eventos</h2>
        <p className="entrada">
          Montevideo, La Unión. Llevamos la mesa a donde estés celebrando.
        </p>
      </section>
    </main>
  )
}
