import type { TipoDeEvento } from './tipos'

interface Contexto {
  cidade: string
  proxima?: string
  recebedor?: string
}

interface Descricao {
  /** Como as transportadoras costumam escrever. */
  original: string
  /** O que isso quer dizer, em palavras simples. */
  simples: (contexto: Contexto) => string
  /** Só quando a pessoa precisa saber de algo ou agir. */
  oQueFazer?: string
}

// Textos de exemplo para uma transportadora fictícia.
export const EVENTOS: Record<TipoDeEvento, Descricao> = {
  postado: {
    original: 'Objeto postado',
    simples: ({ cidade }) => `A loja entregou o pacote para a Trajeto em ${cidade}.`,
  },
  triagem: {
    original: 'Objeto em tratamento na unidade',
    simples: ({ cidade }) =>
      `Está sendo separado no centro de ${cidade}, junto com os pacotes que vão para a mesma região.`,
  },
  transferencia: {
    original: 'Objeto em trânsito - por favor aguarde',
    simples: ({ cidade, proxima }) =>
      proxima
        ? `Saiu de ${cidade} em um caminhão, a caminho de ${proxima}.`
        : `Saiu de ${cidade} em um caminhão.`,
  },
  chegou: {
    original: 'Objeto recebido na unidade de distribuição',
    simples: ({ cidade }) => `Chegou ao centro de ${cidade}.`,
  },
  atraso: {
    original: 'Atraso no fluxo operacional',
    simples: ({ cidade }) => `A viagem atrasou no centro de ${cidade}.`,
    oQueFazer:
      'Você não precisa fazer nada: o pacote segue assim que houver lugar no próximo caminhão. Se demorar muito, fale com a loja que vendeu.',
  },
  saiu: {
    original: 'Objeto saiu para entrega ao destinatário',
    simples: ({ cidade }) => `Está com o entregador, em ${cidade}.`,
    oQueFazer: 'Deixe alguém para receber até o fim do dia. O entregador não liga antes de chegar.',
  },
  ausente: {
    original: 'Objeto não entregue - destinatário ausente',
    simples: () => 'O entregador passou e não havia ninguém para receber.',
    oQueFazer:
      'Haverá uma nova tentativa no próximo dia útil. Depois da terceira, o pacote fica esperando na agência mais perto.',
  },
  entregue: {
    original: 'Objeto entregue ao destinatário',
    simples: ({ recebedor }) =>
      recebedor ? `Entregue. Quem recebeu: ${recebedor}.` : 'Entregue.',
  },
}
