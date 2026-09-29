import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiFetch } from "../../services/api";
import { useAuth } from "../../App";
import { Formulario, Aviso } from "../../components/UI";
export default function Login() {
  const { usuario, entrar } = useAuth(),
    navigate = useNavigate();
  if (usuario)
    return (
      <Navigate
        to={usuario.tipo_usuario === "EMPRESA" ? "/empresa/vagas" : "/vagas"}
        replace
      />
    );
  return (
    <section className="auth card">
      <span className="eyebrow">BEM-VINDO DE VOLTA</span>
      <h1>Seu próximo passo começa aqui.</h1>
      <p className="muted">Entre para acompanhar suas oportunidades.</p>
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
        onSave={async (dados) => {
          const r = await apiFetch("/auth/login", {
            method: "POST",
            body: JSON.stringify(dados),
          });
          entrar(r);
          navigate(
            r.usuario.tipo_usuario === "EMPRESA" ? "/empresa/vagas" : "/vagas",
          );
        }}
      />
      <p>
        Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
      </p>
    </section>
  );
}
