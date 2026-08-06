import Link from 'next/link'

export default function NoEncontrado() {
  return (
    <main id="contenido" tabIndex={-1}>
      <section data-seccion="no-encontrado" data-theme="dark" className="encabezado-ruta">
        <h1>No encontramos esta página</h1>
        <p className="entrada">
          Puede que la hayamos movido o que el enlace esté mal escrito.
        </p>
        <Link href="/" className="cta-boton">
          Volver al inicio
        </Link>
      </section>
    </main>
  )
}
