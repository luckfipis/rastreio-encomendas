import { describe, expect, it } from 'vitest'
import { explicar, paradaAtual, situacao, titulo } from './rastreio'
import type { Evento, Local, Rastreio, TipoDeEvento } from './tipos'

const agora = new Date(2026, 11, 15, 10) // terça-feira
const horasAtras = (h: number) => new Date(agora.getTime() - h * 3_600_000)

const local = (cidade: string): Local => ({ nome: cidade, cidade, uf: 'SP', lat: 0, lon: 0 })

function rastreio(eventos: [TipoDeEvento, number, number][], previsao = new Date(2026, 11, 16)) {
  return {
    codigo: 'TJ00000000',
    rota: [local('Cajamar'), local('Curitiba'), local('Joinville')],
    previsao,
    eventos: eventos.map(([tipo, parada, horas]): Evento => ({
      tipo,
      parada,
      quando: horasAtras(horas),
    })),
  } satisfies Rastreio
}

const caminho = rastreio([
  ['postado', 0, 30],
  ['transferencia', 0, 20],
  ['chegou', 1, 4],
])

describe('situação e título', () => {
  it('a caminho, com o dia previsto', () => {
    expect(situacao(caminho, agora)).toBe('a-caminho')
    expect(titulo(caminho, agora)).toBe('Chega amanhã')
  })

  it('com o entregador', () => {
    const saiu = rastreio([['saiu', 2, 1]], new Date(2026, 11, 15))
    expect(titulo(saiu, agora)).toBe('Chega hoje')
  })

  it('atrasa só depois que o dia previsto acaba', () => {
    const noDia = rastreio([['chegou', 1, 2]], new Date(2026, 11, 15, 8))
    expect(situacao(noDia, agora)).toBe('a-caminho')

    const atrasado = rastreio([['atraso', 1, 2]], new Date(2026, 11, 13))
    expect(situacao(atrasado, agora)).toBe('atrasado')
    expect(titulo(atrasado, agora)).toBe('Atrasado 2 dias')
    expect(titulo(rastreio([['chegou', 1, 2]], new Date(2026, 11, 14)), agora)).toBe(
      'Atrasado 1 dia',
    )
  })

  it('pede ação quando ninguém recebeu, mesmo depois do prazo', () => {
    const ausente = rastreio([['ausente', 2, 2]], new Date(2026, 11, 10))
    expect(situacao(ausente, agora)).toBe('precisa-de-voce')
  })

  it('entregue nunca aparece como atrasado', () => {
    const entregue = rastreio([['entregue', 2, 21]], new Date(2026, 11, 10))
    expect(situacao(entregue, agora)).toBe('entregue')
    expect(titulo(entregue, agora)).toBe('Entregue ontem, às 13:00')
  })
})

it('a posição na rota nunca volta', () => {
  const foraDeOrdem = rastreio([
    ['chegou', 2, 5],
    ['triagem', 1, 1],
  ])
  expect(paradaAtual(foraDeOrdem)).toBe(2)
})

it('explica o evento com a cidade de onde saiu e para onde vai', () => {
  expect(explicar(caminho, caminho.eventos[1]!)).toBe(
    'Saiu de Cajamar em um caminhão, a caminho de Curitiba.',
  )
  expect(explicar(caminho, caminho.eventos[2]!)).toBe('Chegou ao centro de Curitiba.')
})
