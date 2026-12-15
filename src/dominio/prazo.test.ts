import { expect, it } from 'vitest'
import { prazoPara } from './prazo'

const terca = (hora: number) => new Date(2026, 11, 15, hora)

it('antes das 14h, sai no mesmo dia', () => {
  expect(prazoPara('SP', terca(10))).toEqual({ dias: 1, chegaEm: new Date(2026, 11, 16) })
})

it('depois das 14h, sai no dia útil seguinte', () => {
  expect(prazoPara('SP', terca(15))?.chegaEm).toEqual(new Date(2026, 11, 17))
})

it('conta só dias úteis', () => {
  expect(prazoPara('AM', terca(10))).toEqual({ dias: 6, chegaEm: new Date(2026, 11, 23) })
})

it('não inventa prazo para estado desconhecido', () => {
  expect(prazoPara('XX', terca(10))).toBeNull()
})
