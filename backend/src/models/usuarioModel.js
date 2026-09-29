import pool from "../config/database.js";
export async function protegerSenha(id, hash) {
  await pool.execute('UPDATE usuarios SET senha=? WHERE id=?', [hash,id]);
}
export async function buscarPorEmail(email) {
  const [rows] = await pool.execute("SELECT * FROM usuarios WHERE email=?", [
    email,
  ]);
  return rows[0];
}
export async function criarUsuario({ nome, email, senha, tipo_usuario }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.execute(
      "INSERT INTO usuarios (nome,email,senha,tipo_usuario) VALUES (?,?,?,?)",
      [nome, email, senha, tipo_usuario],
    );
    if (tipo_usuario === "EGRESSO")
      await conn.execute("INSERT INTO egressos (usuario_id) VALUES (?)", [
        r.insertId,
      ]);
    else
      await conn.execute(
        "INSERT INTO empresas (usuario_id,nome_empresa) VALUES (?,?)",
        [r.insertId, nome],
      );
    await conn.commit();
    return r.insertId;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}
