import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { formatBRL } from '@/lib/format'
import WebhookSetup from '@/components/WebhookSetup'

export const dynamic = 'force-dynamic'

type Linha = { event_id: string; title: string; slug: string; pedidos_pagos: number; faturado: string; fotos_vendidas: number }

export default async function AdminPage() {
  const { data } = await supabaseAdmin.from('sales_dashboard').select('*')
  const rows = (data || []) as Linha[]
  const totais = rows.reduce(
    (t, r) => ({ faturado: t.faturado + Number(r.faturado), pedidos: t.pedidos + Number(r.pedidos_pagos), fotos: t.fotos + Number(r.fotos_vendidas) }),
    { faturado: 0, pedidos: 0, fotos: 0 }
  )

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-nevoa">Faturado no total</p>
          <p className="font-display text-6xl font-extrabold leading-none tabular-nums">{formatBRL(totais.faturado)}</p>
          <p className="mt-2 text-nevoa">
            {totais.pedidos} {totais.pedidos === 1 ? 'pedido pago' : 'pedidos pagos'}, {totais.fotos} {totais.fotos === 1 ? 'foto vendida' : 'fotos vendidas'}
          </p>
        </div>
        <Link href="/admin/eventos/novo" className="btn-primary">Criar evento</Link>
      </div>

      <h2 className="mt-12 font-display text-3xl font-bold">Eventos</h2>
      {rows.length === 0 ? (
        <div className="panel mt-4 p-8">
          <p className="font-display text-2xl font-bold">Nenhum evento ainda</p>
          <p className="mt-2 text-nevoa">Crie o primeiro evento e envie as fotos. Ele aparece no site na hora.</p>
          <Link href="/admin/eventos/novo" className="btn-primary mt-6">Criar evento</Link>
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {rows.map(r => (
            <li key={r.event_id} className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-2xl font-bold">{r.title}</h3>
                <p className="mt-1 text-sm text-nevoa">
                  {formatBRL(r.faturado)} em {r.pedidos_pagos} {Number(r.pedidos_pagos) === 1 ? 'pedido' : 'pedidos'}, {r.fotos_vendidas} {Number(r.fotos_vendidas) === 1 ? 'foto vendida' : 'fotos vendidas'}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <a href={`/e/${r.slug}`} target="_blank" rel="noopener" className="btn-ghost">Abrir galeria</a>
                <Link href={`/admin/eventos/${r.event_id}/fotos`} className="btn-ghost border-limao/50 text-limao hover:border-limao">Enviar fotos</Link>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-14 font-display text-3xl font-bold">Configurações</h2>
      <WebhookSetup />
    </>
  )
}
