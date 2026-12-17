import { simular, entradaDemo } from "./nucleo.ts";

// Deterministic SVG: organic-matter curves of the three demo scenarios.
export function graficoSvg(): string {
  const res = simular(entradaDemo());
  const colors = ["#ffb03c", "#a6e22e", "#ff7a5c"];
  const W = 760, H = 420, P = 56;
  let mn = Infinity, mx = -Infinity;
  for (const s of res.series) for (const p of s.points) {
    mn = Math.min(mn, p.organicMatterPct); mx = Math.max(mx, p.organicMatterPct);
  }
  const X = (i: number, n: number) => (P + i * (W - 2 * P) / (n - 1)).toFixed(1);
  const Y = (v: number) => (H - 56 - (v - mn) / (mx - mn) * (H - 140)).toFixed(1);
  const lines = res.series.map((s, i) =>
    `<polyline fill="none" stroke="${colors[i]}" stroke-width="4" stroke-linejoin="round" points="` +
    s.points.map((p, j) => `${X(j, s.points.length)},${Y(p.organicMatterPct)}`).join(" ") + `"/>`).join("\n");
  const legend = res.series.map((s, i) =>
    `<text x="${P + i * 210}" y="${H - 18}" fill="${colors[i]}" font-family="sans-serif" font-size="18">${s.code} ${s.finalOrganicMatterPct}%</text>`).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Organic matter curves">
<rect width="${W}" height="${H}" rx="24" fill="#0b0f14"/>
<text x="${P}" y="48" fill="#eef4f8" font-family="sans-serif" font-size="25" font-weight="700">ARA 1029 · Soil Laboratory — organic matter (%)</text>
${lines}
${legend}
</svg>
`;
}
