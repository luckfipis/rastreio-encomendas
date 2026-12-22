# Trajeto: rastreio de encomendas

Rastreio que **traduz os status da transportadora para palavras simples**, diz o que fazer quando algo dá errado e mostra a rota no mapa.

[Abrir o site](https://luckfipis.github.io/rastreio-encomendas/)

![Rastreio de um pacote que não foi entregue porque não havia ninguém em casa. Ao lado, o mapa com a rota.](docs/rastreio.png)

## O problema

Quem acompanha uma entrega lê frases como "Objeto em trânsito - por favor aguarde" e não sabe se está tudo bem. Trabalho com logística e vejo essas dúvidas de perto.

Aqui, cada status vira uma frase clara, e a frase original continua aparecendo embaixo:

| A transportadora escreve | O site explica |
|---|---|
| Objeto em trânsito - por favor aguarde | Saiu de Cajamar em um caminhão, a caminho de Curitiba. |
| Objeto não entregue - destinatário ausente | O entregador passou e não havia ninguém para receber. Haverá uma nova tentativa no próximo dia útil. |
| Atraso no fluxo operacional | A viagem atrasou no centro de Salvador. Você não precisa fazer nada. |

No topo, uma frase responde o que mais importa: "Chega amanhã", "Atrasado 2 dias", "Entregue ontem, às 16:21".

Também dá para calcular quanto tempo um envio leva para chegar, a partir do CEP.

## As APIs

- **Rastreio:** a Trajeto não existe, então o rastreio vem de arquivos JSON no próprio site (`public/api/rastreio`). O site faz as requisições como faria com uma API de verdade. Os horários vêm em horas relativas, para os exemplos nunca ficarem velhos.
- **CEP:** o [ViaCEP](https://viacep.com.br) é consultado de verdade.
- **Mapa:** Leaflet com o mapa do OpenStreetMap.

Cada falha tem uma mensagem própria:

| Situação | O que a pessoa vê |
|---|---|
| Código em formato errado | Avisa antes de consultar |
| Código que não existe | "Não encontramos o código", sem repetir a consulta |
| Servidor fora do ar | Tenta de novo sozinho, depois mostra "Tentar de novo" |
| CEP que não existe | O ViaCEP responde `200` com `"erro"`, e o site trata isso |
| ViaCEP demorando | Desiste depois de 8 segundos e explica |

## Escolhas

- **TanStack Query** para as consultas. Ele guarda o resultado, cancela a consulta quando a pessoa sai da página e repete só as falhas de conexão.
- **Regras separadas da tela.** `src/dominio` recebe a hora como parâmetro, então os testes conferem "hoje", "amanhã" e fins de semana sem depender do relógio.
- **Testes com MSW.** As requisições são interceptadas nos testes com as mesmas respostas do site, além das falhas que não dá para provocar à mão.
- **O código fica no endereço** (`#/TJ48210001`), para poder mandar o link para alguém.

## Limites

O prazo por CEP usa valores de exemplo. Ele pula fins de semana e feriados nacionais de data fixa, mas não os que mudam de data, como a Sexta-feira Santa, nem os locais.

## Como rodar

```bash
npm install
npm run dev
npm test
```

Códigos de exemplo: de `TJ48210001` até `TJ48210005`.

Feito com React, TypeScript, Vite, TanStack Query, Leaflet, Vitest e MSW. Desenvolvido com ajuda de IA (Claude Code).
