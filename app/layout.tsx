import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Toronto Cheap Eats',
  description: 'Discover and log cheap eats across Toronto',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-zinc-950 text-zinc-100 font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
