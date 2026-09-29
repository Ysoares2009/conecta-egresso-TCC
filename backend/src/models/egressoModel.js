import pool from "../config/database.js";

export async function buscarEgressoPorUsuarioId(usuarioId) {
  const [rows] = await pool.execute(
    `SELECT
      u.id AS usuario_id,
      u.nome,
      u.email,
      e.id AS egresso_id,
      e.cpf,
      e.telefone,
      e.cidade,
      e.estado,
      e.data_nasc,
      e.genero,
      e.descricao,
      e.formacao
    FROM usuarios u
    INNER JOIN egressos e ON e.usuario_id = u.id
    WHERE u.id = ?`,
    [usuarioId],
  );

  return rows[0];
}
