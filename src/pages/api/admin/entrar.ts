export const prerender = false;
import type { APIRoute } from "astro";
import { obterPool } from "../../../server/db.mjs";
import { entrar } from "../../../server/auth.mjs";

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const form = await request.formData();
  const resultado = await entrar(obterPool(), {
    password: String(form.get("password") || ""),
    codigo: String(form.get("codigo") || ""),
    ip: clientAddress || "local",
  });
  if (!resultado.ok) {
    return Response.redirect(new URL("/admin?erro=1", request.url), 303);
  }
  const seguro = new URL(request.url).protocol === "https:";
  return new Response(null, {
    status: 303,
    headers: {
      location: "/admin?separador=fornada",
      "set-cookie": `fs_sess=${resultado.sessao}; HttpOnly; Path=/; SameSite=Lax; Max-Age=28800${seguro ? "; Secure" : ""}`,
    },
  });
};
