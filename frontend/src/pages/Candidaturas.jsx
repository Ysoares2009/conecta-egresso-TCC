import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../App";
import { apiFetch } from "../services/api";
import {
  useDados,
  Carregamento,
  Aviso,
  Status,
  statusNome,
  dia,
} from "../components/UI";
function LinkCurriculo({ value }) {
  if (!value) return <p className="muted">Currículo não informado.</p>;
  let valido = false;
  try {
    valido = ["http:", "https:"].includes(new URL(value).protocol);
  } catch {}
  return valido ? (
    <a href={value} target="_blank" rel="noopener noreferrer">
      Abrir currículo ↗
    </a>
  ) : (
    <p>Currículo: {value}</p>
  );
}
function PerfilCandidato({ id }) {
  const [perfil, setPerfil] = useState(null),
    [aberto, setAberto] = useState(false),
    [erro, setErro] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className="candidate-profile">
      <button
        className="btn ghost small"
        disabled={busy}
        onClick={async () => {
          if (aberto) {
            setAberto(false);
            return;
          }
          setBusy(true);
          setErro("");
          try {
            setPerfil(await apiFetch("/candidaturas/" + id + "/perfil"));
            setAberto(true);
          } catch (e) {
            setErro(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy
          ? "Carregando…"
          : aberto
            ? "Fechar perfil profissional"
            : "Ver perfil profissional"}
      </button>
      <Aviso erro={erro} />
      {aberto && perfil && (
        <div className="notice">
          <h3>Sobre o candidato</h3>
          <p className="multiline">
            {perfil.descricao || "Apresentação não informada."}
          </p>
          <h3>Qualificações</h3>
          {perfil.qualificacoes.length ? (
            perfil.qualificacoes.map((q, i) => (
              <p key={i}>
                {q.curso} · {q.instituicao}
                <br />
                {q.descricao}
              </p>
            ))
          ) : (
            <p>Nenhuma qualificação adicionada.</p>
          )}
          <h3>Experiências</h3>
          {perfil.experiencias.length ? (
            perfil.experiencias.map((x, i) => (
              <p key={i}>
                {x.cargo} · {x.empresa}
                <br />
                {dia(x.data_inicio)} —{" "}
                {x.data_conclusao ? dia(x.data_conclusao) : "Atual"}
                <br />
                {x.descricao}
              </p>
            ))
          ) : (
            <p>Nenhuma experiência adicionada.</p>
          )}
        </div>
      )}
    </div>
  );
}
export default function Candidaturas() {
  const { usuario } = useAuth(),
    empresa = usuario.tipo_usuario === "EMPRESA",
    [params] = useSearchParams();
  const estado = useDados(
      "/candidaturas/" + (empresa ? "empresa" : "egresso") + "/" + usuario.id,
    ),
    [filtro, setFiltro] = useState(""),
    [vaga, setVaga] = useState(params.get("vaga") || ""),
    [erro, setErro] = useState(""),
    [mensagem, setMensagem] = useState(""),
    [busy, setBusy] = useState(null);
  const dados = (estado.dados || []).filter(
    (c) =>
      (!filtro || c.status === filtro) && (!vaga || String(c.vaga_id) === vaga),
  );
  async function mudar(c, status) {
    setBusy(c.id);
    setErro("");
    setMensagem("");
    try {
      await apiFetch("/candidaturas/" + c.id + "/status", {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setMensagem("Status atualizado. O egresso já pode consultar a mudança.");
      estado.recarregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(null);
    }
  }
  return (
    <>
      <span className="eyebrow">
        {empresa ? "ÁREA DA EMPRESA" : "SUA TRAJETÓRIA"}
      </span>
      <h1>{empresa ? "Candidatos" : "Minhas candidaturas"}</h1>
      <p className="muted">
        {empresa
          ? "Conheça os profissionais e atualize o andamento da seleção."
          : "Acompanhe cada etapa das oportunidades às quais você se candidatou."}
      </p>
      <div className="filters card">
        <label>
          Status
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos os status</option>
            {["EM_ANALISE", "ENTREVISTA", "ACEITA", "RECUSADA"].map((s) => (
              <option key={s} value={s}>
                {statusNome[s]}
              </option>
            ))}
          </select>
        </label>
        {empresa && (
          <label>
            Vaga
            <select value={vaga} onChange={(e) => setVaga(e.target.value)}>
              <option value="">Todas as vagas</option>
              {[
                ...new Map(
                  (estado.dados || []).map((c) => [c.vaga_id, c.titulo]),
                ),
              ].map(([id, t]) => (
                <option key={id} value={id}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <Aviso erro={erro} mensagem={mensagem} />
      <Carregamento estado={estado}>
        <div className="stack">
          {dados.map((c) => (
            <article className="card" key={c.id}>
              <div className="section-head">
                <div>
                  <p className="eyebrow">
                    {empresa ? c.titulo : c.nome_empresa}
                  </p>
                  <h2>{empresa ? c.nome_egresso : c.titulo}</h2>
                </div>
                <Status value={c.status} />
              </div>
              <p className="muted">
                Candidatura enviada em {dia(c.data_candidatura)}
              </p>
              {empresa && (
                <>
                  <p>
                    {c.email_egresso}
                    {c.telefone ? " · " + c.telefone : ""}
                  </p>
                  <p>{[c.cidade, c.estado].filter(Boolean).join(" / ")}</p>
                  <p>{c.formacao || "Formação não informada"}</p>
                </>
              )}
              <LinkCurriculo value={c.curriculo} />
              {empresa && <PerfilCandidato id={c.id} />}
              {empresa && (
                <label className="status-select">
                  Atualizar andamento
                  <select
                    aria-label={
                      "Status de " + c.nome_egresso + " na vaga " + c.titulo
                    }
                    value={c.status}
                    disabled={busy !== null}
                    onChange={(e) => mudar(c, e.target.value)}
                  >
                    {["EM_ANALISE", "ENTREVISTA", "ACEITA", "RECUSADA"].map(
                      (s) => (
                        <option key={s} value={s}>
                          {statusNome[s]}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              )}
            </article>
          ))}
        </div>
        {!dados.length && (
          <div className="empty">
            <h2>{filtro || vaga ? "Nenhum resultado para estes filtros" : "Nenhuma candidatura por aqui"}</h2>
            <p>
              {empresa
                ? "As candidaturas recebidas aparecerão nesta página."
                : "Explore as vagas e envie sua primeira candidatura."}
            </p>
            {filtro || vaga ? (
              <button className="btn ghost" onClick={() => { setFiltro(""); setVaga(""); }}>Limpar filtros</button>
            ) : !empresa && <Link className="btn" to="/vagas">Explorar vagas</Link>}
          </div>
        )}
      </Carregamento>
    </>
  );
}
