import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../App";
import { apiFetch } from "../services/api";
import {
  useDados,
  Carregamento,
  moeda,
  dia,
  Formulario,
  Aviso,
} from "../components/UI";
export default function DetalheVaga() {
  const { id } = useParams(),
    estado = useDados("/vagas/" + id),
    { usuario } = useAuth(),
    [sucesso, setSucesso] = useState(false);
  const v = estado.dados;
  return (
    <>
      <Link className="back" to="/vagas">
        ← Voltar para vagas
      </Link>
      <Carregamento estado={estado}>
        {v && (
          <div className="detail-grid">
            <article className="card">
              <span className="eyebrow">{v.nome_empresa}</span>
              <h1>{v.titulo}</h1>
              <p className="muted">
                {v.cidade} / {v.estado} · Publicada em {dia(v.data_publicacao)}
              </p>
              <p className="salary">{moeda(v.salario)}</p>
              <div className="tags">
                {[v.tipo_contrato, v.jornada, v.nivel]
                  .filter(Boolean)
                  .map((s, i) => (
                    <span key={i}>{s}</span>
                  ))}
              </div>
              <h2>Sobre a oportunidade</h2>
              <p className="multiline">{v.descricao}</p>
              {[
                ["Escolaridade", v.escolaridade],
                ["Qualificações", v.qualificacao],
                ["Benefícios", v.beneficios],
                [
                  "Idade mínima",
                  v.idade_minima ? v.idade_minima + " anos" : null,
                ],
              ]
                .filter(([, x]) => x)
                .map(([k, x]) => (
                  <section key={k}>
                    <h3>{k}</h3>
                    <p className="multiline">{x}</p>
                  </section>
                ))}
            </article>
            <aside className="card">
              <h2>Dê o próximo passo</h2>
              {!usuario ? (
                <>
                  <p>Entre como egresso para se candidatar.</p>
                  <Link className="btn" to="/login">
                    Entrar
                  </Link>
                </>
              ) : usuario.tipo_usuario === "EMPRESA" ? (
                <p>As candidaturas são feitas por contas de egressos.</p>
              ) : sucesso ? (
                <>
                  <Aviso mensagem="Sua candidatura foi enviada!" />
                  <Link to="/candidaturas">Acompanhar candidatura →</Link>
                </>
              ) : (
                <>
                  <p>
                    Confira seu perfil antes de enviar. A empresa poderá
                    consultar seus dados profissionais.
                  </p>
                  <Link to="/perfil">Revisar meu perfil</Link>
                  <Formulario
                    campos={[
                      {
                        nome: "curriculo",
                        label: "Link do currículo (opcional)",
                        tipo: "url",
                        max: 255,
                        placeholder: "https://...",
                      },
                    ]}
                    label="Enviar candidatura"
                    onSave={async (d) => {
                      await apiFetch("/candidaturas", {
                        method: "POST",
                        body: JSON.stringify({ ...d, vaga_id: Number(id) }),
                      });
                      setSucesso(true);
                    }}
                  />
                </>
              )}
            </aside>
          </div>
        )}
      </Carregamento>
    </>
  );
}
