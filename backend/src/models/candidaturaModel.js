import pool from "../config/database.js";

export async function criarCandidatura(dados) {
  const { usuario_id, vaga_id, curriculo } = dados;

  // Encontra o egresso através do usuário logado
  const [egressos] = await pool.execute(
    "SELECT id FROM egressos WHERE usuario_id = ?",
    [usuario_id],
  );

  if (egressos.length === 0) {
    throw Object.assign(new Error("Perfil de egresso não encontrado."), {
      status: 404,
    });
  }

  const egressoId = egressos[0].id;

  // A leitura com bloqueio impede desativação entre a verificação e a gravação.
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [vagas] = await conn.execute(
      "SELECT id FROM vagas WHERE id=? AND status='ATIVA' FOR UPDATE",
      [vaga_id],
    );
    if (!vagas.length)
      throw Object.assign(new Error("Vaga não encontrada ou está inativa."), {
        status: 404,
      });
    const [resultado] = await conn.execute(
      "INSERT INTO candidaturas (vaga_id,egresso_id,curriculo) VALUES (?,?,?)",
      [vaga_id, egressoId, curriculo || null],
    );
    await conn.commit();
    return resultado.insertId;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function listarCandidaturasPorEgresso(usuarioId) {
  const [candidaturas] = await pool.execute(
    `SELECT
      c.id,
      c.status,
      c.data_candidatura,
      c.curriculo,
      v.id AS vaga_id,
      v.titulo,
      v.descricao AS vaga_descricao,
      v.salario,
      v.jornada,
      v.beneficios,
      e.nome_empresa
    FROM candidaturas c
    INNER JOIN egressos eg ON c.egresso_id = eg.id
    INNER JOIN vagas v ON c.vaga_id = v.id
    INNER JOIN empresas e ON v.empresa_id = e.id
    WHERE eg.usuario_id = ?
    ORDER BY c.data_candidatura DESC`,
    [usuarioId],
  );

  return candidaturas;
}

export async function listarCandidaturasPorEmpresa(usuarioId) {
  const [candidaturas] = await pool.execute(
    `SELECT
      c.id,
      c.status,
      c.data_candidatura,
      c.curriculo,
      v.id AS vaga_id,
      v.titulo,
      u.id AS egresso_usuario_id,
      u.nome AS nome_egresso,
      u.email AS email_egresso,
      eg.telefone,
      eg.cidade,
      eg.estado,
      eg.formacao
    FROM candidaturas c
    INNER JOIN vagas v ON c.vaga_id = v.id
    INNER JOIN empresas em ON v.empresa_id = em.id
    INNER JOIN egressos eg ON c.egresso_id = eg.id
    INNER JOIN usuarios u ON eg.usuario_id = u.id
    WHERE em.usuario_id = ?
    ORDER BY c.data_candidatura DESC`,
    [usuarioId],
  );

  return candidaturas;
}

export async function alterarStatusCandidatura(id, status) {
  const [resultado] = await pool.execute(
    `UPDATE candidaturas
     SET status = ?
     WHERE id = ?`,
    [status, id],
  );

  return resultado.affectedRows;
}
