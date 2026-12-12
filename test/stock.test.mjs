import test from "node:test";
import assert from "node:assert/strict";
import { lerEnv, obterPool } from "../src/server/db.mjs";
import { vender, acertarStock, reservarTransferencia, listarStock } from "../src/server/stock.mjs";

lerEnv();

test("venda e acerto de exemplo", async (t) => {
  if (!process.env.DATABASE_URL) {
    t.skip("sem DATABASE_URL");
    return;
  }
  const pool = obterPool();
  const fornada = "teste-" + Date.now();
  const produto = "EXEMPLO-TESTE";
  await pool.query(
    "INSERT INTO stock (fornada, produto, quantidade_inicial, vendidas, reservadas, exemplo) VALUES (?, ?, 1, 0, 0, 1)",
    [fornada, produto],
  );
  const [a, b] = await Promise.all([
    vender(pool, { fornada, produto, quantidade: 1 }),
    vender(pool, { fornada, produto, quantidade: 1 }),
  ]);
  const oks = [a, b].filter((r) => r.ok).length;
  assert.equal(oks, 1);
  const acerto = await acertarStock(pool, { fornada, produto, delta: 2, nota: "teste" });
  assert.equal(acerto.ok, true);
  assert.equal(acerto.vendidas, 1);
  const reserva = await reservarTransferencia(pool, { fornada, produto, quantidade: 1 });
  assert.equal(reserva.ok, true);
  await pool.query("UPDATE reservas SET expira_em = DATE_SUB(NOW(), INTERVAL 1 MINUTE) WHERE id = ?", [reserva.id]);
  const linhas = await listarStock(pool);
  const linha = linhas.find((l) => l.fornada === fornada);
  assert.equal(linha.reservadas, 0);
  assert.equal(linha.vendidas, 1);
  await pool.query("DELETE FROM vendas WHERE fornada = ?", [fornada]);
  await pool.query("DELETE FROM reservas WHERE fornada = ?", [fornada]);
  await pool.query("DELETE FROM acertos WHERE fornada = ?", [fornada]);
  await pool.query("DELETE FROM stock WHERE fornada = ?", [fornada]);
});
