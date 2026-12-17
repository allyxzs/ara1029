# ARA 1029 — Laboratório de Solo

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="72" alt="ARA 1029 logo">

> Uma bancada de amostras para decisões de manejo: compare cenários antes de comprometer o campo.

## O que faz

- Simula **matéria orgânica e umidade mês a mês** para até 6 cenários de manejo (cobertura, composto, intensidade de preparo, irrigação).
- Curvas lado a lado com valores finais e deltas; aponta o melhor cenário para matéria orgânica.
- Bancada editável no navegador: controles e cartões de cenário rodam de novo pela API local.
- Interface trilíngue (inglês padrão, português, espanhol) com preferência salva.

## Demo determinística

![Interface](assets/print.png)

Saída da demo (real, de `./bin/ara{n} demo`):

```text
Soil Laboratory demo (fictional bench, fixed reference): best scenario regenerative
{
  "input": {
    "initialOrganicMatterPct": 2.1,
    "initialMoisturePct": 22,
    "months": 36,
    "scenarios": [
      {
        "code": "current",
        "coverCrop": 0.25,
        "compostTHa": 2,
        "tillage": 0.55,
        "irrigationMm": 30
      },
      {
        "code": "regenerative",
        "coverCrop": 0.9,
        "compostTHa": 10,
        "tillage": 0.1,
        "irrigationMm": 35
      },
      {
        "code": "intensive",
        "coverCrop": 0.05,
        "compostTHa": 0,
        "tillage": 0.95,
        "irrigationMm": 55
      }
    ]
  },
  "series": [
    {
      "code": "current",
      "points": [
        {
          "month": 0,
          "organicMatterPct": 2.1,
          "moisturePct": 22
        },
        {
          "month": 1,
          "organicMatterPct": 2.09,
          "moisturePct": 22.69
        },
        {
… (568 more lines — full JSON: ./bin/ara1029 demo)
```

## Gráfico gerado pelo código

![grafico](assets/grafico.svg)

## Como rodar

Abra a interface (inglês por padrão; seletor EN/PT/ES, preferência salva):

```sh
make serve        # http://127.0.0.1:10290
```

Linha de comando:

```sh
./bin/ara1029 demo
./bin/ara1029 simular exemplo/cenarios-exemplo.json
./bin/ara1029 grafico assets/grafico.svg
./bin/ara1029 --version
```

Escrito em TypeScript (Node 22+ com type stripping, só biblioteca padrão). Entrada de exemplo (`exemplo/cenarios-exemplo.json`):

```json
{
  "initialOrganicMatterPct": 2.1,
  "initialMoisturePct": 22,
  "months": 36,
  "scenarios": [
    {
      "code": "current",
      "coverCrop": 0.25,
      "compostTHa": 2,
      "tillage": 0.55,
      "irrigationMm": 30
    },
    {
      "code": "regenerative",
      "coverCrop": 0.9,
      "compostTHa": 10,
      "tillage": 0.1,
      "irrigationMm": 35
    },
    {
      "code": "intensive",
      "coverCrop": 0.05,
      "compostTHa": 0,
      "tillage": 0.95,
      "irrigationMm": 55
    }
  ]
}
```

## API JSON local

| Endpoint | Descrição |
|---|---|
| `GET /api/health` | Vida + agente/porta |
| `GET /api/demo` | Simulação da demo (três cenários) |
| `POST /api/simular` | Simula os cenários JSON acima |

## Testes

```sh
make check
```

`make check` roda a suíte completa (incluindo as checagens trilíngues: dicionários EN/PT/ES com chaves idênticas, seletor + preferência salva e os três READMEs), regenera o gráfico e confere byte a byte, e roda a demo e o comando principal no exemplo. Funciona offline, só biblioteca padrão.

## Privacidade

Roda só em `127.0.0.1:10290`. Sem rede externa, sem CDN, sem telemetria, sem conta. Seus dados nunca saem desta máquina; a demo usa dados fictícios fixos e data de referência fixa.

## Limites honestos

Modelo de triagem simplificado, com coeficientes fixos: solos reais respondem a textura, clima, cultura e histórico de jeitos que esta bancada não captura. Use para comparar direções e planejar testes — não para prometer produtividade, créditos de carbono ou doses de adubo. Confirme com análise laboratorial e orientação agronômica local.

## Licença

MIT © 2026 allyxzs — see [LICENSE](LICENSE).
