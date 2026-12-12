import crypto from "node:crypto";
import * as OTPAuth from "otpauth";

export function hashCodigo(codigo) {
  return crypto.createHash("sha256").update(codigo.trim().toUpperCase()).digest("hex");
}

export async function bloqueado(pool, ip) {
  const [rows] = await pool.query("SELECT bloqueado_ate FROM tentativas WHERE ip = ?", [ip]);
  if (!rows[0] || !rows[0].bloqueado_ate) return false;
  return new Date(rows[0].bloqueado_ate).getTime() > Date.now();
}

export async function registarFalha(pool, ip) {
  await pool.query(
    `INSERT INTO tentativas (ip, falhas, bloqueado_ate) VALUES (?, 1, NULL)
     ON DUPLICATE KEY UPDATE
       falhas = falhas + 1,
       bloqueado_ate = IF(falhas + 1 >= 5, DATE_ADD(NOW(), INTERVAL 15 MINUTE), bloqueado_ate)`,
  );
}

export async function limparFalhas(pool, ip) {
  await pool.query("DELETE FROM tentativas WHERE ip = ?", [ip]);
}

export function codigoTotpValido(segredo, token) {
  const totp = new OTPAuth.TOTP({
    issuer: "Fernanda Soares",
    label: "admin",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(segredo),
  });
  return totp.validate({ token: String(token).replace(/\s/g, ""), window: 1 }) !== null;
}

export async function entrar(pool, { password, codigo, ip }) {
  if (await bloqueado(pool, ip)) return { ok: false, erro: "bloqueado" };
  const [contas] = await pool.query("SELECT password_hash, totp_secret FROM admin_conta WHERE id = 1");
  const conta = contas[0];
  if (!conta) return { ok: false, erro: "sem-conta" };
  const senhaOk = await verificarSenha(password, conta.password_hash);
  if (!senhaOk) {
    await registarFalha(pool, ip);
    return { ok: false, erro: "credenciais" };
  }
  const totpOk = codigoTotpValido(conta.totp_secret, codigo);
  let recuperacao = false;
  if (!totpOk) {
    const h = hashCodigo(codigo);
    const [codes] = await pool.query(
      "SELECT id FROM codigos_recuperacao WHERE codigo_hash = ? AND usado = 0 LIMIT 1",
      [h],
    );
    if (!codes[0]) {
      await registarFalha(pool, ip);
      return { ok: false, erro: "credenciais" };
    }
    await pool.query("UPDATE codigos_recuperacao SET usado = 1 WHERE id = ?", [codes[0].id]);
    recuperacao = true;
  }
  await limparFalhas(pool, ip);
  const id = crypto.randomBytes(32).toString("hex");
  const csrf = crypto.randomBytes(32).toString("hex");
  await pool.query(
    "INSERT INTO sessoes (id, csrf, expira_em) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 8 HOUR))",
    [id, csrf],
  );
  return { ok: true, sessao: id, csrf, recuperacao };
}

async function verificarSenha(password, hash) {
  const { scryptSync, timingSafeEqual } = crypto;
  const [alg, salt, key] = String(hash).split("$");
  if (alg !== "scrypt" || !salt || !key) return false;
  const calc = scryptSync(password, salt, 32).toString("hex");
  const a = Buffer.from(calc);
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function criarHashSenha(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, 32).toString("hex");
  return `scrypt$${salt}$${key}`;
}

export async function sessaoValida(pool, id) {
  if (!id) return null;
  const [rows] = await pool.query(
    "SELECT id, csrf FROM sessoes WHERE id = ? AND expira_em > NOW()",
    [id],
  );
  return rows[0] || null;
}

export function lerCookie(header, nome) {
  if (!header) return "";
  const partes = header.split(";").map((p) => p.trim());
  const alvo = partes.find((p) => p.startsWith(nome + "="));
  return alvo ? decodeURIComponent(alvo.slice(nome.length + 1)) : "";
}
