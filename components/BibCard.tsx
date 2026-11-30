import Link from 'next/link'

type Props = {
  slug: string
  title: string
  date: string // AAAA-MM-DD
  location: string | null
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

// O evento como um número de peito: papel branco, quatro furos de alfinete,
// o dia da prova no lugar do número e a faixa colorida embaixo.
export default function BibCard({ slug, title, date, location }: Props) {
  const [ano, mes, dia] = date.split('-')
  const mesNome = MESES[Number(mes) - 1] ?? ''

  return (
    <Link
      href={`/e/${slug}`}
      className="group relative flex flex-col overflow-hidden rounded-xl bg-bib text-asfalto shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] transition-transform active:scale-[0.99]"
    >
      {/* furos dos alfinetes */}
      <span aria-hidden className="absolute left-3 top-3 h-2.5 w-2.5 rounded-full bg-asfalto" />
      <span aria-hidden className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-asfalto" />
      <span aria-hidden className="absolute bottom-14 left-3 h-2.5 w-2.5 rounded-full bg-asfalto" />
      <span aria-hidden className="absolute bottom-14 right-3 h-2.5 w-2.5 rounded-full bg-asfalto" />

      <div className="px-7 pb-5 pt-7">
        <p className="text-sm font-semibold text-asfalto/55">
          <time dateTime={date}>{mesNome} de {ano}</time>
        </p>
        <p aria-hidden className="font-display text-[5.5rem] font-extrabold leading-[0.85] tracking-tight tabular-nums">
          {dia}
        </p>
        <h3 className="mt-3 font-display text-2xl font-bold leading-tight">{title}</h3>
        {location && <p className="mt-1 text-sm text-asfalto/60">{location}</p>}
      </div>

      {/* faixa do número de peito */}
      <div className="mt-auto flex h-11 items-center justify-between bg-limao px-7">
        <span className="font-display text-base font-bold">Ver fotos</span>
        <span aria-hidden className="font-display text-lg font-bold transition-transform group-hover:translate-x-1">›</span>
      </div>
    </Link>
  )
}
