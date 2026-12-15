import { TIPOS_DE_EVENTO } from '../dominio/tipos'
import type { Rastreio } from '../dominio/tipos'

/**
 * Formato da resposta da API de demonstração. Os horários vêm em horas
 * relativas para os exemplos nunca ficarem velhos.
 */
interface RespostaDaApi {
  codigo: string
  previsaoEmDias: number
  rota: Rastreio['rota']
  eventos: { tipo: string; parada: number; horasAtras: number; recebedor?: string }[]
}

export class CodigoNaoEncontrado extends Error {}
export class FalhaNaConsulta extends Error {}

export const FORMATO_DO_CODIGO = /^TJ\d{8}$/
export const CODIGOS_DE_EXEMPLO = [
  'TJ48210001',
  'TJ48210002',
  'TJ48210003',
  'TJ48210004',
  'TJ48210005',
]

/** Aceita espaços, hífens e letras minúsculas, que aparecem quando a pessoa copia o código. */
export const limparCodigo = (texto: string) => texto.replace(/[\s-]/g, '').toUpperCase()

const endereco = (caminho: string) => new URL(`${import.meta.env.BASE_URL}${caminho}`, document.baseURI)

export async function buscarRastreio(
  codigo: string,
  sinal?: AbortSignal,
  agora = new Date(),
): Promise<Rastreio> {
  let resposta: Response
  try {
    resposta = await fetch(endereco(`api/rastreio/${codigo}.json`), { signal: sinal })
  } catch (erro) {
    if (sinal?.aborted) throw erro
    throw new FalhaNaConsulta('Sem conexão com a internet.', { cause: erro })
  }

  // Em alguns servidores, um arquivo que não existe volta como página HTML.
  const ehJson = resposta.headers.get('content-type')?.includes('json')
  if (resposta.status === 404 || (resposta.ok && !ehJson)) throw new CodigoNaoEncontrado(codigo)
  if (!resposta.ok) throw new FalhaNaConsulta(`O servidor respondeu ${resposta.status}.`)

  return converter((await resposta.json()) as RespostaDaApi, agora)
}

function converter(dados: RespostaDaApi, agora: Date): Rastreio {
  const tiposValidos = dados.eventos.every((e) => (TIPOS_DE_EVENTO as readonly string[]).includes(e.tipo))
  const paradasValidas = dados.eventos.every((e) => e.parada >= 0 && e.parada < dados.rota.length)
  if (!dados.eventos.length || !tiposValidos || !paradasValidas) {
    throw new FalhaNaConsulta('A resposta do servidor veio incompleta.')
  }

  const previsao = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate())
  previsao.setDate(previsao.getDate() + dados.previsaoEmDias)

  return {
    codigo: dados.codigo,
    rota: dados.rota,
    previsao,
    eventos: dados.eventos
      .map(({ horasAtras, ...evento }) => ({
        ...evento,
        tipo: evento.tipo as Rastreio['eventos'][number]['tipo'],
        quando: new Date(agora.getTime() - horasAtras * 3_600_000),
      }))
      .sort((a, b) => a.quando.getTime() - b.quando.getTime()),
  }
}
