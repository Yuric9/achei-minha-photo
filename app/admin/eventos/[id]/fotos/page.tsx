'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { applyWatermark } from '@/lib/watermark'

type Status = 'pendente' | 'enviando' | 'ok' | 'erro'
type Item = { id: string; file: File; thumb: string; status: Status; error?: string }

const SIMULTANEOS = 3 // quantas fotos sobem ao mesmo tempo

async function putFile(url: string, body: Blob, contentType: string, label: string) {
  const res = await fetch(url, { method: 'PUT', body, headers: { 'Content-Type': contentType } })
  if (!res.ok) throw new Error(`${label}: falha no envio (HTTP ${res.status})`)
}

// Envia uma foto: gera a prévia com marca d'água, pede os links assinados,
// sobe original e prévia direto para o R2 e registra no banco.
async function enviarFoto(eventId: string, file: File) {
  const preview = await applyWatermark(file)

  const res1 = await fetch('/api/admin/photos/upload-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event_id: eventId, filename: file.name, content_type: file.type })
  })
  const urls = await res1.json()
  if (!res1.ok) throw new Error(urls.error || 'Falha ao preparar o envio')

  await putFile(urls.original.url, file, urls.original.contentType, 'Original')
  await putFile(urls.preview.url, preview, urls.preview.contentType, 'Prévia')

  const res2 = await fetch('/api/admin/photos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event_id: eventId, filename: file.name, original_path: urls.original.path, preview_path: urls.preview.path })
  })
  const data = await res2.json()
  if (!res2.ok) throw new Error(data.error || 'Falha ao registrar a foto')
}

export default function UploadFotosPage({ params }: { params: { id: string } }) {
  const [evento, setEvento] = useState<{ title: string; slug: string } | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [enviando, setEnviando] = useState(false)
  const [arrastando, setArrastando] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch(`/api/admin/events/${params.id}`).then(r => r.json()).then(d => d.event && setEvento(d.event))
  }, [params.id])

  // avisa antes de fechar a aba no meio de um envio
  useEffect(() => {
    if (!enviando) return
    const aviso = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', aviso)
    return () => window.removeEventListener('beforeunload', aviso)
  }, [enviando])

  // libera a memória das miniaturas ao sair da página
  useEffect(() => () => items.forEach(i => URL.revokeObjectURL(i.thumb)), []) // eslint-disable-line react-hooks/exhaustive-deps

  function adicionar(lista: FileList | null) {
    const novas = Array.from(lista || [])
      .filter(f => f.type.startsWith('image/'))
      .map(file => ({ id: crypto.randomUUID(), file, thumb: URL.createObjectURL(file), status: 'pendente' as Status }))
    setItems(prev => [...prev, ...novas])
  }

  function atualizar(id: string, patch: Partial<Item>) {
    setItems(prev => prev.map(i => (i.id === id ? { ...i, ...patch } : i)))
  }

  async function enviarTodas() {
    const fila = items.filter(i => i.status === 'pendente' || i.status === 'erro')
    if (!fila.length) return
    setEnviando(true)
    let proxima = 0
    async function trabalhador() {
      while (proxima < fila.length) {
        const item = fila[proxima++]
        atualizar(item.id, { status: 'enviando', error: undefined })
        try {
          await enviarFoto(params.id, item.file)
          atualizar(item.id, { status: 'ok' })
        } catch (err: any) {
          atualizar(item.id, { status: 'erro', error: err.message })
        }
      }
    }
    await Promise.all(Array.from({ length: SIMULTANEOS }, trabalhador))
    setEnviando(false)
  }

  const total = items.length
  const ok = items.filter(i => i.status === 'ok').length
  const erros = items.filter(i => i.status === 'erro').length
  const restantes = items.filter(i => i.status === 'pendente' || i.status === 'erro').length
  const progresso = total ? (ok / total) * 100 : 0

  return (
    <div>
      <Link href="/admin" className="text-sm text-nevoa hover:text-giz">‹ Voltar para o painel</Link>
      <h1 className="mt-4 font-display text-5xl font-extrabold leading-none">Enviar fotos</h1>
      <p className="mt-2 text-nevoa">{evento ? evento.title : 'Carregando evento…'}</p>

      <div
        onDragOver={e => { e.preventDefault(); setArrastando(true) }}
        onDragLeave={() => setArrastando(false)}
        onDrop={e => { e.preventDefault(); setArrastando(false); adicionar(e.dataTransfer.files) }}
        className={`mt-8 flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
          arrastando ? 'border-limao bg-limao/5' : 'border-faixa'
        }`}
      >
        <p className="font-display text-2xl font-bold">Arraste as fotos para cá</p>
        <p className="text-sm text-nevoa">ou</p>
        <button type="button" onClick={() => inputRef.current?.click()} className="btn-ghost">Escolher no computador</button>
        <input ref={inputRef} type="file" accept="image/*" multiple className="sr-only" onChange={e => { adicionar(e.target.files); e.target.value = '' }} />
        <p className="max-w-md text-xs text-nevoa">
          A marca d’água é aplicada aqui no navegador. A foto original fica guardada em sigilo e só é liberada para quem pagar.
        </p>
      </div>

      {total > 0 && (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div aria-live="polite">
              <p className="font-display text-3xl font-bold tabular-nums">{ok} de {total} enviadas</p>
              {erros > 0 && <p className="text-sm text-alerta">{erros} {erros === 1 ? 'falhou' : 'falharam'}. Tente enviar de novo.</p>}
            </div>
            <div className="flex gap-2">
              {ok === total && evento && (
                <a href={`/e/${evento.slug}`} target="_blank" rel="noopener" className="btn-ghost">Abrir galeria</a>
              )}
              {restantes > 0 && (
                <button type="button" onClick={enviarTodas} disabled={enviando} className="btn-primary">
                  {enviando ? 'Enviando…' : erros ? `Tentar de novo (${restantes})` : `Enviar ${restantes} ${restantes === 1 ? 'foto' : 'fotos'}`}
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-faixa" role="progressbar" aria-label="Progresso do envio" aria-valuemin={0} aria-valuemax={total} aria-valuenow={ok}>
            <div className="h-full bg-limao transition-[width] duration-300" style={{ width: `${progresso}%` }} />
          </div>

          <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
            {items.map(i => (
              <li key={i.id} className="relative aspect-[3/4] overflow-hidden rounded-lg bg-pista" title={i.error || i.file.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.thumb} alt={i.file.name} width={150} height={200} className={`h-full w-full object-cover ${i.status === 'ok' ? '' : 'opacity-60'}`} />
                <span className={`absolute inset-x-0 bottom-0 px-2 py-1 text-xs font-medium ${
                  i.status === 'ok' ? 'bg-limao text-asfalto' : i.status === 'erro' ? 'bg-alerta text-asfalto' : 'bg-black/70 text-giz'
                }`}>
                  {i.status === 'ok' ? 'Enviada' : i.status === 'erro' ? 'Falhou' : i.status === 'enviando' ? 'Enviando…' : 'Na fila'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
