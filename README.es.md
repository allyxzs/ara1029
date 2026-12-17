# ARA 1029 — Laboratorio de Suelo

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="72" alt="ARA 1029 logo">

> Una bancada de muestras para decisiones de manejo: compara escenarios antes de comprometer el campo.

## Qué hace

- Simula **materia orgánica y humedad mes a mes** para hasta 6 escenarios de manejo (cobertura, compost, intensidad de labranza, riego).
- Curvas lado a lado con valores finales y deltas; señala el mejor escenario para la materia orgánica.
- Bancada editable en el navegador: controles y tarjetas de escenario se ejecutan de nuevo vía la API local.
- Interfaz trilingüe (inglés por defecto, portugués, español) con preferencia guardada.

## Demo determinista

![Interfaz](assets/print.png)

Salida de la demo (real, de `./bin/ara{n} demo`):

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

## Gráfico generado por el código

![grafico](assets/grafico.svg)

## Cómo ejecutar

Abre la interfaz (inglés por defecto; selector EN/PT/ES, preferencia guardada):

```sh
make serve        # http://127.0.0.1:10290
```

Línea de comando:

```sh
./bin/ara1029 demo
./bin/ara1029 simular exemplo/cenarios-exemplo.json
./bin/ara1029 grafico assets/grafico.svg
./bin/ara1029 --version
```

Escrito en TypeScript (Node 22+ con type stripping, solo biblioteca estándar). Entrada de ejemplo (`exemplo/cenarios-exemplo.json`):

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

| Endpoint | Descripción |
|---|---|
| `GET /api/health` | Vida + agente/puerto |
| `GET /api/demo` | Simulación de la demo (tres escenarios) |
| `POST /api/simular` | Simula los escenarios JSON anteriores |

## Pruebas

```sh
make check
```

`make check` ejecuta la suite completa (incluidas las comprobaciones trilingües: diccionarios EN/PT/ES con claves idénticas, selector + preferencia guardada y los tres README), regenera el gráfico y lo compara byte a byte, y ejecuta la demo y el comando principal con el ejemplo. Funciona sin conexión, solo biblioteca estándar.

## Privacidad

Se ejecuta solo en `127.0.0.1:10290`. Sin red externa, sin CDN, sin telemetría, sin cuenta. Tus datos nunca salen de esta máquina; la demo usa datos ficticios fijos y una fecha de referencia fija.

## Límites honestos

Modelo de cribado simplificado, con coeficientes fijos: los suelos reales responden a textura, clima, cultivo e historia de formas que esta bancada no captura. Úsalo para comparar direcciones y planificar ensayos — no para prometer rendimientos, créditos de carbono ni dosis de fertilizante. Confirma con análisis de laboratorio y asesoría agronómica local.

## Licencia

MIT © 2026 allyxzs — see [LICENSE](LICENSE).
