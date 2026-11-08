export function erro(status, message) {
  return Object.assign(new Error(message), { status });
}
export function texto(value, campo, max = 255, obrigatorio = false) {
  if (value == null || value === "") {
    if (obrigatorio) throw erro(400, campo + " é obrigatório.");
    return null;
  }
  if (typeof value !== "string" || value.trim().length > max)
    throw erro(400, campo + " inválido.");
  const result = value.trim();
  if (obrigatorio && !result) throw erro(400, campo + " é obrigatório.");
  return result || null;
}
export function id(value) {
  if ((typeof value !== "number" && typeof value !== "string") ||
      (typeof value === "string" && !/^\d+$/.test(value)))
    throw erro(400, "ID inválido.");
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 1) throw erro(400, "ID inválido.");
  return n;
}
export function numero(value, campo, max, inteiro = false) {
  if (value == null || value === "") return null;
  if ((typeof value !== "number" && typeof value !== "string") ||
      (typeof value === "string" && !/^\d+(\.\d+)?$/.test(value)))
    throw erro(400, campo + " inválido.");
  const n = Number(value);
  if (
    !Number.isFinite(n) ||
    n < 0 ||
    n > max ||
    (inteiro && !Number.isInteger(n))
  )
    throw erro(400, campo + " inválido.");
  return n;
}
export function email(value) {
  const result = texto(value, "E-mail", 150, true).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result))
    throw erro(400, "E-mail inválido.");
  return result;
}
export function data(value) {
  if (!value) return null;
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    isNaN(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  )
    throw erro(400, "Data inválida.");
  return value;
}
