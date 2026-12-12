import mysql from "mysql2/promise";
import fs from "node:fs";
import path from "node:path";

export function lerEnv() {
  const ficheiro = path.resolve(".env");
  if (!fs.existsSync(ficheiro)) return;
  for (const linha of fs.readFileSync(ficheiro, "utf8").split("\n")) {
    const t = linha.trim();
    if (!t || t.startsWith("#") || !t.includes("=")) continue;
    const i = t.indexOf("=");
    const chave = t.slice(0, i).trim();
    let valor = t.slice(i + 1).trim();
    if ((valor.startsWith('"') && valor.endsWith('"')) || (valor.startsWith("'") && valor.endsWith("'"))) {
      valor = valor.slice(1, -1);
    }
    if (process.env[chave] === undefined) process.env[chave] = valor;
  }
}

let pool;

export function obterPool() {
  lerEnv();
  if (!process.env.DATABASE_URL) {
    throw new Error("Falta DATABASE_URL no ficheiro .env");
  }
  if (!pool) {
    const extra = "allowPublicKeyRetrieval=true";
    const url = process.env.DATABASE_URL + (process.env.DATABASE_URL.includes("?") ? "&" : "?") + extra;
    pool = mysql.createPool(url);
  }
  return pool;
}
