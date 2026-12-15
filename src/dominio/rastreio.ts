import { descreverDia, diasEntre, formatarHora } from './datas'
import { EVENTOS } from './eventos'
import type { Evento, Rastreio } from './tipos'

export type Situacao = 'a-caminho' | 'saiu' | 'precisa-de-voce' | 'atrasado' | 'entregue'

export const ultimoEvento = (rastreio: Rastreio): Evento => rastreio.eventos.at(-1)!

/** Até onde o pacote já chegou na rota. Nunca volta, mesmo que um evento chegue fora de ordem. */
export const paradaAtual = (rastreio: Rastreio): number =>
  Math.max(...rastreio.eventos.map((evento) => evento.parada))

export function situacao(rastreio: Rastreio, agora: Date): Situacao {
  const { tipo } = ultimoEvento(rastreio)
  if (tipo === 'entregue') return 'entregue'
  if (tipo === 'ausente') return 'precisa-de-voce'
  if (diasEntre(rastreio.previsao, agora) > 0) return 'atrasado'
  return tipo === 'saiu' ? 'saiu' : 'a-caminho'
}

const plural = (n: number, palavra: string) => `${n} ${palavra}${n === 1 ? '' : 's'}`

/** A frase grande do topo da página. */
export function titulo(rastreio: Rastreio, agora: Date): string {
  const ultimo = ultimoEvento(rastreio)
  switch (situacao(rastreio, agora)) {
    case 'entregue':
      return `Entregue ${descreverDia(ultimo.quando, agora)}, às ${formatarHora(ultimo.quando)}`
    case 'precisa-de-voce':
      return 'Ninguém estava em casa'
    case 'atrasado':
      return `Atrasado ${plural(diasEntre(rastreio.previsao, agora), 'dia')}`
    case 'saiu':
      return 'Chega hoje'
    case 'a-caminho':
      return `Chega ${descreverDia(rastreio.previsao, agora)}`
  }
}

/** O texto simples de um evento, com as cidades certas. */
export function explicar(rastreio: Rastreio, evento: Evento): string {
  return EVENTOS[evento.tipo].simples({
    cidade: rastreio.rota[evento.parada]!.cidade,
    proxima: rastreio.rota[evento.parada + 1]?.cidade,
    recebedor: evento.recebedor,
  })
}
