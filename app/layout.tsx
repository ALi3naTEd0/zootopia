import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Adivina Zootopia',
  description: '¡Adivina los personajes de Zootopia!',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Adivina Zootopia',
  },
}

export const viewport: Viewport = {
  themeColor: '#0b1220',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  )
}
