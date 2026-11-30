import Link from 'next/link'
import type { Metadata } from 'next'
import Logo from '@/components/Logo'
import PixPayment from '@/components/PixPayment'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { isPixSimulado } from '@/lib/payments'
import { presignDownload } from '@/lib/storage'
import { previewUrl } from '@/lib/media'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Suas fotos', robots: { index: false } }

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-lg px-5 pb-16 pt-5">
      <Logo />
      <div className="mt-10">{children}</div>
    </main>
  )
}

export default async function DeliveryPage({ params }: { params: { token: string } }) {
  const { data: order } = await supabaseAdmin
    .from('orders')
    .select('*, order_items(*, photos(*))')
    .eq('download_token', params.token)
    .single()

  if (!order) {
    return (
      <Shell>
        <h1 className="font-display text-4xl font-bold">Pedido não encontrado</h1>
        <p className="mt-2 text-nevoa">Confira se o link está completo. Ele chega no seu e-mail depois da compra.</p>
        <Link href="/" className="btn-primary mt-6">Ver as provas</Link>
      </Shell>
    )
  }

  if (order.status === 'pending' && order.pix_qrcode) {
    return (
      <Shell>
        <PixPayment downloadToken={params.token} copiaECola={order.pix_qrcode} simulado={isPixSimulado()} valor={Number(order.total_amount)} />
      </Shell>
    )
  }

  if (order.status !== 'paid') {
    return (
      <Shell>
        <h1 className="font-display text-4xl font-bold">Este pedido não foi pago</h1>
        <p className="mt-2 text-nevoa">O PIX expirou ou o pedido foi cancelado. Volte para a prova e faça um pedido novo.</p>
        <Link href="/" className="btn-primary mt-6">Ver as provas</Link>
      </Shell>
    )
  }

  const items: any[] = order.order_items || []
  const fotos = await Promise.all(items.map(async (item: any) => ({
    id: item.photos.id,
    filename: item.photos.filename,
    preview: previewUrl(item.photos.preview_path),
    url: await presignDownload(item.photos.original_path, item.photos.filename)
  })))
  const primeiroNome = String(order.customer_name).split(' ')[0]

  return (
    <Shell>
      <p className="font-display text-xl font-bold text-limao">Pagamento confirmado</p>
      <h1 className="mt-1 font-display text-5xl font-extrabold leading-none">Aqui estão suas fotos, {primeiroNome}</h1>
      <p className="mt-3 text-nevoa">
        {fotos.length} {fotos.length === 1 ? 'foto' : 'fotos'} em alta resolução, sem marca d’água. Os botões valem por 1 hora;
        depois disso, é só abrir este link de novo.
      </p>

      <ul className="mt-8 flex flex-col gap-3">
        {fotos.map(f => (
          <li key={f.id} className="panel flex items-center gap-4 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.preview} alt="" width={64} height={80} loading="lazy" className="h-20 w-16 shrink-0 rounded-lg object-cover" />
            <p className="min-w-0 flex-1 truncate text-sm text-nevoa">{f.filename}</p>
            <a href={f.url} download className="btn-primary shrink-0 px-5 py-2.5 text-base">Baixar</a>
          </li>
        ))}
      </ul>
    </Shell>
  )
}
