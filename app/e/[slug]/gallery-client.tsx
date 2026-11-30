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

function dataPorExtenso(date: string) {
  return new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function GalleryClient({ event, photos }: { event: Event; photos: Photo[] }) {
  // Set: saber se uma foto está selecionada é instantâneo, mesmo com milhares de fotos
  const [cart, setCart] = useState<Set<string>>(() => new Set())
  const toggle = (id: string) => setCart(prev => {
    const next = new Set(prev)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })
  const qtd = cart.size

  const unit = Number(event.price_unit)
  const pack = Number(event.price_pack)
  const minPack = Number(event.pack_min_qty)
  const temPacote = pack < unit
  const total = calcTotal(qtd, unit, pack, minPack)
  const packAtivo = qtd >= minPack
  const faltam = Math.max(0, minPack - qtd)
  const progresso = Math.min(100, (qtd / minPack) * 100)
  const economia = packAtivo ? qtd * unit - total : 0

  return (
    <main className="pb-36">
      <header className="sticky top-0 z-20 border-b border-faixa bg-asfalto/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-8">
          <Link href="/" aria-label="Voltar para as provas" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-faixa text-lg hover:border-nevoa">
            ‹
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-xl font-bold leading-tight">{event.title}</h1>
            <p className="truncate text-sm text-nevoa">
              {dataPorExtenso(event.date)}{event.location ? `, ${event.location}` : ''}
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8">
        <p className="text-nevoa">
          Toque nas fotos em que você aparece. Cada uma sai por <span className="text-giz">{formatBRL(unit)}</span>
          {temPacote && <>, ou <span className="text-giz">{formatBRL(pack)}</span> levando {minPack} ou mais</>}.
        </p>
      </div>

      {photos.length === 0 ? (
        <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-8">
          <div className="panel p-8">
            <p className="font-display text-2xl font-bold">As fotos estão chegando</p>
            <p className="mt-2 text-nevoa">O fotógrafo ainda está enviando as fotos desta prova. Volte daqui a pouco.</p>
          </div>
        </div>
      ) : (
        <ul className="mx-auto mt-5 grid max-w-6xl grid-cols-2 gap-1.5 px-1.5 sm:grid-cols-3 sm:gap-2 sm:px-8 lg:grid-cols-4">
          {photos.map((p, i) => {
            const selecionada = cart.has(p.id)
            return (
              <li key={p.id} className="cv-auto">
                <button
                  type="button"
                  onClick={() => toggle(p.id)}
                  aria-pressed={selecionada}
                  aria-label={`Foto ${i + 1}${selecionada ? ', selecionada' : ''}`}
                  className="group relative block aspect-[3/4] w-full overflow-hidden rounded-lg bg-pista hover:brightness-110"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl(p.preview_path)}
                    alt=""
                    width={600}
                    height={800}
                    loading={i < 8 ? 'eager' : 'lazy'}
                    fetchPriority={i < 4 ? 'high' : 'auto'}
                    className={`h-full w-full object-cover transition-transform duration-200 ${selecionada ? 'scale-[0.94] rounded-md' : ''}`}
                  />
                  <span
                    aria-hidden
                    className={`absolute inset-0 rounded-lg ring-inset transition-shadow ${selecionada ? 'ring-4 ring-limao' : 'ring-0'}`}
                  />
                  <span
                    aria-hidden
                    className={`absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full border-2 text-base font-bold transition-colors ${
                      selecionada ? 'border-limao bg-limao text-asfalto' : 'border-white/80 bg-black/30 text-transparent backdrop-blur-sm'
                    }`}
                  >
                    ✓
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {/* barra do carrinho: aparece com a primeira foto */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-faixa bg-pista/95 backdrop-blur-md transition-transform duration-300 ${qtd ? 'translate-y-0' : 'translate-y-full'}`}
        aria-hidden={qtd === 0}
      >
        {temPacote && (
          <div className="h-1 bg-faixa" role="progressbar" aria-label="Progresso até o preço de pacote" aria-valuemin={0} aria-valuemax={minPack} aria-valuenow={Math.min(qtd, minPack)}>
            <div className="h-full bg-limao transition-[width] duration-300" style={{ width: `${progresso}%` }} />
          </div>
        )}
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-8" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="font-display text-2xl font-bold leading-tight tabular-nums">
              {formatBRL(total)}
              <span className="ml-2 text-base font-semibold text-nevoa">
                {qtd} {qtd === 1 ? 'foto' : 'fotos'}
              </span>
            </p>
            {temPacote && (
              <p className={`truncate text-sm ${packAtivo ? 'text-limao' : 'text-nevoa'}`}>
                {packAtivo
                  ? `Pacote ativado: economia de ${formatBRL(economia)}`
                  : `Mais ${faltam} ${faltam === 1 ? 'foto' : 'fotos'} e cada uma sai por ${formatBRL(pack)}`}
              </p>
            )}
          </div>
          <Link
            href={`/checkout?event=${event.id}&photos=${Array.from(cart).join(',')}`}
            tabIndex={qtd ? 0 : -1}
            className="btn-primary shrink-0"
          >
            Comprar
          </Link>
        </div>
      </div>
    </main>
  )
}
