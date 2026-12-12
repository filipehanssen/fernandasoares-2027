export const prerender = false;
import type { APIRoute } from "astro";
import { obterPool } from "../../../server/db.mjs";
import { acertarStock, confirmarReserva } from "../../../server/stock.mjs";
import { lerCookie, sessaoValida } from "../../../server/auth.mjs";

export const POST: APIRoute = async ({ request }) => {
  const pool = obterPool();
  const sessao = await sessaoValida(pool, lerCookie(request.headers.get("cookie"), "fs_sess"));
  if (!sessao) return Response.redirect(new URL("/admin?erro=sessao", request.url), 303);
  const form = await request.formData();
  if (String(form.get("csrf") || "") !== sessao.csrf) {
    return Response.redirect(new URL("/admin?erro=csrf", request.url), 303);
  }
  if (form.get("reserva")) {
    await confirmarReserva(pool, String(form.get("reserva")));
  } else {
    await acertarStock(pool, {
      fornada: String(form.get("fornada") || ""),
      produto: String(form.get("produto") || ""),
      delta: Number(form.get("delta") || 0),
      nota: "acerto no painel",
    });
  }
  return Response.redirect(new URL("/admin?separador=stock", request.url), 303);
};
