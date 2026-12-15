import { descreverDia, formatarHora } from '../dominio/datas'
import { EVENTOS } from '../dominio/eventos'
import { explicar } from '../dominio/rastreio'
import type { Rastreio } from '../dominio/tipos'

export function Historico({ rastreio, agora }: { rastreio: Rastreio; agora: Date }) {
  const eventos = [...rastreio.eventos].reverse()
  return (
    <section className="historico" aria-labelledby="titulo-historico">
      <h2 id="titulo-historico">O caminho até aqui</h2>
      <ol>
        {eventos.map((evento) => (
          <li key={`${evento.tipo}-${evento.quando.getTime()}`}>
            <time dateTime={evento.quando.toISOString()}>
              {descreverDia(evento.quando, agora)}, {formatarHora(evento.quando)}
            </time>
            <p>{explicar(rastreio, evento)}</p>
            <p className="original">
              A transportadora escreve: “{EVENTOS[evento.tipo].original}”
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
