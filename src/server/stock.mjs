import crypto from "node:crypto";

export function disponivel(linha) {
  return linha.quantidade_inicial - linha.vendidas - linha.reservadas;
}

export async function expirarReservas(conn) {
  const [rows] = await conn.query(
    "SELECT id, fornada, produto, quantidade FROM reservas WHERE estado = 'pendente' AND expira_em <= NOW() FOR UPDATE",
  );
  for (const r of rows) {
    await conn.query(
      "UPDATE stock SET reservadas = GREATEST(reservadas - ?, 0) WHERE fornada = ? AND produto = ?",
      [r.quantidade, r.fornada, r.produto],
    );
    await conn.query("UPDATE reservas SET estado = 'expirada' WHERE id = ?", [r.id]);
  }
  return rows.length;
}

async function comTransacao(pool, fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const resultado = await fn(conn);
    await conn.commit();
    return resultado;
  } catch (erro) {
    await conn.rollback();
    throw erro;
  } finally {
    conn.release();
  }
}

export async function listarStock(pool) {
  return comTransacao(pool, async (conn) => {
    await expirarReservas(conn);
    const [linhas] = await conn.query(
      "SELECT fornada, produto, quantidade_inicial, vendidas, reservadas, exemplo FROM stock ORDER BY fornada, produto",
    );
    return linhas.map((l) => ({ ...l, disponivel: disponivel(l) }));
  });
}

export async function vender(pool, { fornada, produto, quantidade }) {
  const q = Number(quantidade);
  if (!Number.isInteger(q) || q < 1) return { ok: false, erro: "quantidade" };
  return comTransacao(pool, async (conn) => {
    await expirarReservas(conn);
    const [upd] = await conn.query(
      `UPDATE stock
          SET vendidas = vendidas + ?
        WHERE fornada = ? AND produto = ?
          AND quantidade_inicial - vendidas - reservadas >= ?`,
      [q, fornada, produto, q],
    );
    if (upd.affectedRows !== 1) return { ok: false, erro: "sem-stock" };
    await conn.query(
      "INSERT INTO vendas (fornada, produto, quantidade, exemplo) SELECT ?, ?, ?, exemplo FROM stock WHERE fornada = ? AND produto = ?",
      [fornada, produto, q, fornada, produto],
    );
    return { ok: true };
  });
}

export async function reservarTransferencia(pool, { fornada, produto, quantidade }) {
  const q = Number(quantidade);
  if (!Number.isInteger(q) || q < 1) return { ok: false, erro: "quantidade" };
  const id = crypto.randomUUID();
  return comTransacao(pool, async (conn) => {
    await expirarReservas(conn);
    const [upd] = await conn.query(
      `UPDATE stock
          SET reservadas = reservadas + ?
        WHERE fornada = ? AND produto = ?
          AND quantidade_inicial - vendidas - reservadas >= ?`,
      [q, fornada, produto, q],
    );
    if (upd.affectedRows !== 1) return { ok: false, erro: "sem-stock" };
    await conn.query(
      `INSERT INTO reservas (id, fornada, produto, quantidade, expira_em, estado, exemplo)
       SELECT ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 24 HOUR), 'pendente', exemplo
         FROM stock WHERE fornada = ? AND produto = ?`,
      [id, fornada, produto, q, fornada, produto],
    );
    const [rows] = await conn.query("SELECT expira_em FROM reservas WHERE id = ?", [id]);
    return { ok: true, id, expiraEm: rows[0].expira_em };
  });
}

export async function confirmarReserva(pool, id) {
  return comTransacao(pool, async (conn) => {
    await expirarReservas(conn);
    const [rows] = await conn.query(
      "SELECT id, fornada, produto, quantidade, estado FROM reservas WHERE id = ? FOR UPDATE",
      [id],
    );
    const r = rows[0];
    if (!r || r.estado !== "pendente") return { ok: false, erro: "reserva" };
    const [upd] = await conn.query(
      `UPDATE stock
          SET reservadas = reservadas - ?, vendidas = vendidas + ?
        WHERE fornada = ? AND produto = ? AND reservadas >= ?`,
      [r.quantidade, r.quantidade, r.fornada, r.produto, r.quantidade],
    );
    if (upd.affectedRows !== 1) return { ok: false, erro: "stock" };
    await conn.query("UPDATE reservas SET estado = 'paga' WHERE id = ?", [id]);
    await conn.query(
      "INSERT INTO vendas (fornada, produto, quantidade, exemplo) SELECT ?, ?, ?, exemplo FROM stock WHERE fornada = ? AND produto = ?",
      [r.fornada, r.produto, r.quantidade, r.fornada, r.produto],
    );
    return { ok: true };
  });
}

export async function acertarStock(pool, { fornada, produto, delta, nota }) {
  const d = Number(delta);
  if (!Number.isInteger(d) || d === 0) return { ok: false, erro: "delta" };
  return comTransacao(pool, async (conn) => {
    const [antes] = await conn.query(
      "SELECT vendidas, quantidade_inicial, reservadas FROM stock WHERE fornada = ? AND produto = ? FOR UPDATE",
      [fornada, produto],
    );
    if (!antes[0]) return { ok: false, erro: "peca" };
    const [upd] = await conn.query(
      `UPDATE stock
          SET quantidade_inicial = quantidade_inicial + ?
        WHERE fornada = ? AND produto = ?
          AND quantidade_inicial + ? >= vendidas + reservadas`,
      [d, fornada, produto, d],
    );
    if (upd.affectedRows !== 1) return { ok: false, erro: "abaixo-das-vendas" };
    const [depois] = await conn.query(
      "SELECT vendidas FROM stock WHERE fornada = ? AND produto = ?",
      [fornada, produto],
    );
    if (depois[0].vendidas !== antes[0].vendidas) {
      throw new Error("acerto-alterou-vendas");
    }
    await conn.query(
      "INSERT INTO acertos (fornada, produto, delta, nota) VALUES (?, ?, ?, ?)",
      [fornada, produto, d, nota || "acerto"],
    );
    return { ok: true, vendidas: depois[0].vendidas };
  });
}
