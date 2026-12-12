import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware(async (_context, next) => {
  const resposta = await next();
  const headers = new Headers(resposta.headers);
  headers.set("X-Robots-Tag", "noindex");
  return new Response(resposta.body, { status: resposta.status, statusText: resposta.statusText, headers });
});
