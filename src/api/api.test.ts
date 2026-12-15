import { HttpResponse, http } from 'msw'
import { describe, expect, it } from 'vitest'
import { CepNaoExiste, buscarCep } from './cep'
import {
  CODIGOS_DE_EXEMPLO,
  CodigoNaoEncontrado,
  FORMATO_DO_CODIGO,
  FalhaNaConsulta,
  buscarRastreio,
  limparCodigo,
} from './rastreio'
import { servidor } from './servidor-de-teste'

const agora = new Date(2026, 11, 15, 10)

describe('rastreio', () => {
  it('converte horas relativas em datas, do mais antigo para o mais novo', async () => {
    const rastreio = await buscarRastreio('TJ48210001', undefined, agora)
    expect(rastreio.previsao).toEqual(new Date(2026, 11, 16))
    expect(rastreio.eventos[0]).toMatchObject({ tipo: 'postado', quando: new Date(2026, 11, 14, 4) })
    expect(rastreio.eventos.at(-1)?.tipo).toBe('triagem')
  })

  it('todos os exemplos existem e são válidos', async () => {
    for (const codigo of CODIGOS_DE_EXEMPLO) {
      expect(codigo).toMatch(FORMATO_DO_CODIGO)
      await expect(buscarRastreio(codigo)).resolves.toMatchObject({ codigo })
    }
  })

  it('código que não existe', async () => {
    await expect(buscarRastreio('TJ99999999')).rejects.toBeInstanceOf(CodigoNaoEncontrado)
  })

  it('servidor que devolve página no lugar do arquivo', async () => {
    servidor.use(http.get('*/api/rastreio/:arquivo', () => HttpResponse.html('<!doctype html>')))
    await expect(buscarRastreio('TJ48210001')).rejects.toBeInstanceOf(CodigoNaoEncontrado)
  })

  it('servidor fora do ar e resposta estragada', async () => {
    servidor.use(http.get('*/api/rastreio/:arquivo', () => new HttpResponse(null, { status: 503 })))
    await expect(buscarRastreio('TJ48210001')).rejects.toBeInstanceOf(FalhaNaConsulta)

    servidor.use(http.get('*/api/rastreio/:arquivo', () => HttpResponse.json({ eventos: [] })))
    await expect(buscarRastreio('TJ48210001')).rejects.toBeInstanceOf(FalhaNaConsulta)
  })

  it('sem internet', async () => {
    servidor.use(http.get('*/api/rastreio/:arquivo', () => HttpResponse.error()))
    await expect(buscarRastreio('TJ48210001')).rejects.toThrow('Sem conexão')
  })

  it('limpa o código colado', () => {
    expect(limparCodigo(' tj 4821-0001 ')).toBe('TJ48210001')
  })
})

describe('CEP', () => {
  it('devolve cidade e estado', async () => {
    await expect(buscarCep('01001000')).resolves.toEqual({ cidade: 'São Paulo', uf: 'SP' })
  })

  it('CEP com 8 números que não existe e CEP mal digitado', async () => {
    await expect(buscarCep('99999999')).rejects.toBeInstanceOf(CepNaoExiste)
    await expect(buscarCep('123')).rejects.toBeInstanceOf(CepNaoExiste)
  })

  it('ViaCEP fora do ar', async () => {
    servidor.use(http.get('https://viacep.com.br/ws/:cep/json/', () => HttpResponse.error()))
    await expect(buscarCep('01001000')).rejects.toBeInstanceOf(FalhaNaConsulta)
  })
})
