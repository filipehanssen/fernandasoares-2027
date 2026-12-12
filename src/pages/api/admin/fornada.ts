export const prerender = false;
import type { APIRoute } from "astro";
import { obterPool } from "../../../server/db.mjs";
import { gravarFornada } from "../../../server/fornadas.mjs";
import { lerCookie, sessaoValida } from "../../../server/auth.mjs";

export const POST: APIRoute = async ({ request }) => {
  const pool = obterPool();
  const sessao = await sessaoValida(pool, lerCookie(request.headers.get("cookie"), "fs_sess"));
  if (!sessao) return Response.redirect(new URL("/admin?erro=sessao", request.url), 303);
  const form = await request.formData();
  if (String(form.get("csrf") || "") !== sessao.csrf) {
    return Response.redirect(new URL("/admin?erro=csrf", request.url), 303);
  }
  const produtos = String(form.get("produtos") || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [id, quantidade, nome] = l.split("|");
      return { id: id.trim(), quantidade: Number(quantidade), nome: (nome || id).trim(), preco: "0,00 €" };
    });
  gravarFornada({
    exemplo: true,
    titulo: String(form.get("titulo") || ""),
    slug: String(form.get("slug") || ""),
    link: "/fornadas/" + String(form.get("slug") || "") + "/",
    texto: String(form.get("texto") || ""),
    imagemCavalete: String(form.get("imagem") || "/mapa/cena-placa-natal.webp"),
    inicio: String(form.get("inicio") || ""),
    fim: String(form.get("fim") || ""),
    produtos,
  });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const p of produtos) {
      await conn.query(
        `INSERT INTO stock (fornada, produto, quantidade_inicial, vendidas, reservadas, exemplo)
         VALUES (?, ?, ?, 0, 0, 1)
         ON DUPLICATE KEY UPDATE quantidade_inicial = quantidade_inicial`,
        [String(form.get("slug")), p.id, p.quantidade],
      );
    }
    await conn.commit();
  } finally {
    conn.release();
  }
  return Response.redirect(new URL("/admin?separador=fornada&gravado=1", request.url), 303);
};
