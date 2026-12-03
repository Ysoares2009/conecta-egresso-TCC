import React, { useEffect, useId, useState } from "react";
import { apiFetch } from "../services/api";
export const statusNome = {
  EM_ANALISE: "Em análise",
  ENTREVISTA: "Entrevista",
  ACEITA: "Aceita",
  RECUSADA: "Recusada",
  ATIVA: "Ativa",
  INATIVA: "Inativa",
};
export const moeda = (v) =>
  v == null
    ? "Salário a combinar"
    : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const dia = (v) =>
  v ? new Date(v.slice(0, 10) + "T12:00:00").toLocaleDateString("pt-BR") : "—";
export function Status({ value }) {
  return <span className={"badge " + value}>{statusNome[value] || value}</span>;
}
export function Aviso({ erro, mensagem }) {
  return erro ? (
    <div role="alert" className="notice error">
      {erro}
    </div>
  ) : mensagem ? (
    <div role="status" className="notice success">
      {mensagem}
    </div>
  ) : null;
}
export function useDados(url) {
  const [dados, setDados] = useState(null),
    [erro, setErro] = useState(""),
    [loading, setLoading] = useState(true),
    [versao, setVersao] = useState(0);
  useEffect(() => {
    let ativo = true;
    setLoading(true);
    setErro("");
    apiFetch(url)
      .then((d) => {
        if (ativo) setDados(d);
      })
      .catch((e) => {
        if (ativo) setErro(e.message);
      })
      .finally(() => {
        if (ativo) setLoading(false);
      });
    return () => {
      ativo = false;
    };
  }, [url, versao]);
  return { dados, erro, loading, recarregar: () => setVersao((v) => v + 1) };
}
export function Carregamento({ estado, children }) {
  if (estado.loading)
    return (
      <p className="loading" role="status">
        Carregando…
      </p>
    );
  if (estado.erro)
    return (
      <>
        <Aviso erro={estado.erro} />
        <button className="btn ghost" onClick={estado.recarregar}>
          Tentar novamente
        </button>
      </>
    );
  return children;
}
export function Campo({
  nome,
  label,
  tipo = "text",
  required = false,
  max = 255,
  opcoes,
  defaultValue,
  onValueChange,
  ...props
}) {
  const campoId = useId();
  const [visivel, setVisivel] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const comuns = {
    name: nome,
    id: campoId,
    required,
    defaultValue: defaultValue ?? "",
    ...props,
  };
  const opcoesCampo =
    opcoes &&
    defaultValue != null &&
    defaultValue !== "" &&
    !opcoes.some((o) => String(o.value ?? o) === String(defaultValue))
      ? [{ value: defaultValue, label: defaultValue }, ...opcoes]
      : opcoes;
  return (
    <div
      className={tipo === "textarea" ? "campo wide" : "campo"}
    >
      <label htmlFor={campoId}>
        {label}
        {required ? " *" : ""}
      </label>
      {opcoesCampo ? (
        <select
          {...comuns}
          onChange={(event) => onValueChange?.(event.target.value)}
        >
          {opcoesCampo.map((o) => (
            <option key={o.value ?? o} value={o.value ?? o}>
              {o.label ?? o}
            </option>
          ))}
        </select>
      ) : tipo === "textarea" ? (
        <textarea {...comuns} maxLength={max} rows={4} />
      ) : tipo === "password" ? (
        <>
          <div className="password-field">
            <input {...comuns} type={visivel ? "text" : "password"} maxLength={max}
              aria-describedby={capsLock ? campoId + "-caps" : undefined}
              onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
              onKeyDown={(e) => setCapsLock(e.getModifierState("CapsLock"))}
              onBlur={() => setCapsLock(false)} />
            <button type="button" className="password-toggle" disabled={props.disabled}
              aria-label={(visivel ? "Ocultar " : "Mostrar ") + label.toLowerCase()}
              aria-controls={campoId} aria-pressed={visivel}
              onClick={() => setVisivel((v) => !v)}>
              {visivel ? "Ocultar" : "Mostrar"}
            </button>
          </div>
          {capsLock && <small id={campoId + "-caps"} role="status">Caps Lock está ativado.</small>}
        </>
      ) : (
        <input
          {...comuns}
          type={tipo}
          {...(tipo === "number" ? { max } : { maxLength: max })}
        />
      )}
    </div>
  );
}
export function Formulario({
  campos,
  inicial = {},
  onSave,
  label = "Salvar",
  labelBusy = "Salvando…",
  onCancel,
}) {
  const [erro, setErro] = useState(""),
    [busy, setBusy] = useState(false);
  async function enviar(e) {
    e.preventDefault();
    if (busy) return;
    const dados = Object.fromEntries(new FormData(e.currentTarget));
    setErro("");
    setBusy(true);
    try {
      await onSave(dados);
    } catch (err) {
      setErro(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={enviar} className="form-grid" aria-busy={busy}>
      <p className="muted wide">Campos com * são obrigatórios.</p>
      {campos.map((c) => {
        const { chave, ...campo } = c;
        return (
          <Campo
            key={chave || c.nome}
            {...campo}
            disabled={busy || c.disabled}
            defaultValue={c.defaultValue ?? inicial[c.nome]}
          />
        );
      })}
      <div className="wide">
        <Aviso erro={erro} />
        <div className="actions">
          <button className="btn" disabled={busy}>
            {busy ? labelBusy : label}
          </button>
          {onCancel && (
            <button
              type="button"
              className="btn ghost"
              onClick={onCancel}
              disabled={busy}
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
