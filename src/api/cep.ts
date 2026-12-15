import { FalhaNaConsulta } from './rastreio'

export class CepNaoExiste extends Error {}

export interface Endereco {
  cidade: string
  uf: string
}

const TEMPO_MAXIMO = 8000

export const limparCep = (texto: string) => texto.replace(/\D/g, '')

/** Consulta o ViaCEP, um serviço público e gratuito. */
export async function buscarCep(cep: string, sinal?: AbortSignal): Promise<Endereco> {
  const limite = AbortSignal.timeout(TEMPO_MAXIMO)
  let resposta: Response
  try {
    resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: sinal ? AbortSignal.any([sinal, limite]) : limite,
    })
  } catch (erro) {
    if (sinal?.aborted) throw erro
    const demorou = limite.aborted
    throw new FalhaNaConsulta(
      demorou ? 'O serviço de CEP demorou demais para responder.' : 'Sem conexão com a internet.',
      { cause: erro },
    )
  }

  if (resposta.status === 400) throw new CepNaoExiste(cep)
  if (!resposta.ok) throw new FalhaNaConsulta(`O serviço de CEP respondeu ${resposta.status}.`)

  const dados = (await resposta.json()) as { erro?: unknown; localidade?: string; uf?: string }
  // O ViaCEP responde 200 com "erro" quando o CEP tem 8 números, mas não existe.
  if (dados.erro || !dados.localidade || !dados.uf) throw new CepNaoExiste(cep)
  return { cidade: dados.localidade, uf: dados.uf }
}
