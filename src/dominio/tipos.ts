export interface Local {
  nome: string
  cidade: string
  uf: string
  lat: number
  lon: number
}

export const TIPOS_DE_EVENTO = [
  'postado',
  'triagem',
  'transferencia',
  'chegou',
  'atraso',
  'saiu',
  'ausente',
  'entregue',
] as const
export type TipoDeEvento = (typeof TIPOS_DE_EVENTO)[number]

export interface Evento {
  tipo: TipoDeEvento
  quando: Date
  /** Posição na rota onde o pacote estava. */
  parada: number
  recebedor?: string
}

export interface Rastreio {
  codigo: string
  /** Do centro de origem até a cidade de entrega, na ordem. */
  rota: Local[]
  /** Do mais antigo para o mais novo. */
  eventos: Evento[]
  previsao: Date
}
