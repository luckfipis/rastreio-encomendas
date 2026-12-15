import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { FalhaNaConsulta } from './api/rastreio'
import { Inicio } from './componentes/Inicio'
import { PaginaDoRastreio } from './componentes/PaginaDoRastreio'
import { useCodigoDoEndereco } from './rota'

export const criarCliente = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // Só vale repetir falha de conexão. Código ou CEP inexistente não melhora tentando de novo.
        retry: (tentativas, erro) => erro instanceof FalhaNaConsulta && tentativas < 2,
        staleTime: 60_000,
      },
    },
  })

export function App({ cliente }: { cliente?: QueryClient }) {
  const [clientePadrao] = useState(criarCliente)
  const codigo = useCodigoDoEndereco()
  const anterior = useRef(codigo)

  // Ao trocar de tela, volta ao topo e avisa o leitor de tela pelo título.
  useEffect(() => {
    if (anterior.current === codigo) return
    anterior.current = codigo
    document.documentElement.scrollTop = 0
    document.querySelector('h1')?.focus({ preventScroll: true })
  })

  return (
    <QueryClientProvider client={cliente ?? clientePadrao}>
      {codigo ? <PaginaDoRastreio key={codigo} codigo={codigo} /> : <Inicio />}
    </QueryClientProvider>
  )
}
