import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { entradaDemo, simular, validar } from "../src/nucleo.ts";
import { graficoSvg } from "../src/grafico.ts";
import { paginaHtml } from "../src/pagina.ts";
import { criarServidor } from "../src/servidor.ts";

test("demo: regenerative wins, intensive loses organic matter", () => {
  const res = simular(entradaDemo());
  assert.equal(res.bestCode, "regenerative");
  const by = Object.fromEntries(res.series.map((s) => [s.code, s]));
  assert.ok(by.regenerative.deltaOrganicMatterPct > 0);
  assert.ok(by.intensive.deltaOrganicMatterPct < 0);
  assert.equal(by.current.points.length, 37);
});

test("validation rejects out-of-range input", () => {
  assert.throws(() => validar({ ...entradaDemo(), months: 999 }));
  assert.throws(() => validar({ ...entradaDemo(), scenarios: [] }));
  assert.throws(() => validar(null));
});

test("chart is deterministic", () => {
  assert.equal(graficoSvg(), graficoSvg());
  assert.match(graficoSvg(), /regenerative/);
});

test("trilingual page: selector, saved preference, identical keys", () => {
  for (const s of ['data-lang="en"', 'data-lang="pt"', 'data-lang="es"', "localStorage",
                   "Soil Laboratory", "Laboratório de Solo", "Laboratorio de Suelo"]) {
    assert.ok(paginaHtml.includes(s), `page missing ${s}`);
  }
  const m = paginaHtml.match(/const I18N = ([\s\S]*?);\nconst KEY/);
  assert.ok(m);
  const dicts = JSON.parse(m[1]) as Record<string, Record<string, string>>;
  assert.deepEqual(Object.keys(dicts).sort(), ["en", "es", "pt"]);
  for (const lg of ["pt", "es"]) {
    assert.deepEqual(Object.keys(dicts[lg]).sort(), Object.keys(dicts.en).sort());
    for (const v of Object.values(dicts[lg])) assert.ok(v.length > 0);
  }
  for (const f of ["README.md", "README.pt-BR.md", "README.es.md"]) {
    const text = readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
    for (const link of ["README.md", "README.pt-BR.md", "README.es.md"]) {
      assert.ok(text.includes(link), `${f} missing link ${link}`);
    }
  }
});

test("API health/demo/simular on an ephemeral port", async () => {
  const server = criarServidor();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const addr = server.address();
    assert.ok(addr && typeof addr === "object");
    const base = `http://127.0.0.1:${addr.port}`;
    const health = await (await fetch(`${base}/api/health`)).json() as Record<string, unknown>;
    assert.equal(health.agente, "ara1029");
    assert.equal(health.porta, 10290);
    const demo = await (await fetch(`${base}/api/demo`)).json() as { bestCode: string };
    assert.equal(demo.bestCode, "regenerative");
    const post = await fetch(`${base}/api/simular`, { method: "POST",
      headers: { "content-type": "application/json" }, body: JSON.stringify(entradaDemo()) });
    assert.equal(post.status, 200);
  } finally {
    server.close();
  }
});
