import fs from "node:fs";
import { lerFornadas, escolherAtiva } from "../src/server/fornadas.mjs";

const ativa = escolherAtiva(lerFornadas());
fs.mkdirSync("src/generated", { recursive: true });
fs.writeFileSync(
  "src/generated/fornada-ativa.json",
  JSON.stringify({ geradoEm: new Date().toISOString(), ativa: ativa ? ativa.slug : null, aviso: ativa ? null : "próxima fornada em breve" }, null, 2) + "\n",
);
console.log(ativa ? ativa.slug : "próxima fornada em breve");
