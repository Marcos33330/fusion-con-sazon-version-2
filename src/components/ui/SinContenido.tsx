/**
 * Estado vacio, compartido por los tres listados y por los filtros.
 *
 * No es un caso de borde: platos, tortas y eventos estan vacias en la base
 * real hasta que Herminia y Oscar carguen contenido, asi que esto es lo
 * primero que van a ver al desplegar. Tiene que verse cuidado.
 */
export function SinContenido({ mensaje }: { mensaje: string }) {
  return (
    <p data-vacio className="sin-contenido">
      {mensaje}
    </p>
  )
}
