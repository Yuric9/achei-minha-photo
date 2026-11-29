import { describe, it, expect } from 'vitest'
import { formatBRL } from '@/lib/format'

describe('formatBRL', () => {
  it('usa vírgula nos centavos e ponto no milhar', () => {
    expect(formatBRL(80)).toBe('R$ 80,00')
    expect(formatBRL(1184.5)).toBe('R$ 1.184,50')
  })
  it('aceita texto vindo do banco (numeric vira string)', () => {
    expect(formatBRL('8.00')).toBe('R$ 8,00')
  })
  it('valor inválido vira R$ 0,00 em vez de NaN', () => {
    expect(formatBRL('abc')).toBe('R$ 0,00')
  })
})
