import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Carregamento, moeda, useDados } from "../components/UI";
import {
  estadosBrasil,
  escolaridades,
  jornadas,
  niveis,
  tiposContrato,
} from "../data/opcoes";
import "./Vagas.css";

const normal = (valor) =>
  String(valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const filtrosVazios = {
  termo: "",
  cidade: "",
  estado: "",
  contrato: "",
  jornada: "",
  nivel: "",
  escolaridade: "",
  salarioMinimo: "",
  salarioMaximo: "",
  ordem: "recentes",
};

function SelectFiltro({ label, value, options, placeholder, onChange }) {
  return (
    <label className="vagas-filtro">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((opcao) => {
          const item =
            typeof opcao === "string"
              ? { value: opcao, label: opcao }
              : opcao;
          return (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          );
        })}
      </select>
    </label>
  );
}

export default function Vagas() {
  const [params, setParams] = useSearchParams();
  const estado = useDados("/vagas");
  const [filtros, setFiltros] = useState({
    ...filtrosVazios,
    termo: params.get("empresa") || "",
  });
  const atualizarFiltro = (nome, valor) =>
    setFiltros((atuais) => ({ ...atuais, [nome]: valor }));

  const estadoSelecionado = estadosBrasil.find(
    (opcao) => opcao.value === filtros.estado,
  );
  const minimo = filtros.salarioMinimo === "" ? null : Number(filtros.salarioMinimo);
  const maximo = filtros.salarioMaximo === "" ? null : Number(filtros.salarioMaximo);
  const faixaInvalida =
    minimo !== null && maximo !== null && maximo < minimo;
  const vagasFiltradas = (estado.dados || []).filter((vaga) => {
    const textoBusca = normal(
      [
        vaga.titulo,
        vaga.nome_empresa,
        vaga.descricao,
        vaga.cidade,
        vaga.estado,
        vaga.tipo_contrato,
        vaga.jornada,
        vaga.nivel,
        vaga.escolaridade,
        vaga.qualificacao,
        vaga.beneficios,
      ].join(" "),
    );
    const salario =
      vaga.salario == null || vaga.salario === ""
        ? null
        : Number(vaga.salario);
    const salarioValido = salario !== null && Number.isFinite(salario);
    const localEstado = normal(vaga.estado);
    const estadoCompativel =
      !filtros.estado ||
      localEstado === normal(filtros.estado) ||
      localEstado === normal(estadoSelecionado?.label);

    return (
      textoBusca.includes(normal(filtros.termo)) &&
      normal(vaga.cidade).includes(normal(filtros.cidade)) &&
      estadoCompativel &&
      (!filtros.contrato ||
        normal(vaga.tipo_contrato) === normal(filtros.contrato)) &&
      (!filtros.jornada || normal(vaga.jornada) === normal(filtros.jornada)) &&
      (!filtros.nivel || normal(vaga.nivel) === normal(filtros.nivel)) &&
      (!filtros.escolaridade ||
        normal(vaga.escolaridade) === normal(filtros.escolaridade)) &&
      (minimo === null || (salarioValido && salario >= minimo)) &&
      (maximo === null || (salarioValido && salario <= maximo))
    );
  });

  const vagas = [...vagasFiltradas].sort((a, b) => {
    if (filtros.ordem === "salario-maior" || filtros.ordem === "salario-menor") {
      const salarioA = a.salario == null ? null : Number(a.salario);
      const salarioB = b.salario == null ? null : Number(b.salario);
      if (salarioA === null || !Number.isFinite(salarioA))
        return salarioB === null || !Number.isFinite(salarioB) ? 0 : 1;
      if (salarioB === null || !Number.isFinite(salarioB)) return -1;
      return filtros.ordem === "salario-maior"
        ? salarioB - salarioA
        : salarioA - salarioB;
    }
    return (
      (Date.parse(b.data_publicacao || "") || 0) -
      (Date.parse(a.data_publicacao || "") || 0)
    );
  });

  const filtrosAtivos = [
    filtros.termo,
    filtros.cidade,
    filtros.estado,
    filtros.contrato,
    filtros.jornada,
    filtros.nivel,
    filtros.escolaridade,
    filtros.salarioMinimo,
    filtros.salarioMaximo,
  ].some(Boolean);

  function limparFiltros() {
    setFiltros(filtrosVazios);
    const novosParametros = new URLSearchParams(params);
    novosParametros.delete("empresa");
    setParams(novosParametros, { replace: true });
  }

  return (
    <div className="vagas-page">
      <header className="vagas-heading">
        <div>
          <span className="eyebrow">OPORTUNIDADES</span>
          <h1>Encontre sua próxima vaga</h1>
          <p>
            Refine a busca por localização, perfil, jornada e faixa salarial.
          </p>
        </div>
      </header>

      <div className="vagas-layout">
        <aside>
          <form
            className="card vagas-filtros"
            aria-label="Filtros de vagas"
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="vagas-filtros-heading">
              <div>
                <h2>Filtros</h2>
                <p>Encontre oportunidades com seu perfil.</p>
              </div>
              {filtrosAtivos && (
                <button
                  type="button"
                  className="vagas-limpar-filtros"
                  onClick={limparFiltros}
                >
                  Limpar
                </button>
              )}
            </div>

            <div className="vagas-filtros-campos">
              <label className="vagas-filtro vagas-filtro-wide">
                Cargo, empresa ou palavra-chave
                <input
                  type="search"
                  value={filtros.termo}
                  onChange={(e) => atualizarFiltro("termo", e.target.value)}
                  placeholder="Ex.: Assistente administrativo"
                />
              </label>
              <label className="vagas-filtro">
                Cidade
                <input
                  type="search"
                  value={filtros.cidade}
                  onChange={(e) => atualizarFiltro("cidade", e.target.value)}
                  placeholder="Digite uma cidade"
                />
              </label>
              <SelectFiltro
                label="Estado / UF"
                value={filtros.estado}
                options={estadosBrasil}
                placeholder="Todos os estados"
                onChange={(valor) => atualizarFiltro("estado", valor)}
              />
              <SelectFiltro
                label="Tipo de contrato"
                value={filtros.contrato}
                options={tiposContrato}
                placeholder="Todos os tipos"
                onChange={(valor) => atualizarFiltro("contrato", valor)}
              />
              <SelectFiltro
                label="Jornada"
                value={filtros.jornada}
                options={jornadas}
                placeholder="Todas as jornadas"
                onChange={(valor) => atualizarFiltro("jornada", valor)}
              />
              <SelectFiltro
                label="Nível"
                value={filtros.nivel}
                options={niveis}
                placeholder="Todos os níveis"
                onChange={(valor) => atualizarFiltro("nivel", valor)}
              />
              <SelectFiltro
                label="Escolaridade"
                value={filtros.escolaridade}
                options={escolaridades}
                placeholder="Todas as escolaridades"
                onChange={(valor) => atualizarFiltro("escolaridade", valor)}
              />
              <div className="vagas-faixa-salarial">
                <span>Faixa salarial mensal</span>
                <div>
                  <label className="vagas-filtro">
                    Mínimo
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={filtros.salarioMinimo}
                      onChange={(e) =>
                        atualizarFiltro("salarioMinimo", e.target.value)
                      }
                      placeholder="R$ 0"
                    />
                  </label>
                  <label className="vagas-filtro">
                    Máximo
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={filtros.salarioMaximo}
                      onChange={(e) =>
                        atualizarFiltro("salarioMaximo", e.target.value)
                      }
                      placeholder="Sem limite"
                    />
                  </label>
                </div>
                {faixaInvalida && (
                  <p className="vagas-faixa-aviso" role="alert">
                    O salário máximo deve ser igual ou maior que o mínimo.
                  </p>
                )}
              </div>
            </div>
          </form>
        </aside>

        <section className="vagas-resultados" aria-label="Resultados das vagas">
          <div className="vagas-resultados-heading">
            <div>
              <h2 aria-live="polite">
                {estado.loading
                  ? "Buscando vagas..."
                  : `${vagas.length} ${
                      vagas.length === 1 ? "vaga encontrada" : "vagas encontradas"
                    }`}
              </h2>
              <p>Veja os detalhes e escolha a oportunidade ideal para você.</p>
            </div>
            <label className="vagas-ordenacao">
              Ordenar por
              <select
                value={filtros.ordem}
                onChange={(e) => atualizarFiltro("ordem", e.target.value)}
              >
                <option value="recentes">Mais recentes</option>
                <option value="salario-maior">Maior salário</option>
                <option value="salario-menor">Menor salário</option>
              </select>
            </label>
          </div>

          <Carregamento estado={estado}>
            {vagas.length ? (
              <div className="cards vagas-lista">
                {vagas.map((vaga) => (
                  <article className="card vaga" key={vaga.id}>
                    <div className="company-mark" aria-hidden="true">
                      {(vaga.nome_empresa || "NC").slice(0, 2).toUpperCase()}
                    </div>
                    <p className="muted">{vaga.nome_empresa}</p>
                    <h3>
                      <Link to={"/vagas/" + vaga.id}>{vaga.titulo}</Link>
                    </h3>
                    <p>
                      {[vaga.cidade, vaga.estado].filter(Boolean).join(" / ")}
                    </p>
                    <div className="tags">
                      {[
                        vaga.tipo_contrato,
                        vaga.jornada,
                        vaga.nivel,
                      ]
                        .filter(Boolean)
                        .map((tag) => <span key={tag}>{tag}</span>)}
                    </div>
                    <p className="salary">{moeda(vaga.salario)}</p>
                    <Link className="btn ghost" to={"/vagas/" + vaga.id}>
                      Ver oportunidade →
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty">
                <h3>Nenhuma vaga encontrada</h3>
                <p>
                  Tente ajustar os filtros ou limpe a busca para ver todas as
                  oportunidades disponíveis.
                </p>
                {filtrosAtivos && (
                  <button className="btn ghost" onClick={limparFiltros}>
                    Limpar filtros
                  </button>
                )}
              </div>
            )}
          </Carregamento>
        </section>
      </div>
    </div>
  );
}
