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
        ["Usuários", estado.dados.usuarios],
        ["Egressos", estado.dados.egressos],
        ["Empresas", estado.dados.empresas],
        ["Administradores", estado.dados.administradores],
        ["Vagas", estado.dados.vagas],
        ["Candidaturas", estado.dados.candidaturas],
      ]
    : [];

  return (
    <section className="admin-page">
      <span className="eyebrow">ÁREA ADMINISTRATIVA</span>
      <h1>Painel do administrador</h1>
      <p className="muted">Visão geral dos registros da plataforma.</p>
      <Aviso erro={erro} mensagem={mensagem} />
      <Carregamento estado={estado}>
        <div className="cards">
          {items.map(([titulo, valor]) => (
            <article className="card admin-card" key={titulo}>
              <strong>{valor}</strong>
              <span>{titulo}</span>
            </article>
          ))}
        </div>
      </Carregamento>
      <section className="card admin-users">
        <h2>Usuários cadastrados</h2>
        <Carregamento estado={usuarios}>
          {usuarios.dados?.length === 0 && (
            <p className="muted">Nenhum usuário cadastrado.</p>
          )}
          {usuarios.dados?.map((usuario) => (
            <div className="history-item admin-user" key={usuario.id}>
              <div>
                <h3>{usuario.nome}</h3>
                <p>{usuario.email}</p>
                <span className="badge">{usuario.tipo_usuario}</span>
              </div>
              {confirmar === usuario.id ? (
                <div className="notice">
                  <p>Excluir permanentemente este usuário?</p>
                  <div className="actions">
                    <button
                      className="btn small"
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
          ))}
        </Carregamento>
      </section>
    </section>
  );
}
