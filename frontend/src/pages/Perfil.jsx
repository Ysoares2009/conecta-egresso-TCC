import React, { useState } from "react";
import { useAuth } from "../App";
import { apiFetch } from "../services/api";
import {
  useDados,
  Carregamento,
  Formulario,
  Aviso,
  dia,
} from "../components/UI";
const comuns = [
  { nome: "nome", label: "Nome", required: true, max: 100 },
  { nome: "telefone", label: "Telefone", tipo: "tel", max: 20 },
  { nome: "cidade", label: "Cidade", max: 100 },
  { nome: "estado", label: "Estado / UF", max: 50 },
];
function Historico({ tipo }) {
  const qualificacao = tipo === "qualificacoes",
    estado = useDados("/" + tipo),
    [novo, setNovo] = useState(false),
    [erro, setErro] = useState(""),
    [busy, setBusy] = useState(false),
    [excluir, setExcluir] = useState(null);
  const campos = qualificacao
    ? [
        { nome: "instituicao", label: "Instituição", max: 150, required: true },
        { nome: "curso", label: "Curso", max: 150, required: true },
      ]
    : [
        { nome: "empresa", label: "Empresa", max: 150, required: true },
        { nome: "cargo", label: "Cargo", max: 100, required: true },
        {
          nome: "data_inicio",
          label: "Data de início",
          tipo: "date",
          required: true,
        },
      ];
  campos.push(
    {
      nome: "data_conclusao",
      label: "Data de conclusão (deixe em branco se em andamento)",
      tipo: "date",
    },
    { nome: "descricao", label: "Descrição", tipo: "textarea", max: 10000 },
  );
  return (
    <section className="card">
      <div className="section-head">
        <h2>{qualificacao ? "Qualificações" : "Experiências profissionais"}</h2>
        {!novo && (
          <button className="btn ghost small" onClick={() => setNovo(true)}>
            + Adicionar
          </button>
        )}
      </div>
      <Aviso erro={erro} />
      {novo && (
        <Formulario
          campos={campos}
          onCancel={() => setNovo(false)}
          onSave={async (d) => {
            await apiFetch("/" + tipo, {
              method: "POST",
              body: JSON.stringify(d),
            });
            setNovo(false);
            estado.recarregar();
          }}
        />
      )}
      <Carregamento estado={estado}>
        {estado.dados?.map((i) => (
          <div className="history-item" key={i.id}>
            <h3>{i.curso || i.cargo}</h3>
            <p>{i.instituicao || i.empresa}</p>
            <p className="muted">
              {i.data_inicio ? dia(i.data_inicio) + " — " : ""}
              {i.data_conclusao ? dia(i.data_conclusao) : "Em andamento"}
            </p>
            <p className="multiline">{i.descricao}</p>
            {excluir === i.id ? (
              <div className="notice">
                <p>Excluir este registro do seu perfil?</p>
                <div className="actions">
                  <button
                    className="btn small"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      setErro("");
                      try {
                        await apiFetch("/" + tipo + "/" + i.id, {
                          method: "DELETE",
                        });
                        setExcluir(null);
                        estado.recarregar();
                      } catch (e) {
                        setErro(e.message);
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    Confirmar exclusão
                  </button>
                  <button
                    className="btn ghost small"
                    onClick={() => setExcluir(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button className="text-button" onClick={() => setExcluir(i.id)}>
                Excluir registro
              </button>
            )}
          </div>
        ))}
        {estado.dados?.length === 0 && (
          <p className="muted">Você ainda não adicionou registros.</p>
        )}
      </Carregamento>
    </section>
  );
}
export default function Perfil() {
  const { usuario, setUsuario } = useAuth(),
    egresso = usuario.tipo_usuario === "EGRESSO",
    url = "/" + (egresso ? "egressos" : "empresas") + "/" + usuario.id,
    estado = useDados(url),
    [mensagem, setMensagem] = useState("");
  const campos = [
    ...comuns,
    ...(egresso
      ? [
          { nome: "cpf", label: "CPF (opcional)", max: 14 },
          { nome: "data_nasc", label: "Data de nascimento", tipo: "date" },
          { nome: "genero", label: "Gênero (opcional)", max: 50 },
          { nome: "formacao", label: "Formação principal", max: 150 },
        ]
      : [
          {
            nome: "nome_empresa",
            label: "Nome da empresa",
            required: true,
            max: 150,
          },
          { nome: "cnpj", label: "CNPJ (opcional)", max: 18 },
          { nome: "endereco", label: "Endereço", max: 200 },
        ]),
    {
      nome: "descricao",
      label: egresso ? "Sobre você" : "Sobre a empresa",
      tipo: "textarea",
      max: 10000,
    },
  ];
  return (
    <>
      <span className="eyebrow">SUA APRESENTAÇÃO</span>
      <h1>Meu perfil</h1>
      <p className="muted">Mantenha suas informações atualizadas.</p>
      <Aviso mensagem={mensagem} />
      <Carregamento estado={estado}>
        {estado.dados && (
          <section className="card">
            <p>E-mail da conta: {usuario.email}</p>
            <Formulario
              campos={campos}
              inicial={estado.dados}
              onSave={async (d) => {
                await apiFetch(url, { method: "PUT", body: JSON.stringify(d) });
                setUsuario({ ...usuario, nome: d.nome });
                setMensagem("Perfil atualizado com sucesso.");
              }}
            />
          </section>
        )}
      </Carregamento>
      {egresso && (
        <div className="profile-history">
          <Historico tipo="qualificacoes" />
          <Historico tipo="experiencias" />
        </div>
      )}
    </>
  );
}
