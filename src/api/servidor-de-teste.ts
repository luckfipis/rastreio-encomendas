import { readFileSync } from 'node:fs'
import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'

/** Os arquivos de exemplo de verdade, servidos como no site. */
const rastreio = http.get('*/api/rastreio/:arquivo', ({ params }) => {
  try {
    const texto = readFileSync(`public/api/rastreio/${params.arquivo}`, 'utf8')
    return HttpResponse.json(JSON.parse(texto))
  } catch {
    return new HttpResponse(null, { status: 404 })
  }
})

const ENDERECOS: Record<string, object> = {
  '01001000': { localidade: 'São Paulo', uf: 'SP' },
  '69005000': { localidade: 'Manaus', uf: 'AM' },
}

const viaCep = http.get('https://viacep.com.br/ws/:cep/json/', ({ params }) => {
  const cep = String(params.cep)
  if (!/^\d{8}$/.test(cep)) return new HttpResponse(null, { status: 400 })
  return HttpResponse.json(ENDERECOS[cep] ?? { erro: 'true' })
})

export const servidor = setupServer(rastreio, viaCep)
