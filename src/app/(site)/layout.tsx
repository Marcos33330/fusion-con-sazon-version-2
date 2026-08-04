import React from 'react'
import '@/styles/tokens.css'
import '@/styles/typography.css'
import 'lenis/dist/lenis.css'
import { fraunces, nunito } from '@/lib/fonts'
import { SmoothScroll } from '@/lib/lenis/SmoothScroll'

export const metadata = {
  title: 'Fusión con Sazón',
  description:
    'Catering, tortas y postres, y eventos en Montevideo. Cada plato es una experiencia.',
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" data-theme="light" className={`${fraunces.variable} ${nunito.variable}`}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  )
}
