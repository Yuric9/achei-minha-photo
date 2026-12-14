import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Cliente com a service role: ignora o RLS e tem acesso total ao banco.
// O `import 'server-only'` faz o build falhar se este arquivo for
// importado por um componente que roda no navegador.
//
// O cliente só é criado na primeira vez que alguém usa o `supabaseAdmin`,
// e não no momento em que o arquivo é importado. Assim o `next build` não
// quebra num ambiente onde a chave ainda não foi cadastrada (por exemplo,
// as previews da Vercel). Se a chave faltar, o erro aparece só quando uma
// rota realmente tentar acessar o banco, com uma mensagem clara.
let client: SupabaseClient | undefined

function getClient(): SupabaseClient {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) {
      throw new Error(
        'Faltam as variáveis NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY neste ambiente.'
      )
    }
    client = createClient(url, key, { auth: { persistSession: false } })
  }
  return client
}

export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_alvo, prop) {
    const c = getClient()
    const valor = Reflect.get(c, prop, c)
    return typeof valor === 'function' ? valor.bind(c) : valor
  },
})
