import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { CodigoNaoEncontrado, buscarRastreio } from '../api/rastreio'
import { paradaAtual, situacao } from '../dominio/rastreio'
import { irPara } from '../rota'
import { Etiqueta } from './Etiqueta'
import { Historico } from './Historico'
import { Mapa } from './Mapa'

export function PaginaDoRastreio({ codigo }: { codigo: string }) {
  const consulta = useQuery({
    queryKey: ['rastreio', codigo],
    queryFn: ({ signal }) => buscarRastreio(codigo, signal),
  })
  // Ao trocar de "procurando" para o resultado, o título muda. O foco vai junto.
  useEffect(() => {
    if (document.activeElement === document.body) document.querySelector('h1')?.focus()
  }, [consulta.status])

  const voltar = (
    <button className="link" onClick={() => irPara(null)}>
      Rastrear outro código
    </button>
  )

  if (consulta.isPending) {
    return (
      <main className="aviso" aria-busy="true">
        <h1 tabIndex={-1}>Procurando o pacote {codigo}…</h1>
      </main>
    )
  }

  if (consulta.isError) {
    const naoExiste = consulta.error instanceof CodigoNaoEncontrado
    return (
      <main className="aviso">
        <h1 tabIndex={-1}>
          {naoExiste ? `Não encontramos o código ${codigo}` : 'Não foi possível consultar agora'}
        </h1>
        <p>
          {naoExiste
            ? 'Confira as letras e os números. Se o pacote foi enviado hoje, ele pode levar algumas horas para aparecer.'
            : `${consulta.error.message} Tente de novo em instantes.`}
        </p>
        <div className="acoes">
          {!naoExiste && (
            <button className="botao" onClick={() => consulta.refetch()}>
              Tentar de novo
            </button>
          )}
          {voltar}
        </div>
      </main>
    )
  }

  const rastreio = consulta.data
  const agora = new Date(consulta.dataUpdatedAt)
  const rota = rastreio.rota.map((local) => local.cidade).join(', ')

  return (
    <main className="pagina-rastreio">
      <div className="coluna">
        {voltar}
        <Etiqueta rastreio={rastreio} agora={agora} />
        <Historico rastreio={rastreio} agora={agora} />
      </div>
      <figure className="lado-mapa">
        <Mapa
          rota={rastreio.rota}
          parada={paradaAtual(rastreio)}
          entregue={situacao(rastreio, agora) === 'entregue'}
        />
        <figcaption>
          Rota: {rota}. O pacote está em {rastreio.rota[paradaAtual(rastreio)]!.cidade}.
        </figcaption>
      </figure>
    </main>
  )
}
