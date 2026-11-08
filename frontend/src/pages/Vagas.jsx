import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Geometria } from "../components/Marca";
import { useDados, Carregamento, moeda } from "../components/UI";
export default function Vagas() {
  const [params] = useSearchParams();
  const estado = useDados("/vagas"),
    [busca, setBusca] = useState(params.get("empresa") || ""),
    [cidade, setCidade] = useState("");
  const normal = (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const vagas = (estado.dados || []).filter(
    (v) =>
      normal(v.titulo + " " + v.nome_empresa + " " + v.descricao).includes(
        normal(busca),
      ) && normal(v.cidade).includes(normal(cidade)),
  );
  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">SEU TALENTO TEM LUGAR</span>
          <h1>
            Conectamos histórias,
            <br />
            construímos futuros.
          </h1>
          <p>
            Encontre oportunidades, apresente sua experiência e construa novas
            conexões profissionais.
          </p>
          <a className="btn light" href="#oportunidades">
            Explorar oportunidades ↓
          </a>
        </div>
        <div className="hero-marca"><span>Uma nova chance<br />para recomeçar.</span><Geometria /></div>
      </section>
      <section id="oportunidades">
        <div className="section-head">
          <div>
            <span className="eyebrow">OPORTUNIDADES</span>
            <h2>Encontre seu próximo desafio</h2>
          </div>
        </div>
        <div className="filters card">
          <label>
            Buscar por cargo ou empresa
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Ex.: Assistente administrativo"
            />
          </label>
          <label>
            Cidade
            <input
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              placeholder="Todas as cidades"
            />
          </label>
        </div>
        <Carregamento estado={estado}>
          {(busca || cidade) && <button className="btn ghost small" onClick={() => { setBusca(""); setCidade(""); }}>Limpar filtros</button>}
          <p className="muted" aria-live="polite">
            {vagas.length} oportunidade(s) encontrada(s)
          </p>
          <div className="cards">
            {vagas.map((v) => (
              <article className="card vaga" key={v.id}>
                <div className="company-mark" aria-hidden="true">
                  {v.nome_empresa.slice(0, 2).toUpperCase()}
                </div>
                <p className="muted">{v.nome_empresa}</p>
                <h3>
                  <Link to={"/vagas/" + v.id}>{v.titulo}</Link>
                </h3>
                <p>{[v.cidade, v.estado].filter(Boolean).join(" / ")}</p>
                <div className="tags">
                  {v.tipo_contrato && <span>{v.tipo_contrato}</span>}
                  {v.jornada && <span>{v.jornada}</span>}
                </div>
                <p className="salary">{moeda(v.salario)}</p>
                <Link className="btn ghost" to={"/vagas/" + v.id}>
                  Ver oportunidade →
                </Link>
              </article>
            ))}
          </div>
          {!vagas.length && (
            <div className="empty">
              <h3>Nenhuma vaga encontrada</h3>
              <p>
                Tente outra busca ou volte mais tarde para conferir novas
                oportunidades.
              </p>
            </div>
          )}
        </Carregamento>
      </section>
    </>
  );
}
