import {
  buscarPerfil,
  salvarPerfil,
  listarItens,
  criarItem,
  excluirItem,
} from "../models/perfilModel.js";
import { texto, data, id, erro } from "../utils/validacao.js";
export async function getPerfil(req, res) {
  const perfil = await buscarPerfil(req.usuario);
  if (!perfil) throw erro(404, "Perfil não encontrado.");
  res.json(perfil);
}
export async function putPerfil(req, res) {
  const nome = texto(req.body.nome, "Nome", 100, true);
  const campos = {};
  const limites =
    req.usuario.tipo_usuario === "EGRESSO"
      ? {
          cpf: 14,
          telefone: 20,
          cidade: 100,
          estado: 50,
          genero: 50,
          descricao: 10000,
          formacao: 150,
        }
      : {
          nome_empresa: 150,
          cnpj: 18,
          telefone: 20,
          endereco: 200,
          cidade: 100,
          estado: 50,
          descricao: 10000,
        };
  for (const [key, max] of Object.entries(limites))
    campos[key] = texto(req.body[key], key, max, key === "nome_empresa");
  if (req.usuario.tipo_usuario === "EGRESSO") {
    campos.data_nasc = data(req.body.data_nasc);
    if (
      campos.data_nasc &&
      campos.data_nasc > new Date().toISOString().slice(0, 10)
    )
      throw erro(400, "Data de nascimento não pode estar no futuro.");
  }
  await salvarPerfil(req.usuario, nome, campos);
  res.json({ message: "Perfil atualizado." });
}
export const getItens = (tipo) => async (req, res) =>
  res.json(await listarItens(tipo, req.usuario.id));
export const postItem = (tipo) => async (req, res) => {
  const d = {
    descricao: texto(req.body.descricao, "Descrição", 10000),
    data_conclusao: data(req.body.data_conclusao),
  };
  if (tipo === "qualificacoes") {
    d.instituicao = texto(req.body.instituicao, "Instituição", 150, true);
    d.curso = texto(req.body.curso, "Curso", 150, true);
  } else {
    d.empresa = texto(req.body.empresa, "Empresa", 150, true);
    d.cargo = texto(req.body.cargo, "Cargo", 100, true);
    d.data_inicio = data(req.body.data_inicio);
    if (!d.data_inicio) throw erro(400, "Informe a data de início.");
    if (d.data_conclusao && d.data_conclusao < d.data_inicio)
      throw erro(400, "A conclusão deve ser posterior ao início.");
  }
  res
    .status(201)
    .json({
      id: await criarItem(tipo, req.usuario.id, d),
      message: "Registro adicionado.",
    });
};
export const deleteItem = (tipo) => async (req, res) => {
  if (!(await excluirItem(tipo, req.usuario.id, id(req.params.id))))
    throw erro(404, "Registro não encontrado.");
  res.json({ message: "Registro excluído." });
};
