import fs from "node:fs";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import mysql from "mysql2/promise";
import * as OTPAuth from "otpauth";
import { criarHashSenha, hashCodigo } from "../src/server/auth.mjs";
import { lerEnv } from "../src/server/db.mjs";

function escreverEnv(url, segredo) {
  if (fs.existsSync(".env")) return;
  fs.writeFileSync(".env", `DATABASE_URL=${url}\nSESSION_SECRET=${segredo}\n`, { mode: 0o600 });
}

const palavra = crypto.randomBytes(18).toString("base64url");
const segredoSessao = crypto.randomBytes(32).toString("hex");
const dbNome = "fernanda_stock";
const dbUser = "fernanda";
const dbPass = crypto.randomBytes(18).toString("base64url");

lerEnv();
if (!process.env.DATABASE_URL) {
  const pass = dbPass.replace(/'/g, "");
  const sql = [
    `CREATE DATABASE IF NOT EXISTS \`${dbNome}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
    `CREATE USER IF NOT EXISTS '${dbUser}'@'127.0.0.1' IDENTIFIED BY '${pass}';`,
    `GRANT ALL PRIVILEGES ON \`${dbNome}\`.* TO '${dbUser}'@'127.0.0.1';`,
  ].join("\n");
  if (process.env.MYSQL_ADMIN_URL) {
    const admin = await mysql.createConnection(process.env.MYSQL_ADMIN_URL);
    for (const frase of sql.split(";").map((s) => s.trim()).filter(Boolean)) await admin.query(frase);
    await admin.end();
  } else {
    execFileSync("sudo", ["mysql", "--socket=/var/run/mysqld/mysqld.sock"], { input: sql });
  }
  escreverEnv(`mysql://${dbUser}:${encodeURIComponent(dbPass)}@127.0.0.1:3306/${dbNome}`, segredoSessao);
  lerEnv();
}

const conn = await mysql.createConnection(process.env.DATABASE_URL + (process.env.DATABASE_URL.includes("?") ? "&" : "?") + "allowPublicKeyRetrieval=true");
const schema = fs.readFileSync(new URL("../sql/schema.sql", import.meta.url), "utf8");
for (const frase of schema.split(";").map((s) => s.trim()).filter(Boolean)) {
  await conn.query(frase);
}

const [contas] = await conn.query("SELECT id FROM admin_conta WHERE id = 1");
fs.mkdirSync("segredos", { recursive: true });
if (!contas[0]) {
  const totp = new OTPAuth.Secret({ size: 20 });
  await conn.query("INSERT INTO admin_conta (id, password_hash, totp_secret) VALUES (1, ?, ?)", [
    criarHashSenha(palavra),
    totp.base32,
  ]);
  const codigos = Array.from({ length: 10 }, () => crypto.randomBytes(4).toString("hex").toUpperCase());
  for (const c of codigos) {
    await conn.query("INSERT INTO codigos_recuperacao (codigo_hash) VALUES (?)", [hashCodigo(c)]);
  }
  const uri = new OTPAuth.TOTP({
    issuer: "Fernanda Soares",
    label: "admin",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: totp,
  }).toString();
  fs.writeFileSync(
    "segredos/LEIA-UMA-VEZ.txt",
    [
      "Guarda isto no gestor de palavras-passe e numa cópia em papel no atelier.",
      "Não envies por e-mail nem guardes no Drive.",
      "Apaga este ficheiro depois de copiar.",
      "",
      "Palavra-passe: " + palavra,
      "Endereço da app autenticadora: " + uri,
      "Códigos de recuperação:",
      ...codigos.map((c) => "- " + c),
      "",
    ].join("\n"),
    { mode: 0o600 },
  );
  console.log("Conta de administração criada. Os códigos ficaram em segredos/LEIA-UMA-VEZ.txt");
} else {
  console.log("A conta de administração já existia. Não foram gerados códigos novos.");
}

const [stock] = await conn.query("SELECT COUNT(*) AS n FROM stock");
if (stock[0].n === 0) {
  const fornadas = fs.readdirSync("src/content/fornadas").filter((f) => f.endsWith(".json"));
  for (const f of fornadas) {
    const dados = JSON.parse(fs.readFileSync("src/content/fornadas/" + f, "utf8"));
    for (const p of dados.produtos) {
      await conn.query(
        "INSERT INTO stock (fornada, produto, quantidade_inicial, vendidas, reservadas, exemplo) VALUES (?, ?, ?, 0, 0, 1)",
        [dados.slug, p.id, p.quantidade],
      );
    }
  }
  console.log("Stock de exemplo carregado.");
}
await conn.end();
console.log("Base pronta.");
