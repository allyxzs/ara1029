import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { entradaDemo, simular, validar } from "./nucleo.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 10290;
export const VERSAO = "1.0.0";

function json(res: ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data);
  res.writeHead(status, { "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body), "cache-control": "no-store" });
  res.end(body);
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = chunk as Buffer;
    total += buf.length;
    if (total > 1024 * 1024) throw new Error("request body too large");
    chunks.push(buf);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw new Error("body is not valid JSON"); }
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      if (url.pathname === "/" && req.method === "GET") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end(paginaHtml);
      } else if (url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara1029", porta: PORTA_PADRAO });
      } else if (url.pathname === "/api/demo") {
        json(res, 200, simular(entradaDemo()));
      } else if (url.pathname === "/api/simular" && req.method === "POST") {
        json(res, 200, simular(validar(await lerJson(req))));
      } else {
        json(res, 404, { error: "not found" });
      }
    } catch (err) {
      json(res, 400, { error: err instanceof Error ? err.message : String(err) });
    }
  });
}
