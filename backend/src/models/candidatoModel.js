import pool from "../config/database.js";
export async function buscarCandidato(candidaturaId, empresaUsuarioId) {
  const [rows] = await pool.execute(
    "SELECT u.nome,u.email,eg.id,eg.telefone,eg.cidade,eg.estado,eg.descricao,eg.formacao FROM candidaturas c JOIN vagas v ON v.id=c.vaga_id JOIN empresas em ON em.id=v.empresa_id JOIN egressos eg ON eg.id=c.egresso_id JOIN usuarios u ON u.id=eg.usuario_id WHERE c.id=? AND em.usuario_id=?",
    [candidaturaId, empresaUsuarioId],
  );
  if (!rows[0]) return null;
  const perfil = rows[0];
  const [qualificacoes] = await pool.execute(
    "SELECT instituicao,curso,descricao,data_conclusao FROM qualificacoes WHERE egresso_id=? ORDER BY id DESC",
    [perfil.id],
  );
  const [experiencias] = await pool.execute(
    "SELECT empresa,cargo,descricao,data_inicio,data_conclusao FROM experiencias WHERE egresso_id=? ORDER BY id DESC",
    [perfil.id],
  );
  delete perfil.id;
  return { ...perfil, qualificacoes, experiencias };
}
