'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatBRL } from '@/lib/format'

type Props = {
  downloadToken: string
  copiaECola: string
  qrcodeImage?: string | null
  simulado?: boolean
  valor?: number
}

const INTERVALO_MS = 4000
const DESISTIR_APOS_MS = 20 * 60 * 1000 // para de consultar depois de 20 minutos

// Mostra o QR Code / copia e cola e fica consultando o status do pedido.
// Quando o pagamento é confirmado, leva o cliente para a página de entrega.
export default function PixPayment({ downloadToken, copiaECola, qrcodeImage, simulado, valor }: Props) {
  const router = useRouter()
  const [copiado, setCopiado] = useState(false)
  const [esperando, setEsperando] = useState(true)

  useEffect(() => {
    const inicio = Date.now()
    let ativo = true

    async function verificar() {
      if (!ativo) return
      if (Date.now() - inicio > DESISTIR_APOS_MS) { setEsperando(false); return }
      try {
        const res = await fetch(`/api/orders/${downloadToken}/status`, { cache: 'no-store' })
        const data = await res.json()
        if (data.status === 'paid') {
          router.replace(`/entrega/${downloadToken}`)
          router.refresh()
          return
        }
      } catch { /* sem internet: tenta de novo no próximo ciclo */ }
      setTimeout(verificar, INTERVALO_MS)
    }

    const t = setTimeout(verificar, INTERVALO_MS)
    return () => { ativo = false; clearTimeout(t) }
  }, [downloadToken, router])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(copiaECola)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2500)
    } catch { /* navegador sem permissão: o código continua visível para copiar à mão */ }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-display text-4xl font-extrabold leading-none">Pague com PIX</h2>
        {valor !== undefined && (
          <p className="mt-2 font-display text-5xl font-bold text-limao tabular-nums">{formatBRL(valor)}</p>
        )}
      </div>

      {simulado && (
        <p className="rounded-xl border border-yellow-300/30 bg-yellow-300/10 px-4 py-3 text-sm text-yellow-100">
          Modo de teste: este PIX é simulado e não pode ser pago.
        </p>
      )}

      <div className="panel flex flex-col items-center gap-5 p-5">
        {qrcodeImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrcodeImage} alt="QR Code do PIX" className="h-60 w-60 rounded-xl bg-white p-3" />
        )}
        <button type="button" onClick={copiar} className="btn-primary w-full py-4 text-xl">
          {copiado ? 'Código copiado' : 'Copiar código PIX'}
        </button>
        <details className="w-full text-sm">
          <summary className="cursor-pointer text-nevoa hover:text-giz">Ver o código</summary>
          <p className="mt-2 max-h-28 overflow-auto break-all rounded-lg bg-asfalto p-3 font-mono text-xs text-nevoa">{copiaECola}</p>
        </details>
      </div>

      <ol className="flex flex-col gap-3">
        {[
          'Abra o app do seu banco e escolha PIX.',
          'Escaneie o QR Code ou use “PIX copia e cola”.',
          'Confirme o pagamento. Esta tela libera suas fotos sozinha.'
        ].map((passo, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-faixa font-display font-bold tabular-nums">{i + 1}</span>
            <span className="pt-0.5 text-nevoa">{passo}</span>
          </li>
        ))}
      </ol>

      <div aria-live="polite" className="flex items-center gap-3 rounded-xl border border-faixa px-4 py-3">
        {esperando ? (
          <>
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-limao opacity-60" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-limao" />
            </span>
            <span className="text-sm">Esperando o pagamento…</span>
          </>
        ) : (
          <button type="button" onClick={() => router.refresh()} className="text-sm underline underline-offset-4">
            Já paguei: verificar de novo
          </button>
        )}
      </div>

      <p className="text-sm text-nevoa">
        Guarde este link para baixar depois:{' '}
        <a href={`/entrega/${downloadToken}`} className="break-all text-giz underline underline-offset-4">
          suas fotos
        </a>
      </p>
    </div>
  )
}
