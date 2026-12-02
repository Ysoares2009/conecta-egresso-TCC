import React, { useState } from "react";
import { Aviso, Carregamento, useDados } from "../components/UI";
import { apiFetch } from "../services/api";
import { useAuth } from "../App";

export default function Admin() {
  const { usuario: usuarioLogado } = useAuth();
  const estado = useDados("/auth/admin/resumo");
  const usuarios = useDados("/auth/admin/usuarios");
  const [confirmar, setConfirmar] = useState(null);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [excluindo, setExcluindo] = useState(false);
  const items = estado.dados
    ? [
        ["Usuários", estado.dados.usuarios, "users"],
        ["Egressos", estado.dados.egressos, "graduates"],
        ["Empresas", estado.dados.empresas, "companies"],
        ["Administradores", estado.dados.administradores, "admins"],
        ["Vagas", estado.dados.vagas, "jobs"],
        ["Candidaturas", estado.dados.candidaturas, "applications"],
      ]
    : [];
  const icones = {
    users: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    graduates: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m2 10 10-5 10 5-10 5-10-5Zm4 2v5c3.5 2.67 8.5 2.67 12 0v-5m4-2v6" />
      </svg>
    ),
    companies: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 21h18M5 21V5l7-2v18m0-14h7v14M8 8h1m-1 4h1m-1 4h1m7-3h1m-1 4h1" />
      </svg>
    ),
    admins: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-3-11 2 2 4-4" />
      </svg>
    ),
    jobs: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 7h18v14H3zM8 7V4h8v3m-13 5h18m-12 0v2h6v-2" />
      </svg>
    ),
    applications: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6m-12 5 2 2 4-4" />
      </svg>
    ),
  };
  const tiposUsuario = {
    EGRESSO: "Egresso",
    EMPRESA: "Empresa",
    ADM: "Administrador",
  };

  return (
    <section className="admin-page">
      <header className="admin-heading">
        <div>
          <span className="eyebrow">ÁREA ADMINISTRATIVA</span>
          <h1>Painel do administrador</h1>
          <p className="muted">
            Acompanhe os principais indicadores e gerencie os usuários da
            plataforma.
          </p>
        </div>
        <span className="admin-heading-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-3-11 2 2 4-4" />
          </svg>
        </span>
      </header>
      <Aviso erro={erro} mensagem={mensagem} />
      <Carregamento estado={estado}>
        <div className="admin-overview">
          <div className="admin-overview-heading">
            <h2>Indicadores da plataforma</h2>
            <span>Visão geral</span>
          </div>
          <div className="cards">
            {items.map(([titulo, valor, icone]) => (
              <article className="card admin-card" key={titulo}>
                <div className="admin-card-heading">
                  <span className={"admin-card-icon admin-icon-" + icone}>
                    {icones[icone]}
                  </span>
                  <span>{titulo}</span>
                </div>
                <strong>{valor}</strong>
                <span className="admin-card-caption">registros na plataforma</span>
              </article>
            ))}
          </div>
        </div>
      </Carregamento>
      <section className="card admin-users">
        <div className="admin-users-heading">
          <div>
            <h2>Usuários cadastrados</h2>
            <p className="muted">Contas com acesso à plataforma.</p>
          </div>
          {usuarios.dados && (
            <span className="admin-user-count">
              {usuarios.dados.length}{" "}
              {usuarios.dados.length === 1 ? "usuário" : "usuários"}
            </span>
          )}
        </div>
        <Carregamento estado={usuarios}>
          {usuarios.dados?.length === 0 && (
            <p className="admin-empty">Nenhum usuário cadastrado.</p>
          )}
          {usuarios.dados?.map((usuario) => (
            <div className="history-item admin-user" key={usuario.id}>
              <div className="admin-user-identity">
                <span className="admin-user-avatar" aria-hidden="true">
                  {usuario.nome?.trim().charAt(0).toUpperCase() || "U"}
                </span>
                <div className="admin-user-info">
                  <h3>{usuario.nome}</h3>
                  <p>{usuario.email}</p>
                </div>
              </div>
              <div className="admin-user-actions">
                <span className="admin-user-role">
                  {tiposUsuario[usuario.tipo_usuario] || usuario.tipo_usuario}
                </span>
                {confirmar === usuario.id ? (
                  <div className="notice admin-confirmation">
                    <p>Excluir permanentemente este usuário?</p>
                    <div className="actions">
                      <button
                        className="btn small admin-confirm-delete"
                        disabled={excluindo}
                        onClick={async () => {
                          setExcluindo(true);
                          setErro("");
                          try {
                            const r = await apiFetch(
                              "/auth/admin/usuarios/" + usuario.id,
                              { method: "DELETE" },
                            );
                            setConfirmar(null);
                            setMensagem(r.message);
                            usuarios.recarregar();
                            estado.recarregar();
                          } catch (e) {
                            setErro(e.message);
                          } finally {
                            setExcluindo(false);
                          }
                        }}
                      >
                        Confirmar exclusão
                      </button>
                      <button
                        className="btn ghost small"
                        disabled={excluindo}
                        onClick={() => setConfirmar(null)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    className="text-button"
                    disabled={usuarioLogado.id === usuario.id}
                    onClick={() => {
                      setErro("");
                      setMensagem("");
                      setConfirmar(usuario.id);
                    }}
                  >
                    {usuarioLogado.id === usuario.id
                      ? "Conta atual"
                      : "Excluir usuário"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </Carregamento>
      </section>
    </section>
  );
}
