'use client'
import { useState } from 'react'
import PixPayment from '@/components/PixPayment'
import { formatBRL } from '@/lib/format'

type Props = { eventId: string; photoIds: string[]; total: number; intro: React.ReactNode }

// (62) 99999-0000 enquanto a pessoa digita
function mascaraWhatsapp(valor: string) {
  const d = valor.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

// `intro` (título e resumo do pedido) só aparece antes do PIX: depois, a tela é só o pagamento.
export default function CheckoutForm({ eventId, photoIds, total, intro }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<any>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (whatsapp.replace(/\D/g, '').length < 10) {
      setError('Confira o WhatsApp: use o DDD e o número completo.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_id: eventId, photo_ids: photoIds, customer: { name, email, whatsapp } })
      })
      const data = await res.json()
      if (!res.ok) setError(data.error || 'Não foi possível gerar o PIX. Tente de novo.')
      else {
        setResult(data)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } catch {
      setError('Sem conexão. Confira a internet e tente de novo.')
    } finally {
      setLoading(false)
    }
  }

  if (result) {
    return (
      <section aria-label="Pagamento" className="mt-4">
        <PixPayment
          downloadToken={result.downloadToken}
          copiaECola={result.pix.copiaECola}
          qrcodeImage={result.pix.qrcodeImage}
          simulado={result.pix.simulado}
          valor={Number(result.pix.valor)}
        />
      </section>
    )
  }

  return (
    <>
    {intro}
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate={false}>
      <div>
        <label htmlFor="nome" className="field-label">Nome</label>
        <input id="nome" name="name" className="field" autoComplete="name" value={name} onChange={e => setName(e.target.value)} required />
      </div>
      <div>
        <label htmlFor="email" className="field-label">E-mail</label>
        <input id="email" name="email" type="email" spellCheck={false} className="field" autoComplete="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <p className="mt-1.5 text-sm text-nevoa">Para onde mandamos o link das fotos.</p>
      </div>
      <div>
        <label htmlFor="whatsapp" className="field-label">WhatsApp</label>
        <input
          id="whatsapp"
          name="whatsapp"
          type="tel"
          className="field"
          autoComplete="tel-national"
          inputMode="tel"
          placeholder="(62) 99999-0000…"
          value={whatsapp}
          onChange={e => setWhatsapp(mascaraWhatsapp(e.target.value))}
          required
        />
      </div>

      {error && <p role="alert" className="rounded-xl border border-alerta/40 bg-alerta/10 px-4 py-3 text-sm text-alerta">{error}</p>}

      <button type="submit" disabled={loading} className="btn-primary mt-2 w-full py-4 text-xl">
        {loading ? 'Gerando PIX…' : `Gerar PIX de ${formatBRL(total)}`}
      </button>
      <p className="text-center text-sm text-nevoa">As fotos originais liberam assim que o pagamento cair.</p>
    </form>
    </>
  )
}
