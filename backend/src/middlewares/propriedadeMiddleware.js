import pool from "../config/database.js";
import { id, erro } from "../utils/validacao.js";
export async function donaDaVaga(req, res, next) {
  const [rows] = await pool.execute(
    "SELECT v.id FROM vagas v JOIN empresas e ON e.id=v.empresa_id WHERE v.id=? AND e.usuario_id=?",
    [id(req.params.id), req.usuario.id],
  );
  if (!rows.length) throw erro(404, "Vaga não encontrada para esta empresa.");
  next();
}
export async function donaDaCandidatura(req, res, next) {
  const [rows] = await pool.execute(
    "SELECT c.id FROM candidaturas c JOIN vagas v ON v.id=c.vaga_id JOIN empresas e ON e.id=v.empresa_id WHERE c.id=? AND e.usuario_id=?",
    [id(req.params.id), req.usuario.id],
  );
  if (!rows.length)
    throw erro(404, "Candidatura não encontrada para esta empresa.");
  next();
}
