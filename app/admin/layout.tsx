import Link from 'next/link'
import type { Metadata } from 'next'
import Logo from '@/components/Logo'

export const metadata: Metadata = { title: 'Painel do fotógrafo', robots: { index: false } }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-faixa">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo compact />
            <Link href="/admin" className="font-display text-xl font-bold">Painel do fotógrafo</Link>
          </div>
          <Link href="/" className="text-sm text-nevoa hover:text-giz">Ver o site</Link>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">{children}</div>
    </div>
  )
}
