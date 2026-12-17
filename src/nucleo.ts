// ARA 1029 Soil Laboratory — management scenario simulation core.
// Monthly screening model (stdlib only): organic matter gains from cover
// crops and compost, losses from tillage and mineralization; moisture
// relaxes toward a target set by organic matter and irrigation.

export interface Cenario {
  code: string;
  coverCrop: number;    // 0..1 share of the year with living cover
  compostTHa: number;   // tonnes/ha per year
  tillage: number;      // 0..1 intensity
  irrigationMm: number; // mm per month
}

export interface Entrada {
  initialOrganicMatterPct: number;
  initialMoisturePct: number;
  months: number;
  scenarios: Cenario[];
}

export interface Ponto { month: number; organicMatterPct: number; moisturePct: number; }
export interface Serie {
  code: string; points: Ponto[];
  finalOrganicMatterPct: number; finalMoisturePct: number; deltaOrganicMatterPct: number;
}
export interface Resultado { input: Entrada; series: Serie[]; bestCode: string; }

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const round2 = (v: number) => Math.round(v * 100) / 100;

function check(name: string, v: unknown, a: number, b: number): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v < a || v > b) {
    throw new Error(`${name} out of range [${a}, ${b}]: ${String(v)}`);
  }
  return v;
}

export function validar(raw: unknown): Entrada {
  if (typeof raw !== "object" || raw === null) throw new Error("input must be a JSON object");
  const o = raw as Record<string, unknown>;
  const months = check("months", o.months, 1, 120);
  if (!Array.isArray(o.scenarios) || o.scenarios.length === 0 || o.scenarios.length > 6) {
    throw new Error("scenarios must be an array of 1..6 items");
  }
  const scenarios = o.scenarios.map((s, i) => {
    if (typeof s !== "object" || s === null) throw new Error(`scenarios[${i}] must be an object`);
    const c = s as Record<string, unknown>;
    return {
      code: typeof c.code === "string" && c.code ? c.code : `scenario-${i + 1}`,
      coverCrop: check(`scenarios[${i}].coverCrop`, c.coverCrop, 0, 1),
      compostTHa: check(`scenarios[${i}].compostTHa`, c.compostTHa, 0, 40),
      tillage: check(`scenarios[${i}].tillage`, c.tillage, 0, 1),
      irrigationMm: check(`scenarios[${i}].irrigationMm`, c.irrigationMm, 0, 250),
    };
  });
  return {
    initialOrganicMatterPct: check("initialOrganicMatterPct", o.initialOrganicMatterPct, 0.1, 15),
    initialMoisturePct: check("initialMoisturePct", o.initialMoisturePct, 1, 60),
    months: Math.round(months),
    scenarios,
  };
}

export function simular(entrada: Entrada): Resultado {
  const series: Serie[] = entrada.scenarios.map((c) => {
    let om = entrada.initialOrganicMatterPct;
    let moisture = entrada.initialMoisturePct;
    const points: Ponto[] = [{ month: 0, organicMatterPct: round2(om), moisturePct: round2(moisture) }];
    for (let m = 1; m <= entrada.months; m++) {
      const seasonal = 1 + 0.25 * Math.sin((m % 12) / 12 * 2 * Math.PI);
      om += (c.coverCrop * 0.030 + c.compostTHa * 0.0045 - c.tillage * 0.042) / 1
        - om * 0.0035;
      om = clamp(om, 0.1, 15);
      const target = clamp(14 + om * 3.4 + c.irrigationMm * 0.07 + c.coverCrop * 3
        - c.tillage * 4, 4, 55) * seasonal;
      moisture += (target - moisture) * 0.28;
      moisture = clamp(moisture, 2, 60);
      points.push({ month: m, organicMatterPct: round2(om), moisturePct: round2(moisture) });
    }
    return {
      code: c.code, points,
      finalOrganicMatterPct: round2(om), finalMoisturePct: round2(moisture),
      deltaOrganicMatterPct: round2(om - entrada.initialOrganicMatterPct),
    };
  });
  const best = series.reduce((a, b) => (b.finalOrganicMatterPct > a.finalOrganicMatterPct ? b : a));
  return { input: entrada, series, bestCode: best.code };
}

export function entradaDemo(): Entrada {
  return {
    initialOrganicMatterPct: 2.1, initialMoisturePct: 22, months: 36,
    scenarios: [
      { code: "current", coverCrop: 0.25, compostTHa: 2, tillage: 0.55, irrigationMm: 30 },
      { code: "regenerative", coverCrop: 0.9, compostTHa: 10, tillage: 0.1, irrigationMm: 35 },
      { code: "intensive", coverCrop: 0.05, compostTHa: 0, tillage: 0.95, irrigationMm: 55 },
    ],
  };
}
