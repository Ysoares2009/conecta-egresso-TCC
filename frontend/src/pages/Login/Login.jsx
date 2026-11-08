import React from "react";
import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import { apiFetch } from "../../services/api";
import { useAuth } from "../../App";
import { Formulario } from "../../components/UI";
import { Geometria } from "../../components/Marca";
export default function Login() {
  const { usuario, entrar } = useAuth(),
    navigate = useNavigate(),
    location = useLocation();
  const origem = location.state?.from;
  const destino = (u) => typeof origem === "string" && origem.startsWith("/") && !origem.startsWith("//") && !["/login", "/cadastro"].includes(origem)
    ? origem : u.tipo_usuario === "EMPRESA" ? "/empresa/vagas" : "/vagas";
  if (usuario)
    return (
      <Navigate
        to={destino(usuario)}
        replace
      />
    );
  return (
    <section className="login-layout">
      <div className="login-apresentacao">
        <h2>Conectamos<br />talentos a<br />oportunidades</h2>
        <p>Cadastre-se e encontre vagas<br />compatíveis com você.</p>
        <Geometria />
      </div>
      <div className="auth login-form">
      <h1>Bem-vindo de volta</h1>
      <p>Faça login para acessar sua conta</p>
      <Formulario
        campos={[
          {
            nome: "email",
            label: "E-mail",
            tipo: "email",
            required: true,
            max: 150,
            autoComplete: "email",
          },
          {
            nome: "senha",
            label: "Senha",
            tipo: "password",
            required: true,
            autoComplete: "current-password",
          },
        ]}
        label="Entrar"
        labelBusy="Entrando…"
        onSave={async (dados) => {
          const r = await apiFetch("/auth/login", {
            method: "POST",
            body: JSON.stringify(dados),
          });
          entrar(r);
          navigate(destino(r.usuario), { replace: true });
        }}
      />
      <div className="auth-divisor"><span>ou</span></div>
      <Link className="btn ghost auth-criar" to="/cadastro">Criar nova conta</Link>
      </div>
    </section>
  );
}
