import { formatarDia } from '../dominio/datas'
import { EVENTOS } from '../dominio/eventos'
import { explicar, situacao, titulo, ultimoEvento } from '../dominio/rastreio'
import type { Rastreio } from '../dominio/tipos'
import { CodigoDeBarras } from './CodigoDeBarras'

export function Etiqueta({ rastreio, agora }: { rastreio: Rastreio; agora: Date }) {
  const origem = rastreio.rota[0]!
  const destino = rastreio.rota.at(-1)!
  const atual = situacao(rastreio, agora)
  const ultimo = ultimoEvento(rastreio)
  const conselho = EVENTOS[ultimo.tipo].oQueFazer

  return (
    <section className="etiqueta" aria-labelledby="titulo">
      <div className="etiqueta-topo">
        <span className="marca">Trajeto</span>
        <span className="codigo">{rastreio.codigo}</span>
      </div>
      <CodigoDeBarras codigo={rastreio.codigo} />

      <h1 id="titulo" tabIndex={-1} className={`carimbo ${atual}`}>
        {titulo(rastreio, agora)}
      </h1>
      <p className="agora">{explicar(rastreio, ultimo)}</p>
      {conselho && <p className="conselho">{conselho}</p>}

      <dl className="trajeto">
        <div>
          <dt>De</dt>
          <dd>
            {origem.cidade} ({origem.uf})
          </dd>
        </div>
        <div>
          <dt>Para</dt>
          <dd>
            {destino.cidade} ({destino.uf})
          </dd>
        </div>
        {atual !== 'entregue' && (
          <div>
            <dt>Previsão</dt>
            <dd>{formatarDia(rastreio.previsao)}</dd>
          </div>
        )}
      </dl>
    </section>
  )
}
