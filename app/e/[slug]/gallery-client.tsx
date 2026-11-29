'use client'
import { useState } from 'react'
import Link from 'next/link'
import { calcTotal } from '@/lib/pricing'
import { previewUrl } from '@/lib/media'
import { formatBRL } from '@/lib/format'

type Event = {
  id: string
  title: string
  date: string
  location: string | null
  price_unit: number | string
  price_pack: number | string
  pack_min_qty: number
}
type Photo = { id: string; preview_path: string; filename: string }

export default function GalleryClient({ event, photos }: { event: Event; photos: Photo[] }) {
  const [cart, setCart] = useState<string[]>([])
  const toggle = (id: string) => setCart(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])

  const unit = Number(event.price_unit)
  const pack = Number(event.price_pack)
  const minPack = Number(event.pack_min_qty)
  const total = calcTotal(cart.length, unit, pack, minPack)
  const packAtivo = cart.length >= minPack
  const faltamParaPacote = minPack - cart.length

  return (
    <>
      <header className="sticky top-0 z-10 bg-[#0A0A0A]/90 backdrop-blur border-b border-zinc-800">
        <div className="flex items-center gap-3 p-4">
          <Link href="/" aria-label="Voltar para os eventos" className="shrink-0 rounded-full border border-white/15 px-3 py-1 text-sm text-white/80 hover:bg-white/10">
            ←
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-black">{event.title}</h1>
            <p className="truncate text-xs text-zinc-400">
              Achei Minha <span className="text-[#C6FF00]">Photo</span>
              {event.location ? ` • ${event.location}` : ''}
            </p>
          </div>
          <div className="shrink-0 text-sm text-zinc-300">{cart.length} {cart.length === 1 ? 'foto' : 'fotos'}</div>
        </div>
      </header>

      {/* preços do evento: o cliente entende o pacote antes de escolher */}
      <p className="px-4 py-3 text-sm text-zinc-400">
        {formatBRL(unit)} por foto
        {pack < unit && <> • a partir de {minPack} fotos, <strong className="text-[#C6FF00]">{formatBRL(pack)} cada</strong></>}
      </p>

      {photos.length === 0 && (
        <p className="px-4 py-10 text-center text-zinc-500">As fotos deste evento ainda estão sendo enviadas. Volte em breve!</p>
      )}

      {/* pb-28: espaço para a barra fixa do carrinho não cobrir a última linha de fotos */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-1 p-1 pb-28">
        {photos.map(p => {
          const selecionada = cart.includes(p.id)
          return (
            <div key={p.id} className={`relative aspect-[3/4] bg-zinc-900 overflow-hidden ${selecionada ? 'ring-4 ring-inset ring-[#C6FF00]' : ''}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl(p.preview_path)} alt={`Prévia ${p.filename}`} className="w-full h-full object-cover" loading="lazy" />
              <button
                onClick={() => toggle(p.id)}
                aria-pressed={selecionada}
                aria-label={selecionada ? `Remover ${p.filename}` : `Adicionar ${p.filename}`}
                className={`absolute bottom-2 right-2 rounded-full px-3 py-1 text-sm font-bold ${selecionada ? 'bg-[#C6FF00] text-black' : 'bg-white text-black'}`}
              >
                {selecionada ? '✓' : '+'}
              </button>
            </div>
          )
        })}
      </div>

      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-zinc-900 border-t border-zinc-800 p-4 flex justify-between items-center gap-3">
          <div className="min-w-0">
            <div className="font-bold">{cart.length} {cart.length === 1 ? 'foto' : 'fotos'} • {formatBRL(total)}</div>
            {packAtivo
              ? <div className="text-xs text-[#C6FF00]">Pacote ativado! {formatBRL(pack)} por foto</div>
              : pack < unit && <div className="text-xs text-zinc-400">Mais {faltamParaPacote} {faltamParaPacote === 1 ? 'foto' : 'fotos'} e cada uma sai por {formatBRL(pack)}</div>}
          </div>
          <a href={`/checkout?event=${event.id}&photos=${cart.join(',')}`} className="shrink-0 bg-[#C6FF00] text-black px-6 py-3 rounded-full font-black">FINALIZAR</a>
        </div>
      )}
    </>
  )
}
