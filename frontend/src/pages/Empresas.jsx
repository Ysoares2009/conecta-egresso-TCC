import React from "react";
import { Link } from "react-router-dom";
import { useDados, Carregamento } from "../components/UI";

export default function Empresas() {
  const estado = useDados("/vagas");
  const empresas = [...new Map((estado.dados || []).map((v) => [v.empresa_id, v.nome_empresa]))];
  return <>
    <span className="eyebrow">CONEXÕES QUE ABREM PORTAS</span>
    <h1>Empresas com oportunidades</h1>
    <p className="muted">Conheça as empresas que estão com vagas abertas na Nova Chance.</p>
    <Carregamento estado={estado}>
      <div className="cards">{empresas.map(([id, nome]) => <article className="card vaga" key={id}>
        <span className="company-mark">{nome.slice(0, 2).toUpperCase()}</span><h2>{nome}</h2>
        <p className="muted">{estado.dados.filter((v) => v.empresa_id === id).length} oportunidade(s) em aberto</p>
        <Link className="btn ghost" to={"/vagas?empresa=" + encodeURIComponent(nome)}>Ver vagas</Link>
      </article>)}</div>
      {!empresas.length && <div className="empty"><h2>Novas conexões em breve</h2><p>As empresas aparecerão aqui quando publicarem vagas.</p></div>}
    </Carregamento>
  </>;
}
