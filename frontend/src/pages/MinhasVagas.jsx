import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../App";
import { apiFetch } from "../services/api";
import {
  useDados,
  Carregamento,
  Formulario,
  Aviso,
  Status,
  moeda,
} from "../components/UI";
const campos = [
  { nome: "titulo", label: "Título da vaga", required: true, max: 150 },
  { nome: "cidade", label: "Cidade", required: true, max: 100 },
  { nome: "estado", label: "Estado / UF", required: true, max: 50 },
  {
    nome: "salario",
    label: "Salário mensal (R$)",
    tipo: "number",
    min: 0,
    max: 99999999.99,
    step: "0.01",
  },
  {
    nome: "tipo_contrato",
    label: "Tipo de contrato",
    opcoes: ["", "CLT", "PJ", "Estágio", "Temporário", "Aprendiz"],
  },
  { nome: "jornada", label: "Jornada", max: 50, placeholder: "Ex.: Integral" },
  { nome: "nivel", label: "Nível", max: 50, placeholder: "Ex.: Júnior" },
  { nome: "escolaridade", label: "Escolaridade", max: 100 },
  {
    nome: "idade_minima",
    label: "Idade mínima (opcional)",
    tipo: "number",
    min: 0,
    max: 100,
  },
  {
    nome: "descricao",
    label: "Descrição das atividades",
    tipo: "textarea",
    required: true,
    max: 10000,
  },
  {
    nome: "qualificacao",
    label: "Qualificações desejadas",
    tipo: "textarea",
    max: 10000,
  },
  { nome: "beneficios", label: "Benefícios", tipo: "textarea", max: 10000 },
];
export default function MinhasVagas() {
  const { usuario } = useAuth(),
    estado = useDados("/vagas/empresa/" + usuario.id),
    [edicao, setEdicao] = useState(null),
    [mensagem, setMensagem] = useState(""),
    [erro, setErro] = useState(""),
    [busy, setBusy] = useState(false);
  async function status(v) {
    setErro("");
    setMensagem("");
    setBusy(true);
    try {
      await apiFetch("/vagas/" + v.id + "/status", {
        method: "PATCH",
        body: JSON.stringify({
          status: v.status === "ATIVA" ? "INATIVA" : "ATIVA",
        }),
      });
      setMensagem("Status da vaga atualizado.");
      estado.recarregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="section-head">
        <div>
          <span className="eyebrow">ÁREA DA EMPRESA</span>
          <h1>Minhas vagas</h1>
          <p className="muted">
            Publique oportunidades e acompanhe os talentos interessados.
          </p>
        </div>
        {!edicao && (
          <button
            className="btn"
            onClick={() => {
              setEdicao({});
              setMensagem("");
            }}
          >
            + Publicar vaga
          </button>
        )}
      </div>
      <Aviso erro={erro} mensagem={mensagem} />
      {edicao ? (
        <section className="card">
          <h2>{edicao.id ? "Editar vaga" : "Nova oportunidade"}</h2>
          <Formulario
            key={edicao.id || "nova"}
            campos={campos}
            inicial={edicao}
            label={edicao.id ? "Salvar alterações" : "Publicar vaga"}
            onCancel={() => setEdicao(null)}
            onSave={async (d) => {
              await apiFetch("/vagas" + (edicao.id ? "/" + edicao.id : ""), {
                method: edicao.id ? "PUT" : "POST",
                body: JSON.stringify(d),
              });
              setEdicao(null);
              setMensagem("Vaga salva com sucesso.");
              estado.recarregar();
            }}
          />
        </section>
      ) : (
        <Carregamento estado={estado}>
          <div className="stack">
            {estado.dados?.map((v) => (
              <article className="card" key={v.id}>
                <div className="section-head">
                  <h2>{v.titulo}</h2>
                  <Status value={v.status} />
                </div>
                <p>
                  {v.cidade} / {v.estado} · {moeda(v.salario)}
                </p>
                <p className="muted">{v.total_candidatos} candidatura(s)</p>
                <div className="actions">
                  <button className="btn ghost" onClick={() => setEdicao(v)}>
                    Editar
                  </button>
                  <button
                    className="btn ghost"
                    disabled={busy}
                    onClick={() => status(v)}
                  >
                    {v.status === "ATIVA" ? "Desativar" : "Reativar"}
                  </button>
                  <Link className="btn" to={"/candidaturas?vaga=" + v.id}>
                    Ver candidatos
                  </Link>
                </div>
              </article>
            ))}
          </div>
          {estado.dados?.length === 0 && (
            <div className="empty">
              <h2>Sua primeira oportunidade começa aqui</h2>
              <p>Clique em “Publicar vaga” para encontrar novos talentos.</p>
            </div>
          )}
        </Carregamento>
      )}
    </>
  );
}
