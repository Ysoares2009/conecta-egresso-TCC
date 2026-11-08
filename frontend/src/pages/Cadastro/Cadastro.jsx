import React, { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../services/api";
import { Formulario, Aviso } from "../../components/UI";
export default function Cadastro() {
  const [pronto, setPronto] = useState(false);
  return (
    <section className="auth card">
      <span className="eyebrow">FAÇA PARTE</span>
      <h1>Novas conexões, novas possibilidades.</h1>
      {pronto ? (
        <>
          <Aviso mensagem="Cadastro realizado com sucesso." />
          <Link className="btn" to="/login">
            Entrar na minha conta
          </Link>
        </>
      ) : (
        <>
          <Formulario
            campos={[
              {
                nome: "tipo_usuario",
                label: "Quero me cadastrar como",
                opcoes: [
                  {
                    value: "EGRESSO",
                    label: "Egresso — procuro oportunidades",
                  },
                  { value: "EMPRESA", label: "Empresa — procuro talentos" },
                ],
              },
              {
                nome: "nome",
                label: "Seu nome ou nome da empresa",
                required: true,
                max: 100,
              },
              {
                nome: "email",
                label: "E-mail",
                tipo: "email",
                required: true,
                max: 150,
              },
              {
                nome: "senha",
                label: "Senha (mínimo de 8 caracteres)",
                tipo: "password",
                required: true,
                minLength: 8,
                max: 72,
                autoComplete: "new-password",
              },
              {
                nome: "confirmacao",
                label: "Confirme a senha",
                tipo: "password",
                required: true,
                autoComplete: "new-password",
              },
            ]}
            label="Criar minha conta"
            labelBusy="Criando conta…"
            onSave={async (d) => {
              if (d.senha !== d.confirmacao)
                throw new Error("As senhas não coincidem.");
              if (new TextEncoder().encode(d.senha).length > 72)
                throw new Error("A senha está muito longa. Use menos caracteres, especialmente acentos e emojis.");
              await apiFetch("/auth/cadastro", {
                method: "POST",
                body: JSON.stringify(d),
              });
              setPronto(true);
            }}
          />
          <p>
            Já tem conta? <Link to="/login">Entrar</Link>
          </p>
        </>
      )}
    </section>
  );
}
