import { useQuery } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { CepNaoExiste, buscarCep, limparCep } from '../api/cep'
import { descreverDia } from '../dominio/datas'
import { prazoPara } from '../dominio/prazo'

export function Prazo() {
  const id = useId()
  const [digitado, setDigitado] = useState('')
  const [cep, setCep] = useState<string | null>(null)
  const [erroDeFormato, setErroDeFormato] = useState('')

  const consulta = useQuery({
    queryKey: ['cep', cep],
    queryFn: ({ signal }) => buscarCep(cep!, signal),
    enabled: cep !== null,
    staleTime: Infinity,
  })

  function consultar(evento: React.FormEvent) {
    evento.preventDefault()
    const limpo = limparCep(digitado)
    if (limpo.length !== 8) {
      setErroDeFormato('O CEP tem 8 números.')
      setCep(null)
      return
    }
    setErroDeFormato('')
    setCep(limpo)
  }

  let resposta: React.ReactNode = null
  if (consulta.isFetching) resposta = <p>Consultando o CEP…</p>
  else if (consulta.isError) {
    resposta = (
      <p className="erro">
        {consulta.error instanceof CepNaoExiste
          ? 'Esse CEP não existe. Confira os números.'
          : `${consulta.error.message} Tente de novo em instantes.`}
      </p>
    )
  } else if (consulta.data) {
    const { cidade, uf } = consulta.data
    const prazo = prazoPara(uf, new Date())
    resposta = prazo ? (
      <p>
        Para <strong>{cidade} ({uf})</strong>, um pacote enviado agora chega até{' '}
        <strong>{descreverDia(prazo.chegaEm, new Date())}</strong>.{' '}
        {prazo.dias === 1 ? 'É 1 dia útil.' : `São ${prazo.dias} dias úteis.`}
      </p>
    ) : (
      <p className="erro">Ainda não entregamos em {cidade}.</p>
    )
  }

  return (
    <section className="prazo" aria-labelledby={`${id}-titulo`}>
      <h2 id={`${id}-titulo`}>Quanto tempo leva para chegar?</h2>
      <p>Para envios a partir do nosso centro em Cajamar (SP). O CEP é consultado no ViaCEP.</p>
      <form onSubmit={consultar} noValidate>
        <label htmlFor={`${id}-cep`}>CEP de entrega</label>
        <div className="linha">
          <input
            id={`${id}-cep`}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
            value={digitado}
            aria-invalid={erroDeFormato ? true : undefined}
            aria-describedby={erroDeFormato ? `${id}-erro` : undefined}
            onChange={(e) => setDigitado(e.target.value)}
          />
          <button className="botao">Ver prazo</button>
        </div>
        {erroDeFormato && (
          <p id={`${id}-erro`} className="erro">
            {erroDeFormato}
          </p>
        )}
      </form>
      <div aria-live="polite">{resposta}</div>
    </section>
  )
}
