import { test } from "node:test";
import assert from "node:assert/strict";
import { id, numero, data, texto, email } from "../src/utils/validacao.js";

test("IDs rejeitam coerções de booleanos, arrays e números inválidos", () => {
  for (const valor of [true, false, [], [1], {}, "", " ", "1e2", -1, 0, 1.5])
    assert.throws(() => id(valor), { status: 400 });
  assert.equal(id("12"), 12);
});
test("Valores numéricos preservam zero e rejeitam entrada inválida", () => {
  assert.equal(numero("0", "Salário", 100), 0);
  assert.equal(numero("10.50", "Salário", 100), 10.5);
  assert.equal(numero("", "Salário", 100), null);
  for (const valor of [true, [], [1], " ", "Infinity", "1e2", -1, 101])
    assert.throws(() => numero(valor, "Salário", 100), { status: 400 });
  assert.throws(() => numero("1.5", "Idade", 100, true), { status: 400 });
});
test("Datas respeitam o calendário e campos obrigatórios são validados", () => {
  assert.equal(data("2024-02-29"), "2024-02-29");
  assert.throws(() => data("2025-02-29"), { status: 400 });
  assert.throws(() => texto("  ", "Nome", 100, true), { status: 400 });
  assert.equal(email(" Pessoa@Exemplo.com "), "pessoa@exemplo.com");
  assert.throws(() => email("invalido"), { status: 400 });
});
