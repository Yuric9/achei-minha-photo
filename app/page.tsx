import Logo from '@/components/Logo'
import BibCard from '@/components/BibCard'
import { supabaseAdmin } from '@/lib/supabase-admin'

// Sem isso o Next gera a home uma vez no build e eventos novos não aparecem.
export const dynamic = 'force-dynamic'

const PASSOS = [
  { titulo: 'Ache a prova', texto: 'Abra o evento e marque as fotos em que você aparece.' },
  { titulo: 'Pague por PIX', texto: 'Sem cadastro. O QR Code aparece na hora.' },
  { titulo: 'Baixe em alta', texto: 'As fotos originais, sem marca d’água, liberam assim que o PIX cai.' }
]

export default async function HomePage() {
  const { data: events, error } = await supabaseAdmin
    .from('events')
    .select('id, slug, title, date, location')
    .eq('is_active', true)
    .order('date', { ascending: false })

  return (
    <main>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-14">
        <h1 className="max-w-3xl font-display text-[3.25rem] font-extrabold leading-[0.92] tracking-tight sm:text-8xl">
          Cruzou a linha? Suas fotos estão aqui.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-nevoa">
          Escolha a prova, marque as fotos em que você aparece e pague por PIX. O download sai na hora.
        </p>
      </section>

      <section aria-labelledby="eventos" className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 id="eventos" className="font-display text-3xl font-bold">Provas com fotos</h2>

        {error ? (
          <div className="panel mt-6 p-6">
            <p className="font-medium">Não foi possível carregar as provas agora.</p>
            <p className="mt-1 text-sm text-nevoa">Atualize a página em alguns segundos.</p>
            {process.env.NODE_ENV !== 'production' && (
              <pre className="mt-3 whitespace-pre-wrap text-xs text-alerta">{error.message}</pre>
            )}
          </div>
        ) : !events?.length ? (
          <div className="panel mt-6 p-8">
            <p className="font-display text-2xl font-bold">Nenhuma prova aberta agora</p>
            <p className="mt-2 max-w-md text-nevoa">
              Assim que o fotógrafo publicar as fotos da sua prova, ela aparece aqui.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map(event => (
              <BibCard key={event.id} slug={event.slug} title={event.title} date={event.date} location={event.location} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="como-funciona" className="mx-auto mt-20 max-w-6xl px-5 sm:px-8">
        <h2 id="como-funciona" className="font-display text-3xl font-bold">Como funciona</h2>
        <ol className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-faixa bg-faixa sm:grid-cols-3">
          {PASSOS.map((passo, i) => (
            <li key={passo.titulo} className="bg-asfalto p-6">
              <span className="font-display text-4xl font-extrabold text-limao tabular-nums">{i + 1}</span>
              <h3 className="mt-2 font-display text-xl font-bold">{passo.titulo}</h3>
              <p className="mt-1 text-nevoa">{passo.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mx-auto mt-20 flex max-w-6xl flex-col gap-4 border-t border-faixa px-5 py-8 text-sm text-nevoa sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Logo compact />
        <p>© {new Date().getFullYear()} Achei Minha Photo. Fotos protegidas até o pagamento.</p>
        <a href="/admin" className="hover:text-giz">Área do fotógrafo</a>
      </footer>
    </main>
  )
}
