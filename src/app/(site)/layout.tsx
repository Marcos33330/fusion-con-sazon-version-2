import React from 'react'
import '@/styles/tokens.css'
import '@/styles/typography.css'
import '@/styles/home.css'
import '@/styles/rutas.css'
import 'lenis/dist/lenis.css'
import { fraunces, nunito } from '@/lib/fonts'
import { SmoothScroll } from '@/lib/lenis/SmoothScroll'
import { ThemeObserver } from '@/lib/theme/ThemeObserver'
import { Header } from '@/components/ui/Header'
import { BotonWhatsapp } from '@/components/ui/BotonWhatsapp'
import { Cursor } from '@/components/ui/Cursor'

export const metadata = {
  title: 'Fusión con Sazón',
  description:
    'Catering, tortas y postres, y eventos en Montevideo. Cada plato es una experiencia.',
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" data-theme="light" className={`${fraunces.variable} ${nunito.variable}`}>
      <body>
        {/* Primer elemento enfocable de la pagina: permite saltarse la
            navegacion sin tabular por ella entera. Visible solo al enfocarlo. */}
        <a href="#contenido" className="saltar">
          Saltar al contenido
        </a>
        <Header />
        <ThemeObserver />
        <SmoothScroll>{children}</SmoothScroll>
        <BotonWhatsapp />
        <Cursor />
      </body>
    </html>
  )
}
