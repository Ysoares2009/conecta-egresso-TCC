import { buscarCandidato } from "../models/candidatoModel.js";
import { id, erro } from "../utils/validacao.js";
export async function getCandidato(req, res) {
  const perfil = await buscarCandidato(id(req.params.id), req.usuario.id);
  if (!perfil) throw erro(404, "Candidato não encontrado para esta empresa.");
  res.json(perfil);
}
