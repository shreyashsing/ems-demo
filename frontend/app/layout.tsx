import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EMS Frontend',
  description: 'Secure Next.js Frontend for EMS Project',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
