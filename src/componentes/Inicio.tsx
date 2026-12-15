import { useId, useState } from 'react'
import { CODIGOS_DE_EXEMPLO, FORMATO_DO_CODIGO, limparCodigo } from '../api/rastreio'
import { irPara } from '../rota'
import { Prazo } from './Prazo'

const DESCRICAO: Record<string, string> = {
  TJ48210001: 'A caminho',
  TJ48210002: 'Com o entregador',
  TJ48210003: 'Ninguém em casa',
  TJ48210004: 'Atrasado',
  TJ48210005: 'Entregue',
}

export function Inicio() {
  const id = useId()
  const [digitado, setDigitado] = useState('')
  const [erro, setErro] = useState('')

  function rastrear(evento: React.FormEvent) {
    evento.preventDefault()
    const codigo = limparCodigo(digitado)
    if (!FORMATO_DO_CODIGO.test(codigo)) {
      setErro('O código tem TJ e mais 8 números, como TJ48210001.')
      return
    }
    irPara(codigo)
  }

  return (
    <main className="inicio">
      <p className="marca">Trajeto</p>
      <h1 tabIndex={-1}>Onde está a sua encomenda?</h1>
      <p className="intro">
        Explicamos cada passo da entrega em palavras simples e mostramos o caminho no mapa.
      </p>

      <form className="busca" onSubmit={rastrear} noValidate>
        <label htmlFor={`${id}-codigo`}>Código de rastreio</label>
        <div className="linha">
          <input
            id={`${id}-codigo`}
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="TJ48210001"
            value={digitado}
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? `${id}-erro` : undefined}
            onChange={(e) => setDigitado(e.target.value)}
          />
          <button className="botao">Rastrear</button>
        </div>
        {erro && (
          <p id={`${id}-erro`} className="erro">
            {erro}
          </p>
        )}
      </form>

      <section className="exemplos" aria-labelledby={`${id}-exemplos`}>
        <h2 id={`${id}-exemplos`}>Ou veja um exemplo</h2>
        <ul>
          {CODIGOS_DE_EXEMPLO.map((codigo) => (
            <li key={codigo}>
              <a href={`#/${codigo}`}>
                <span className="codigo">{codigo}</span>
                {DESCRICAO[codigo]}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <Prazo />

      <footer>
        Projeto de demonstração. A Trajeto não existe, e os pacotes de exemplo são inventados. O
        mapa é do OpenStreetMap.
      </footer>
    </main>
  )
}
