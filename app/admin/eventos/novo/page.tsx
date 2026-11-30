'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatBRL } from '@/lib/format'

// "Corrida do Rio 2026" -> "corrida-do-rio-2026" (sem acentos)
function gerarSlug(texto: string) {
  return texto
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

export default function NovoEventoPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEditado, setSlugEditado] = useState(false)
  const [date, setDate] = useState('')
  const [location, setLocation] = useState('')
  const [priceUnit, setPriceUnit] = useState('10')
  const [pricePack, setPricePack] = useState('8')
  const [packMinQty, setPackMinQty] = useState('10')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const unit = Number(priceUnit) || 0
  const pack = Number(pricePack) || 0
  const minQty = Number(packMinQty) || 1

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (pack > unit) { setError('O preço de pacote deve ser menor ou igual ao preço por foto.'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, slug, date, location, price_unit: priceUnit, price_pack: pricePack, pack_min_qty: packMinQty })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Não foi possível criar o evento.'); return }
      router.push(`/admin/eventos/${data.event.id}/fotos`)
    } catch {
      setError('Sem conexão. Tente de novo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl">
      <Link href="/admin" className="text-sm text-nevoa hover:text-giz">‹ Voltar para o painel</Link>
      <h1 className="mt-4 font-display text-5xl font-extrabold leading-none">Novo evento</h1>
      <p className="mt-2 text-nevoa">Depois de criar, você já vai para a tela de envio das fotos.</p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
        <div>
          <label htmlFor="titulo" className="field-label">Nome do evento</label>
          <input id="titulo" name="title" autoComplete="off" className="field" placeholder="Corrida do Rio 2026…" value={title} required
            onChange={e => { setTitle(e.target.value); if (!slugEditado) setSlug(gerarSlug(e.target.value)) }} />
        </div>

        <div>
          <label htmlFor="slug" className="field-label">Endereço da galeria</label>
          <div className="flex items-center rounded-xl border border-faixa bg-pista focus-within:border-limao">
            <span className="pl-4 text-nevoa">/e/</span>
            <input id="slug" name="slug" autoComplete="off" className="w-full bg-transparent px-1 py-3 text-giz focus:outline-none" value={slug} required
              onChange={e => { setSlug(gerarSlug(e.target.value)); setSlugEditado(true) }} />
          </div>
          <p className="mt-1.5 text-sm text-nevoa">É o link que você divulga para os atletas.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="data" className="field-label">Data da prova</label>
            <input id="data" name="date" autoComplete="off" type="date" className="field" value={date} onChange={e => setDate(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="local" className="field-label">Local <span className="font-normal text-nevoa">(opcional)</span></label>
            <input id="local" name="location" autoComplete="off" className="field" placeholder="Orla de Trindade, GO…" value={location} onChange={e => setLocation(e.target.value)} />
          </div>
        </div>

        <fieldset className="panel p-5">
          <legend className="px-1 font-display text-xl font-bold">Preços</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="unit" className="field-label">Por foto (R$)</label>
              <input id="unit" name="price_unit" autoComplete="off" type="number" min="0" step="0.01" inputMode="decimal" className="field" value={priceUnit} onChange={e => setPriceUnit(e.target.value)} />
            </div>
            <div>
              <label htmlFor="pack" className="field-label">No pacote (R$)</label>
              <input id="pack" name="price_pack" autoComplete="off" type="number" min="0" step="0.01" inputMode="decimal" className="field" value={pricePack} onChange={e => setPricePack(e.target.value)} />
            </div>
            <div>
              <label htmlFor="min" className="field-label">Pacote a partir de</label>
              <input id="min" name="pack_min_qty" autoComplete="off" type="number" min="1" step="1" inputMode="numeric" className="field" value={packMinQty} onChange={e => setPackMinQty(e.target.value)} />
            </div>
          </div>
          <p className="mt-4 text-sm text-nevoa">
            O atleta paga {formatBRL(unit)} por foto. Levando {minQty} ou mais, cada uma sai por {formatBRL(pack)}:
            {' '}{minQty} fotos custam <span className="text-giz">{formatBRL(minQty * pack)}</span> em vez de {formatBRL(minQty * unit)}.
          </p>
        </fieldset>

        {error && <p role="alert" className="rounded-xl border border-alerta/40 bg-alerta/10 px-4 py-3 text-sm text-alerta">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary self-start">
          {loading ? 'Criando…' : 'Criar e enviar fotos'}
        </button>
      </form>
    </div>
  )
}
