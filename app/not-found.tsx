import Link from 'next/link'
import Logo from '@/components/Logo'

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col px-5 py-5">
      <Logo />
      <div className="my-auto py-16">
        <p className="font-display text-8xl font-extrabold text-limao tabular-nums">404</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Essa página saiu da pista</h1>
        <p className="mt-3 text-nevoa">O link pode estar errado ou a prova não está mais disponível.</p>
        <Link href="/" className="btn-primary mt-8">Ver as provas</Link>
      </div>
    </main>
  )
}
