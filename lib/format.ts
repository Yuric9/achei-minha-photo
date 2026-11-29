// Formata valores em reais no padrão brasileiro: 80 -> "R$ 80,00", 1184.5 -> "R$ 1.184,50"
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatBRL(value: number | string) {
  // Intl usa um espaço "não separável" entre R$ e o número; trocamos por espaço comum
  return brl.format(Number(value) || 0).replace(/ /g, ' ')
}
