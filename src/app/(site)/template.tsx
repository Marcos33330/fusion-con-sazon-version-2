import { Transicion } from '@/components/motion/Transicion'

/**
 * Next vuelve a montar este archivo en cada navegacion dentro del grupo
 * (site) —a diferencia de layout.tsx, que persiste—. Ese remontaje es el
 * gancho de la transicion entre paginas.
 *
 * No se pone nada mas aca: todo lo que viva en template se reconstruye en
 * cada navegacion, y eso incluye tirar y rehacer su estado.
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Transicion />
      {children}
    </>
  )
}
