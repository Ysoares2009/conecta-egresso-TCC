import {
  listarVagas,
  buscarVagaPorId,
  criarVaga,
  atualizarVaga,
  alterarStatusVaga,
  listarVagasPorEmpresa,
} from "../models/vagaModel.js";
import { texto, numero, id, erro } from "../utils/validacao.js";
function dados(body) {
  const result = {};
  for (const [campo, max] of Object.entries({
    titulo: 150,
    descricao: 10000,
    cidade: 100,
    estado: 50,
    tipo_contrato: 50,
    jornada: 50,
    nivel: 50,
    escolaridade: 100,
    qualificacao: 10000,
    beneficios: 10000,
  }))
    result[campo] = texto(
      body[campo],
      campo,
      max,
      ["titulo", "descricao", "cidade", "estado"].includes(campo),
    );
  result.salario = numero(body.salario, "Salário", 99999999.99);
  result.idade_minima = numero(body.idade_minima, "Idade mínima", 100, true);
  return result;
}
export async function getVagas(req, res) {
  res.json(await listarVagas());
}
export async function getVaga(req, res) {
  const vaga = await buscarVagaPorId(id(req.params.id));
  if (!vaga || vaga.status !== "ATIVA")
    throw erro(404, "Vaga não encontrada ou inativa.");
  res.json(vaga);
}
export async function getVagasEmpresa(req, res) {
  res.json(await listarVagasPorEmpresa(req.usuario.id));
}
export async function postVaga(req, res) {
  const vagaId = await criarVaga({
    ...dados(req.body),
    usuario_id: req.usuario.id,
  });
  res.status(201).json({ id: vagaId, message: "Vaga publicada com sucesso." });
}
export async function putVaga(req, res) {
  await atualizarVaga(id(req.params.id), dados(req.body));
  res.json({ message: "Vaga atualizada." });
}
export async function patchStatusVaga(req, res) {
  if (!["ATIVA", "INATIVA"].includes(req.body.status))
    throw erro(400, "Use ATIVA ou INATIVA.");
  await alterarStatusVaga(id(req.params.id), req.body.status);
  res.json({ message: "Status da vaga atualizado." });
}
