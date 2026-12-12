export const prerender = false;
import type { APIRoute } from "astro";
import { obterPool } from "../../server/db.mjs";
import { vender } from "../../server/stock.mjs";

export const POST: APIRoute = async ({ request }) => {
  const dados = await ler(request);
  const resultado = await vender(obterPool(), dados);
  return Response.redirect(new URL(resultado.ok ? "/fornadas/?venda=ok" : "/fornadas/?venda=sem-stock", request.url), 303);
};

async function ler(request: Request) {
  const tipo = request.headers.get("content-type") || "";
  if (tipo.includes("application/json")) return await request.json();
  const form = await request.formData();
  return { fornada: String(form.get("fornada") || ""), produto: String(form.get("produto") || ""), quantidade: Number(form.get("quantidade") || 1) };
}
