export const prerender = false;
import type { APIRoute } from "astro";
import { obterPool } from "../../server/db.mjs";
import { listarStock } from "../../server/stock.mjs";

export const GET: APIRoute = async ({ url }) => {
  const fornada = url.searchParams.get("fornada");
  let linhas = await listarStock(obterPool());
  if (fornada) linhas = linhas.filter((l) => l.fornada === fornada);
  return new Response(JSON.stringify({ exemplo: true, linhas }), {
    headers: { "content-type": "application/json; charset=utf-8", "x-robots-tag": "noindex" },
  });
};
