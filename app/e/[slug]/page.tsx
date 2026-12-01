import { cache } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { supabase } from '@/lib/supabase'
import { presignPreview } from '@/lib/storage'
import GalleryClient from './gallery-client'

export const dynamic = 'force-dynamic'

// cache(): generateMetadata e a página pedem o mesmo evento; com isso vira uma consulta só por visita
const getEvent = cache(async (slug: string) => {
  const { data } = await supabase
    .from('events')
    .select('id, title, date, location, price_unit, price_pack, pack_min_qty')
    .eq('slug', slug)
    .single()
  return data
})

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const event = await getEvent(params.slug)
  return event
    ? { title: `Fotos: ${event.title}`, description: `Encontre e compre suas fotos de ${event.title}. Pagamento por PIX e download na hora.` }
    : { title: 'Prova não encontrada' }
}

export default async function EventPage({ params }: { params: { slug: string } }) {
  const event = await getEvent(params.slug)
  if (!event) notFound()

  const { data: photos } = await supabase
    .from('photos')
    .select('id, preview_path, filename')
    .eq('event_id', event.id)
    .eq('is_available', true)
    .order('created_at', { ascending: true })

  // links assinados das prévias (sem depender do endereço público r2.dev)
  const comLinks = await Promise.all(
    (photos || []).map(async p => ({ id: p.id, filename: p.filename, url: await presignPreview(p.preview_path) }))
  )

  return <GalleryClient event={event} photos={comLinks} />
}
