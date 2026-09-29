import pool from "../config/database.js";

export async function listarVagas() {
  const [rows] = await pool.execute(`
    SELECT
      v.id,
      v.titulo,
      v.descricao,
      v.salario,
      v.cidade,
      v.estado,
      v.tipo_contrato,
      v.jornada,
      v.nivel,
      v.escolaridade,
      v.qualificacao,
      v.idade_minima,
      v.beneficios,
      v.data_publicacao,
      v.status,
      e.id AS empresa_id,
      e.nome_empresa
    FROM vagas v
    INNER JOIN empresas e ON e.id = v.empresa_id
    WHERE v.status = 'ATIVA'
    ORDER BY v.data_publicacao DESC
  `);

  return rows;
}

export async function buscarVagaPorId(id) {
  const [rows] = await pool.execute(
    `
    SELECT
      v.id,
      v.titulo,
      v.descricao,
      v.salario,
      v.cidade,
      v.estado,
      v.tipo_contrato,
      v.jornada,
      v.nivel,
      v.escolaridade,
      v.qualificacao,
      v.idade_minima,
      v.beneficios,
      v.data_publicacao,
      v.status,
      e.id AS empresa_id,
      e.nome_empresa
    FROM vagas v
    INNER JOIN empresas e ON e.id = v.empresa_id
    WHERE v.id = ?
  `,
    [id],
  );

  return rows[0];
}

export async function criarVaga(dados) {
  const {
    usuario_id,
    titulo,
    descricao,
    salario,
    cidade,
    estado,
    tipo_contrato,
    jornada,
    nivel,
    escolaridade,
    qualificacao,
    idade_minima,
    beneficios,
  } = dados;

  // Descobre o ID da empresa através do usuário logado
  const [empresas] = await pool.execute(
    "SELECT id FROM empresas WHERE usuario_id = ?",
    [usuario_id],
  );

  if (empresas.length === 0) {
    throw new Error("Empresa não encontrada para este usuário.");
  }

  const empresaId = empresas[0].id;

  const [resultado] = await pool.execute(
    `INSERT INTO vagas (
      empresa_id,
      titulo,
      descricao,
      salario,
      cidade,
      estado,
      tipo_contrato,
      jornada,
      nivel,
      escolaridade,
      qualificacao,
      idade_minima,
      beneficios
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      empresaId,
      titulo,
      descricao,
      salario ?? null,
      cidade,
      estado,
      tipo_contrato,
      jornada,
      nivel,
      escolaridade,
      qualificacao,
      idade_minima || null,
      beneficios,
    ],
  );

  return resultado.insertId;
}

export async function atualizarVaga(id, dados) {
  const {
    titulo,
    descricao,
    salario,
    cidade,
    estado,
    tipo_contrato,
    jornada,
    nivel,
    escolaridade,
    qualificacao,
    idade_minima,
    beneficios,
  } = dados;

  const [resultado] = await pool.execute(
    `UPDATE vagas
     SET
       titulo = ?,
       descricao = ?,
       salario = ?,
       cidade = ?,
       estado = ?,
       tipo_contrato = ?,
       jornada = ?,
       nivel = ?,
       escolaridade = ?,
       qualificacao = ?,
       idade_minima = ?,
       beneficios = ?
     WHERE id = ?`,
    [
      titulo,
      descricao,
      salario ?? null,
      cidade,
      estado,
      tipo_contrato,
      jornada,
      nivel,
      escolaridade,
      qualificacao,
      idade_minima || null,
      beneficios,
      id,
    ],
  );

  return resultado.affectedRows;
}

export async function alterarStatusVaga(id, status) {
  const [resultado] = await pool.execute(
    `UPDATE vagas
     SET status = ?
     WHERE id = ?`,
    [status, id],
  );

  return resultado.affectedRows;
}

export async function listarVagasPorEmpresa(usuarioId) {
  const [rows] = await pool.execute(
    "SELECT v.*, e.nome_empresa, (SELECT COUNT(*) FROM candidaturas c WHERE c.vaga_id=v.id) AS total_candidatos FROM vagas v JOIN empresas e ON e.id=v.empresa_id WHERE e.usuario_id=? ORDER BY v.data_publicacao DESC",
    [usuarioId],
  );
  return rows;
}
