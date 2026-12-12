import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const fornadas = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/fornadas" }),
  schema: z.object({
    exemplo: z.boolean(),
    titulo: z.string(),
    slug: z.string(),
    link: z.string(),
    texto: z.string(),
    imagemCavalete: z.string(),
    inicio: z.string(),
    fim: z.string(),
    produtos: z.array(z.object({ id: z.string(), quantidade: z.number(), nome: z.string(), preco: z.string() })),
  }),
});

export const collections = { fornadas };
