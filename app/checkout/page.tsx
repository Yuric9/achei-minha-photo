import Link from 'next/link'
import type { Metadata } from 'next'
import { supabase } from '@/lib/supabase'
import { calcTotal } from '@/lib/pricing'
import { formatBRL } from '@/lib/format'
import CheckoutForm from '@/components/CheckoutForm'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Finalizar compra' }

export default async function CheckoutPage({ searchParams }: { searchParams: { event?: string; photos?: string } }) {
  const eventId = searchParams.event || ''
  const photoIds = Array.from(new Set((searchParams.photos || '').split(',').filter(Boolean)))

  // ID inválido ou evento inexistente: o Supabase devolve data = null e mostramos a mensagem abaixo
  const { data: event } = eventId
    ? await supabase.from('events').select('id, slug, title, price_unit, price_pack, pack_min_qty').eq('id', eventId).single()
    : { data: null }

  if (!event || photoIds.length === 0) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5">
        <h1 className="font-display text-4xl font-bold">Nenhuma foto escolhida</h1>
        <p className="mt-2 text-nevoa">Volte para a prova e toque nas fotos que você quer comprar.</p>
        <Link href={event ? `/e/${event.slug}` : '/'} className="btn-primary mt-6 self-start">Escolher fotos</Link>
      </main>
    )
  }

  const qtd = photoIds.length
  const unit = Number(event.price_unit)
  const pack = Number(event.price_pack)
  const total = calcTotal(qtd, unit, pack, Number(event.pack_min_qty))
  const precoFoto = qtd >= Number(event.pack_min_qty) ? pack : unit

  const intro = (
    <>
      <Link href={`/e/${event.slug}`} className="inline-flex items-center gap-2 text-sm text-nevoa hover:text-giz">
        <span aria-hidden>‹</span> Voltar e mudar as fotos
      </Link>

      <h1 className="mt-6 font-display text-5xl font-extrabold leading-none">Quase lá</h1>
      <p className="mt-2 text-nevoa">Preencha seus dados para gerar o PIX. Não precisa criar conta.</p>

      <section aria-label="Resumo do pedido" className="panel mt-8 p-5">
        <p className="text-sm text-nevoa">{event.title}</p>
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <p>{qtd} {qtd === 1 ? 'foto' : 'fotos'} × {formatBRL(precoFoto)}</p>
          <p className="font-display text-3xl font-bold tabular-nums">{formatBRL(total)}</p>
        </div>
        {precoFoto < unit && <p className="mt-1 text-sm text-limao">Preço de pacote aplicado</p>}
      </section>
    </>
  )

  return (
    <main className="mx-auto max-w-lg px-5 pb-16 pt-5">
      <CheckoutForm eventId={event.id} photoIds={photoIds} total={total} intro={intro} />
    </main>
  )
}
