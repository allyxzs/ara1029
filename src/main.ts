#!/usr/bin/env node
// ARA 1029 Soil Laboratory — CLI + local server (127.0.0.1:10290).
import { readFileSync, writeFileSync } from "node:fs";
import { entradaDemo, simular, validar } from "./nucleo.ts";
import type { Resultado } from "./nucleo.ts";
import { graficoSvg } from "./grafico.ts";
import { criarServidor, PORTA_PADRAO, VERSAO } from "./servidor.ts";

const RESUMOS: Record<string, string> = {
  en: "Soil Laboratory demo (fictional bench, fixed reference): best scenario",
  pt: "Demo do Laboratório de Solo (bancada fictícia, referência fixa): melhor cenário",
  es: "Demo del Laboratorio de Suelo (bancada ficticia, referencia fija): mejor escenario",
};

function imprimir(res: Resultado, lang: string): void {
  console.log(`${RESUMOS[lang] ?? RESUMOS.en} ${res.bestCode}`);
  console.log(JSON.stringify(res, null, 2));
}

function main(argv: string[]): number {
  let lang = "en";
  const args: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--lang" && argv[i + 1]) { lang = argv[++i]; }
    else args.push(argv[i]);
  }
  const [cmd, arg] = args;
  try {
    switch (cmd) {
      case "--version": case "version":
        console.log(`ara1029 ${VERSAO}`); return 0;
      case "demo":
        imprimir(simular(entradaDemo()), lang); return 0;
      case "simular": {
        if (!arg) { console.error("usage: ara1029 simular <file.json>"); return 2; }
        imprimir(simular(validar(JSON.parse(readFileSync(arg, "utf8")))), lang); return 0;
      }
      case "grafico": {
        const out = arg ?? "assets/grafico.svg";
        writeFileSync(out, graficoSvg());
        console.log(`grafico: ${out}`); return 0;
      }
      case "serve":
        criarServidor().listen(PORTA_PADRAO, "127.0.0.1", () =>
          console.log(`ARA 1029 Soil Laboratory at http://127.0.0.1:${PORTA_PADRAO}`));
        return 0;
      default:
        console.error("usage: ara1029 demo|simular <file.json>|grafico [path]|serve [--version] [--lang en|pt|es]");
        return 2;
    }
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
