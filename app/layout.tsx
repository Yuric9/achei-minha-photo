import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Barlow, Barlow_Condensed } from 'next/font/google'

// Barlow Condensed: a fonte "de placar" para títulos e números.
// Barlow: a mesma família, larga, para os textos. As duas são servidas pelo próprio site.
const display = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-display', display: 'swap' })
const body = Barlow({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Achei Minha Photo', template: '%s | Achei Minha Photo' },
  description: 'Encontre e compre suas fotos de corridas e eventos esportivos. Pagamento por PIX e download na hora.'
}

export const viewport: Viewport = {
  themeColor: '#0E0E10',
  width: 'device-width',
  initialScale: 1
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-limao focus:px-4 focus:py-2 focus:text-asfalto">
          Pular para o conteúdo
        </a>
        <div id="conteudo">{children}</div>
      </body>
    </html>
  )
}
