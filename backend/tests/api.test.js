import { test } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import pool from "../src/config/database.js";

test("API valida requisições e bloqueia acesso sem consultar o banco", async () => {
  // Qualquer acesso acidental ao MySQL deve falhar, nunca alcançar o banco online.
  const originais = {};
  for (const metodo of ["execute", "query", "getConnection"]) {
    originais[metodo] = pool[metodo];
    pool[metodo] = () => { throw new Error("Acesso ao banco proibido neste teste"); };
  }
  const server = app.listen(0, "127.0.0.1");
  try {
    await new Promise((resolve) => server.once("listening", resolve));
    const base = `http://127.0.0.1:${server.address().port}/api`;
    for (const rota of [
      "/qualificacoes/1",
      "/experiencias/1",
    ]) {
      const resposta = await fetch(base + rota, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: "{}",
      });
      assert.equal(resposta.status, 401);
    }
    for (const rota of ["/auth/admin/resumo", "/auth/admin/usuarios"]) {
      const resposta = await fetch(base + rota);
      assert.equal(resposta.status, 401);
    }
    for (const body of [undefined, "[]", "null", "{"]) {
      const resposta = await fetch(base + "/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" }, body,
      });
      assert.equal(resposta.status, 400);
    }
    assert.equal((await fetch(base + "/inexistente")).status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    Object.assign(pool, originais);
    await pool.end();
  }
});
