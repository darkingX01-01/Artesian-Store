import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'
import { ToastProvider } from '@/contexts/ToastContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { CartProvider } from '@/contexts/CartContext'
import { UpdateProvider } from '@/contexts/UpdateContext'
import { AuthRedirectHandler } from '@/components/AuthRedirectHandler'

export const metadata: Metadata = {
  title: 'Artesanía Store',
  description: 'Tienda de artesanías ecuatorianas',
  generator: 'v0.dev',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        <AuthProvider>
          <CartProvider>
            <UpdateProvider>
              <ToastProvider>
                <AuthRedirectHandler />
                {children}
              </ToastProvider>
            </UpdateProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
