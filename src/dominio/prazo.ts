import { adicionarDiasUteis } from './datas'

// Dias úteis a partir do centro de Cajamar (SP). Valores de exemplo.
const DIAS_POR_UF: Record<string, number> = {
  SP: 1,
  RJ: 2, MG: 2, PR: 2,
  ES: 3, SC: 3, RS: 3,
  DF: 4, GO: 4, MS: 4, MT: 4, BA: 4,
  SE: 5, AL: 5, PE: 5, PB: 5, RN: 5, CE: 5, PI: 5, MA: 5, TO: 5,
  PA: 6, AP: 6, AM: 6, RR: 6, RO: 6, AC: 6,
}

/** Envios feitos até esta hora saem no mesmo dia. */
const HORA_DE_CORTE = 14

export function prazoPara(uf: string, agora: Date): { dias: number; chegaEm: Date } | null {
  const dias = DIAS_POR_UF[uf]
  if (dias === undefined) return null
  const saida = agora.getHours() < HORA_DE_CORTE ? agora : adicionarDiasUteis(agora, 1)
  return { dias, chegaEm: adicionarDiasUteis(saida, dias) }
}
