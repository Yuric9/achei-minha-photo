import Image from 'next/image'
import Link from 'next/link'

// Símbolo + nome. "Photo" em limão: é o nome da marca, não um destaque de frase.
export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Achei Minha Photo, página inicial">
      <Image src="/logo-simbolo.png" alt="" width={36} height={36} className="h-9 w-9" priority />
      {!compact && (
        <span translate="no" className="font-display text-xl font-bold leading-none tracking-tight">
          Achei Minha <span className="text-limao">Photo</span>
        </span>
      )}
    </Link>
  )
}
