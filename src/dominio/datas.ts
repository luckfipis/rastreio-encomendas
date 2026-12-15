const DIA = 24 * 60 * 60 * 1000

const inicioDoDia = (data: Date) =>
  new Date(data.getFullYear(), data.getMonth(), data.getDate())

/** Quantos dias de calendário separam as duas datas, ignorando o horário. */
export const diasEntre = (de: Date, ate: Date) =>
  Math.round((inicioDoDia(ate).getTime() - inicioDoDia(de).getTime()) / DIA)

export function adicionarDiasUteis(data: Date, dias: number): Date {
  const resultado = inicioDoDia(data)
  let faltam = dias
  while (faltam > 0) {
    resultado.setDate(resultado.getDate() + 1)
    const semana = resultado.getDay()
    if (semana !== 0 && semana !== 6) faltam -= 1
  }
  return resultado
}

const diaDaSemana = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' })
const diaEMes = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

export const formatarHora = (data: Date) => hora.format(data)
export const formatarDia = (data: Date) => diaEMes.format(data)

/** "hoje", "amanhã", "ontem", "quinta-feira, 17/12" ou "17/12". */
export function descreverDia(alvo: Date, agora: Date): string {
  const diferenca = diasEntre(agora, alvo)
  if (diferenca === 0) return 'hoje'
  if (diferenca === 1) return 'amanhã'
  if (diferenca === -1) return 'ontem'
  if (diferenca > 1 && diferenca < 7) {
    return `${diaDaSemana.format(alvo)}, ${diaEMes.format(alvo)}`
  }
  return diaEMes.format(alvo)
}
