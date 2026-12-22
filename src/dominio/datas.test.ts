import { describe, expect, it } from 'vitest'
import { adicionarDiasUteis, descreverDia, diasEntre } from './datas'

// Terça-feira, 15 de dezembro de 2026, às 10h.
const terca = new Date(2026, 11, 15, 10)
const dia = (d: number, h = 12) => new Date(2026, 11, d, h)

describe('dias úteis', () => {
  it('pula o fim de semana', () => {
    expect(adicionarDiasUteis(terca, 1)).toEqual(dia(16, 0))
    expect(adicionarDiasUteis(terca, 4)).toEqual(dia(21, 0))
    expect(adicionarDiasUteis(dia(18), 1)).toEqual(dia(21, 0))
  })

  it('a partir do sábado, o primeiro dia útil é segunda', () => {
    expect(adicionarDiasUteis(dia(19), 1)).toEqual(dia(21, 0))
  })
})

it('conta dias pelo calendário, não por 24 horas', () => {
  expect(diasEntre(new Date(2026, 11, 15, 23, 59), new Date(2026, 11, 16, 0, 1))).toBe(1)
})

it.each([
  [dia(15, 23), 'hoje'],
  [dia(16, 1), 'amanhã'],
  [dia(14), 'ontem'],
  [dia(17), 'quinta-feira, 17/12'],
  [dia(23), '23/12'],
  [dia(10), '10/12'],
])('descreve %s como "%s"', (alvo, texto) => {
  expect(descreverDia(alvo, terca)).toBe(texto)
})

describe('feriados nacionais', () => {
  it('não conta o Natal nem o Ano-Novo como dia útil', () => {
    // De quarta, 23/12: quinta é útil, sexta é Natal.
    expect(adicionarDiasUteis(dia(23), 2)).toEqual(dia(28, 0))
    expect(adicionarDiasUteis(dia(31), 1)).toEqual(new Date(2027, 0, 4))
  })
})
