import type { Metadata } from 'next'
import { Inter, JetBrains_Mono, Architects_Daughter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/layout/providers'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })
const architectsDaughter = Architects_Daughter({ weight: '400', subsets: ['latin'], variable: '--font-handwritten' })

export const metadata: Metadata = {
  title: 'QR & Barcode Tool',
  description: 'QR code and barcode generation and scanning with real-time OpenCV detection',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} ${architectsDaughter.variable}`}>
      <body className="min-h-screen bg-[#fafaf7] text-slate-900 antialiased font-sans">
        <Providers>
          <div className="flex flex-col min-h-screen">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  )
}
