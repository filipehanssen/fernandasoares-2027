export const prerender = false;
import type { APIRoute } from "astro";
import { obterPool } from "../../server/db.mjs";
import { reservarTransferencia } from "../../server/stock.mjs";

export const POST: APIRoute = async ({ request }) => {
  const tipo = request.headers.get("content-type") || "";
  const dados = tipo.includes("application/json")
    ? await request.json()
    : Object.fromEntries(await request.formData());
  const resultado = await reservarTransferencia(obterPool(), {
    fornada: String(dados.fornada || ""),
    produto: String(dados.produto || ""),
    quantidade: Number(dados.quantidade || 1),
  });
  const q = resultado.ok ? "reserva=ok" : "reserva=sem-stock";
  return Response.redirect(new URL("/fornadas/?" + q, request.url), 303);
};
