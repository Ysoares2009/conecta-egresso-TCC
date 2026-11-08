import pool from "../config/database.js";
const tabelas = { EGRESSO: "egressos", EMPRESA: "empresas" };
export async function buscarPerfil(usuario) {
  const [rows] = await pool.execute(
    `SELECT p.*,u.nome,u.email FROM ${tabelas[usuario.tipo_usuario]} p JOIN usuarios u ON u.id=p.usuario_id WHERE p.usuario_id=?`,
    [usuario.id],
  );
  return rows[0];
}
export async function salvarPerfil(usuario, nome, campos) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute("UPDATE usuarios SET nome=? WHERE id=?", [
      nome,
      usuario.id,
    ]);
    await conn.execute(
      `UPDATE ${tabelas[usuario.tipo_usuario]} SET ${Object.keys(campos)
        .map((k) => k + "=?")
        .join(",")} WHERE usuario_id=?`,
      [...Object.values(campos), usuario.id],
    );
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}
const colecoes = {
  qualificacoes: ["instituicao", "curso", "descricao", "data_conclusao"],
  experiencias: [
    "empresa",
    "cargo",
    "descricao",
    "data_inicio",
    "data_conclusao",
  ],
};
export async function listarItens(tipo, usuarioId) {
  const [rows] = await pool.execute(
    `SELECT i.* FROM ${tipo} i JOIN egressos e ON e.id=i.egresso_id WHERE e.usuario_id=? ORDER BY i.id DESC`,
    [usuarioId],
  );
  return rows;
}
export async function criarItem(tipo, usuarioId, dados) {
  const campos = colecoes[tipo];
  const [r] = await pool.execute(
    `INSERT INTO ${tipo} (egresso_id,${campos.join(",")}) SELECT id,${campos.map(() => "?").join(",")} FROM egressos WHERE usuario_id=?`,
    [...campos.map((k) => dados[k]), usuarioId],
  );
  return r.insertId;
}
export async function excluirItem(tipo, usuarioId, id) {
  const [r] = await pool.execute(
    `DELETE i FROM ${tipo} i JOIN egressos e ON e.id=i.egresso_id WHERE i.id=? AND e.usuario_id=?`,
    [id, usuarioId],
  );
  return r.affectedRows;
}
export async function atualizarItem(tipo, usuarioId, id, dados) {
  const campos = colecoes[tipo];
  const [r] = await pool.execute(
    `UPDATE ${tipo} i JOIN egressos e ON e.id=i.egresso_id
     SET ${campos.map((campo) => `i.${campo}=?`).join(",")}
     WHERE i.id=? AND e.usuario_id=?`,
    [...campos.map((campo) => dados[campo]), id, usuarioId],
  );
  return r.affectedRows;
}
