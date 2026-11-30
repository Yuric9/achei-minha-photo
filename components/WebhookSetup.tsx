'use client'
import { useState } from 'react'

// Cadastra/confere na EFI o endereço que ela chama quando um PIX é pago.
export default function WebhookSetup() {
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null)
  const [loading, setLoading] = useState(false)

  async function call(method: 'GET' | 'POST') {
    setLoading(true)
    setMsg(null)
    try {
      const res = await fetch('/api/admin/efi/webhook', { method })
      const data = await res.json()
      setMsg(res.ok ? { ok: true, texto: `Endereço cadastrado: ${data.webhookUrl}` } : { ok: false, texto: data.error })
    } catch {
      setMsg({ ok: false, texto: 'Sem conexão. Tente de novo.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="panel mt-4 p-5">
      <h3 className="font-display text-xl font-bold">Aviso automático de PIX pago</h3>
      <p className="mt-1 max-w-2xl text-sm text-nevoa">
        Faça uma vez, depois de configurar a EFI: o banco passa a avisar o site quando um cliente paga, e as fotos liberam na hora.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button disabled={loading} onClick={() => call('POST')} className="btn-ghost border-limao/50 text-limao hover:border-limao">Ativar aviso</button>
        <button disabled={loading} onClick={() => call('GET')} className="btn-ghost">Conferir</button>
      </div>
      {msg && <p role="status" className={`mt-3 break-all text-sm ${msg.ok ? 'text-limao' : 'text-alerta'}`}>{msg.texto}</p>}
    </div>
  )
}
