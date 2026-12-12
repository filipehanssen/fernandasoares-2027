import fs from "node:fs";
import path from "node:path";

const PASTA = path.resolve("src/content/fornadas");

export function lerFornadas() {
  if (!fs.existsSync(PASTA)) return [];
  return fs
    .readdirSync(PASTA)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(PASTA, f), "utf8")));
}

export function escolherAtiva(fornadas, hoje) {
  const dia = hoje || new Date().toISOString().slice(0, 10);
  const ativas = fornadas.filter((f) => f.inicio <= dia && dia <= f.fim);
  ativas.sort((a, b) => (a.inicio < b.inicio ? 1 : -1));
  return ativas[0] || null;
}

export function gravarFornada(dados) {
  if (!/^[a-z0-9-]+$/.test(dados.slug)) throw new Error("slug");
  const ficheiro = path.join(PASTA, dados.slug + ".json");
  fs.writeFileSync(ficheiro, JSON.stringify(dados, null, 2) + "\n");
}
