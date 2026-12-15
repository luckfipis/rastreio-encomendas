import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, http } from 'msw'
import { beforeEach, expect, it, vi } from 'vitest'
import { App, criarCliente } from './App'
import { servidor } from './api/servidor-de-teste'

// O Leaflet precisa de um navegador de verdade. Aqui, o mapa vira só um aviso.
vi.mock('./componentes/Mapa', () => ({
  Mapa: ({ parada }: { parada: number }) => <div>Mapa na parada {parada}</div>,
}))

beforeEach(() => {
  history.replaceState(null, '', '/')
})

const abrir = () => render(<App cliente={criarCliente()} />)
const titulo = () => screen.findByRole('heading', { level: 1 })

it('rastreia pelo código digitado, mesmo com espaços e minúsculas', async () => {
  abrir()
  await userEvent.type(screen.getByLabelText('Código de rastreio'), 'tj 4821 0001')
  await userEvent.click(screen.getByRole('button', { name: 'Rastrear' }))

  expect(location.hash).toBe('#/TJ48210001')
  expect(await screen.findByRole('heading', { name: /^Chega/ })).toHaveFocus()
  expect(screen.getByText('Mapa na parada 1')).toBeInTheDocument()
  expect(screen.getByText(/A transportadora escreve: “Objeto em trânsito/)).toBeInTheDocument()
})

it('avisa o formato antes de consultar', async () => {
  abrir()
  await userEvent.type(screen.getByLabelText('Código de rastreio'), 'AB123')
  await userEvent.click(screen.getByRole('button', { name: 'Rastrear' }))

  expect(screen.getByLabelText('Código de rastreio')).toHaveAccessibleDescription(
    /TJ e mais 8 números/,
  )
  expect(location.hash).toBe('')
})

it('diz o que fazer quando ninguém estava em casa', async () => {
  location.hash = '/TJ48210003'
  abrir()
  expect(await screen.findByRole('heading', { name: 'Ninguém estava em casa' })).toBeInTheDocument()
  expect(screen.getByText(/nova tentativa no próximo dia útil/)).toBeInTheDocument()
})

it('código que não existe', async () => {
  location.hash = '/TJ99999999'
  abrir()
  expect(await screen.findByRole('heading', { name: 'Não encontramos o código TJ99999999' }))
  await userEvent.click(screen.getByRole('button', { name: 'Rastrear outro código' }))
  expect(await titulo()).toHaveTextContent('Onde está a sua encomenda?')
})

it('deixa tentar de novo quando a consulta falha', async () => {
  servidor.use(
    http.get('*/api/rastreio/:arquivo', () => new HttpResponse(null, { status: 503 }), {
      once: true,
    }),
  )
  location.hash = '/TJ48210005'
  render(<App cliente={criarCliente()} />)

  // Uma falha é repetida sozinha antes de desistir; aqui, a segunda tentativa já dá certo.
  const entregue = await screen.findByRole('heading', { name: /^Entregue/ }, { timeout: 3000 })
  expect(entregue).toBeInTheDocument()
})

it('mostra o erro e o botão quando o servidor continua fora do ar', async () => {
  servidor.use(http.get('*/api/rastreio/:arquivo', () => new HttpResponse(null, { status: 503 })))
  const cliente = criarCliente()
  cliente.setDefaultOptions({ queries: { retry: false } })
  location.hash = '/TJ48210005'
  render(<App cliente={cliente} />)

  expect(await screen.findByRole('heading', { name: 'Não foi possível consultar agora' }))
  servidor.resetHandlers()
  await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
  expect(await screen.findByRole('heading', { name: /^Entregue/ })).toBeInTheDocument()
})

it('calcula o prazo pelo CEP', async () => {
  abrir()
  const cep = screen.getByLabelText('CEP de entrega')

  await userEvent.type(cep, '123')
  await userEvent.click(screen.getByRole('button', { name: 'Ver prazo' }))
  expect(cep).toHaveAccessibleDescription('O CEP tem 8 números.')

  await userEvent.clear(cep)
  await userEvent.type(cep, '99999-999')
  await userEvent.click(screen.getByRole('button', { name: 'Ver prazo' }))
  expect(await screen.findByText('Esse CEP não existe. Confira os números.')).toBeInTheDocument()

  await userEvent.clear(cep)
  await userEvent.type(cep, '69005-000')
  await userEvent.click(screen.getByRole('button', { name: 'Ver prazo' }))
  expect(await screen.findByText(/São 6 dias úteis/)).toBeInTheDocument()
  expect(screen.getByText('Manaus (AM)')).toBeInTheDocument()
})
