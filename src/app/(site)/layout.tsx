import React from 'react'
import '@/styles/tokens.css'

export const metadata = {
  title: 'Fusión con Sazón',
  description:
    'Catering, tortas y postres, y eventos en Montevideo. Cada plato es una experiencia.',
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" data-theme="light">
      <body>{children}</body>
    </html>
  )
}
