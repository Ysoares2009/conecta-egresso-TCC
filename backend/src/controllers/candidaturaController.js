import {
  criarCandidatura,
  listarCandidaturasPorEgresso,
  listarCandidaturasPorEmpresa,
  alterarStatusCandidatura,
} from "../models/candidaturaModel.js";
import { id, texto, erro } from "../utils/validacao.js";
export async function postCandidatura(req, res) {
  const curriculo = texto(req.body.curriculo, "Link do currículo", 255);
  if (curriculo) {
    let url;
    try {
      url = new URL(curriculo);
    } catch {
      throw erro(400, "Informe um link válido para o currículo.");
    }
    if (!["http:", "https:"].includes(url.protocol))
      throw erro(
        400,
        "O link do currículo deve começar com https:// ou http://.",
      );
  }
  const candidaturaId = await criarCandidatura({
    usuario_id: req.usuario.id,
    vaga_id: id(req.body.vaga_id),
    curriculo,
  });
  res
    .status(201)
    .json({ id: candidaturaId, message: "Candidatura realizada com sucesso." });
}
export async function getCandidaturasPorEgresso(req, res) {
  res.json(await listarCandidaturasPorEgresso(req.usuario.id));
}
export async function getCandidaturasPorEmpresa(req, res) {
  res.json(await listarCandidaturasPorEmpresa(req.usuario.id));
}
export async function patchStatusCandidatura(req, res) {
  if (
    !["EM_ANALISE", "ENTREVISTA", "ACEITA", "RECUSADA"].includes(
      req.body.status,
    )
  )
    throw erro(400, "Status inválido.");
  await alterarStatusCandidatura(id(req.params.id), req.body.status);
  res.json({ message: "Status da candidatura atualizado com sucesso." });
}
