import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  // El build de medicion escribe en su propio directorio: si compartiera
  // .next con el servidor de desarrollo, Windows bloquea los archivos y el
  // build muere con EPERM. Asi el presupuesto se puede medir sin bajar el dev.
  distDir: process.env.PROD === '1' ? '.next-prod' : '.next',
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
    // Sin autorizar estos dominios, next/image rechaza las fotos servidas
    // por UploadThing y no carga ninguna.
    remotePatterns: [
      { protocol: 'https', hostname: '**.ufs.sh' }, // dominio actual (v7)
      { protocol: 'https', hostname: 'utfs.io' }, // dominio heredado
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
