import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import dotenv from "dotenv";
import mysql from "mysql2/promise";
dotenv.config({ path: process.env.ENV_FILE || ".env", quiet: true });
const database = "conecta_egresso_teste_" + Date.now();
const original = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  ssl: {
    ca: await readFile(process.env.DB_SSL_CA || new URL("../certs/ca.pem", import.meta.url), "utf8"),
    rejectUnauthorized: true,
  },
};
process.env.DB_NAME = database;
process.env.JWT_SECRET = randomBytes(48).toString("hex");
test("Fluxo completo e isolamento de contas em banco temporário", async (t) => {
  const admin = await mysql.createConnection({
    ...original,
    multipleStatements: true,
  });
  let server,
    pool,
    criado = false;
  try {
    await admin.query("CREATE DATABASE " + database);
    criado = true;
    let sql = await readFile(
      new URL("../../database/conecta_egresso.sql", import.meta.url),
      "utf8",
    );
    sql = sql
      .replace(/CREATE DATABASE IF NOT EXISTS conecta_egresso;/, "")
      .replace("USE conecta_egresso;", "USE " + database + ";");
    await admin.query(sql);
    pool = (await import("../src/config/database.js")).default;
    const app = (await import("../src/app.js")).default;
    server = app.listen(0, "127.0.0.1");
    await new Promise((r) => server.once("listening", r));
    const base = "http://127.0.0.1:" + server.address().port + "/api";
    async function api(
      path,
      { method = "GET", token, body, status = 200 } = {},
    ) {
      const r = await fetch(base + path, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const d = await r.json();
      assert.equal(
        r.status,
        status,
        method + " " + path + ": " + JSON.stringify(d),
      );
      return d;
    }
    async function conta(nome, tipo) {
      const email = nome + "@teste.local",
        senha = "TesteSeguro123!";
      await api("/auth/cadastro", {
        method: "POST",
        body: { nome, email, senha, tipo_usuario: tipo },
        status: 201,
      });
      return api("/auth/login", { method: "POST", body: { email, senha } });
    }
    const eg = await conta("Egresso", "EGRESSO"),
      eg2 = await conta("OutroEgresso", "EGRESSO"),
      em = await conta("Empresa", "EMPRESA"),
      em2 = await conta("OutraEmpresa", "EMPRESA");
    await t.test("Cadastro seguro e login", async () => {
      await pool.execute("INSERT INTO usuarios (nome,email,senha,tipo_usuario) VALUES ('Legado','legado@teste.local','1234a','EGRESSO')");
      await api('/auth/login',{method:'POST',body:{email:'legado@teste.local',senha:'errada'},status:401});
      await api('/auth/login',{method:'POST',body:{email:'legado@teste.local',senha:'1234a'}});
      const [legado] = await pool.execute("SELECT senha FROM usuarios WHERE email='legado@teste.local'");
      assert.match(legado[0].senha,/^\$2/);
      const [rows] = await pool.query("SELECT senha FROM usuarios WHERE id=?", [
        eg.usuario.id,
      ]);
      assert.match(rows[0].senha, /^\$2/);
      await api("/auth/login", {
        method: "POST",
        body: { email: eg.usuario.email, senha: "errada" },
        status: 401,
      });
      await api("/auth/cadastro", {
        method: "POST",
        body: {
          nome: "Intruso",
          email: "admin@teste.local",
          senha: "TesteSeguro123!",
          tipo_usuario: "ADM",
        },
        status: 400,
      });
      await api("/auth/cadastro", {
        method: "POST",
        body: {
          nome: "Duplicado",
          email: eg.usuario.email,
          senha: "TesteSeguro123!",
          tipo_usuario: "EGRESSO",
        },
        status: 409,
      });
    });
    await t.test("Perfis, qualificações e experiências", async () => {
      await api("/egressos/" + eg.usuario.id, {
        method: "PUT",
        token: eg.token,
        body: {
          nome: "Egresso atualizado",
          formacao: "Técnico em Administração",
          cidade: "São Paulo",
        },
      });
      const p = await api("/egressos/" + eg.usuario.id, { token: eg.token });
      assert.equal(p.nome, "Egresso atualizado");
      await api("/egressos/" + eg.usuario.id, {
        token: eg2.token,
        status: 403,
      });
      await api("/empresas/" + em.usuario.id, {
        method: "PUT",
        token: em.token,
        body: {
          nome: "Empresa",
          nome_empresa: "Empresa Teste",
          cidade: "São Paulo",
        },
      });
      const q = await api("/qualificacoes", {
        method: "POST",
        token: eg.token,
        body: { instituicao: "ETEC", curso: "Administração" },
        status: 201,
      });
      await api("/qualificacoes/" + q.id, {
        method: "PUT", token: eg2.token,
        body: { instituicao: "ETEC", curso: "Curso alterado" }, status: 404,
      });
      await api("/qualificacoes/" + q.id, {
        method: "PUT", token: eg.token,
        body: { instituicao: "ETEC", curso: "Curso alterado" },
      });
      assert.equal((await api("/qualificacoes", { token: eg.token }))[0].curso, "Curso alterado");
      await api("/qualificacoes/" + q.id, {
        method: "DELETE",
        token: eg2.token,
        status: 404,
      });
      await api("/qualificacoes/" + q.id, {
        method: "DELETE",
        token: eg.token,
      });
      await api("/experiencias", {
        method: "POST",
        token: eg.token,
        body: {
          empresa: "ABC",
          cargo: "Assistente",
          data_inicio: "2024-01-01",
        },
        status: 201,
      });
      await api("/experiencias", {
        method: "POST",
        token: eg.token,
        body: {
          empresa: "ABC",
          cargo: "Assistente",
          data_inicio: "2025-01-01",
          data_conclusao: "2024-01-01",
        },
        status: 400,
      });
    });
    const vaga = {
      titulo: "Assistente Administrativo",
      descricao: "Organizar documentos e apoiar a equipe.",
      cidade: "São Paulo",
      estado: "SP",
      salario: 2800,
    };
    const v = await api("/vagas", {
      method: "POST",
      token: em.token,
      body: { ...vaga, usuario_id: em2.usuario.id },
      status: 201,
    });
    await t.test("Vagas pertencem à empresa autenticada", async () => {
      const minhas = await api("/vagas/empresa/" + em.usuario.id, {
        token: em.token,
      });
      assert.ok(minhas.some((x) => x.id === v.id));
      await api("/vagas", { method: "POST", body: vaga, status: 401 });
      await api("/vagas", {
        method: "POST",
        token: eg.token,
        body: vaga,
        status: 403,
      });
      await api("/vagas/" + v.id, {
        method: "PUT",
        token: em2.token,
        body: vaga,
        status: 404,
      });
      await api("/vagas/" + v.id, {
        method: "PUT",
        token: em.token,
        body: { ...vaga, salario: 3000 },
      });
      await api("/vagas/" + v.id, {
        method: "PUT",
        token: em.token,
        body: { ...vaga, salario: -1 },
        status: 400,
      });
    });
    const c = await api("/candidaturas", {
      method: "POST",
      token: eg.token,
      body: {
        vaga_id: v.id,
        usuario_id: eg2.usuario.id,
        curriculo: "https://example.com/curriculo.pdf",
      },
      status: 201,
    });
    await t.test("Candidaturas, duplicidade e privacidade", async () => {
      await api("/candidaturas", {
        method: "POST",
        token: eg.token,
        body: { vaga_id: v.id },
        status: 409,
      });
      const minhas = await api("/candidaturas/egresso/" + eg.usuario.id, {
        token: eg.token,
      });
      assert.equal(minhas[0].id, c.id);
      await api("/candidaturas/egresso/" + eg.usuario.id, {
        token: eg2.token,
        status: 403,
      });
      const perfil = await api("/candidaturas/" + c.id + "/perfil", {
        token: em.token,
      });
      assert.equal(perfil.nome, "Egresso atualizado");
      assert.equal(perfil.experiencias.length, 1);
      assert.equal(perfil.cpf, undefined);
      await api("/candidaturas/" + c.id + "/perfil", {
        token: em2.token,
        status: 404,
      });
      await api("/candidaturas/" + c.id + "/status", {
        method: "PATCH",
        token: em2.token,
        body: { status: "ACEITA" },
        status: 404,
      });
      await api("/candidaturas/" + c.id + "/status", {
        method: "PATCH",
        token: eg.token,
        body: { status: "ACEITA" },
        status: 403,
      });
      await api("/candidaturas/" + c.id + "/status", {
        method: "PATCH",
        token: em.token,
        body: { status: "INVALIDO" },
        status: 400,
      });
      await api("/candidaturas/" + c.id + "/status", {
        method: "PATCH",
        token: em.token,
        body: { status: "ENTREVISTA" },
      });
      assert.equal(
        (
          await api("/candidaturas/egresso/" + eg.usuario.id, {
            token: eg.token,
          })
        )[0].status,
        "ENTREVISTA",
      );
      await api("/candidaturas", {
        method: "POST",
        token: eg2.token,
        body: { vaga_id: v.id, curriculo: "javascript:alert(1)" },
        status: 400,
      });
    });
    await t.test("Vaga inativa não aceita novas candidaturas", async () => {
      await api("/vagas/" + v.id + "/status", {
        method: "PATCH",
        token: em.token,
        body: { status: "INATIVA" },
      });
      assert.ok(!(await api("/vagas")).some((x) => x.id === v.id));
      await api("/candidaturas", {
        method: "POST",
        token: eg2.token,
        body: { vaga_id: v.id },
        status: 404,
      });
      await api("/vagas/" + v.id, { status: 404 });
      assert.ok(
        (
          await api("/candidaturas/egresso/" + eg.usuario.id, {
            token: eg.token,
          })
        ).some((x) => x.id === c.id),
      );
    });
  } finally {
    if (server) await new Promise((r) => server.close(r));
    if (pool) await pool.end();
    if (criado && /^conecta_egresso_teste_\d+$/.test(database))
      await admin.query("DROP DATABASE " + database);
    await admin.end();
  }
});
