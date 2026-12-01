import React from "react";
import { Link } from "react-router-dom";
import Marca, { Geometria } from "../components/Marca";

export default function Sobre() {
  return (
    <section className="sobre-pagina">
      <div className="sobre-identidade">
        <Marca />
        <h1>Conectamos histórias,<br />construímos futuros</h1>
        <span className="linha-verde" />
        <p>Somos a ponte entre pessoas egressas e novas oportunidades no mercado de trabalho.</p>
        <strong>Uma nova chance para recomeçar</strong>
        
        <Geometria />
      </div>
      <div className="sobre-conteudo">
        <svg className="ponte" viewBox="0 0 480 270" role="img" aria-label="Uma ponte ligando formação a novas oportunidades">
          <circle cx="250" cy="122" r="112" fill="#d2f6ae" />
          <path d="M45 190V120h28v70m25 0V80h24v110m242 0V100h25v90m25 0V135h28v55" fill="none" stroke="#b7e897" strokeWidth="16" />
          <path d="M170 260q165-22 60-48t50-45" fill="none" stroke="#c4eea5" strokeWidth="26" />
          <path d="M35 210Q240 30 445 210L445 226Q240 78 35 226Z" fill="#0c511b" />
          <path d="M48 186Q240 15 432 186" fill="none" stroke="#76d83b" strokeWidth="9" />
          <path d="M90 158v31m60-68v38m60-54v39m60-39v39m60-23v38m60-1v31" stroke="#0c511b" strokeWidth="7" />
          <g fill="#0c511b"><circle cx="191" cy="65" r="10" /><path d="m184 78 15-1 9 40-18 4-12-22zM190 119l-13 29-9-4 11-31m22 5 14 24-8 5-17-25" /><circle cx="286" cy="65" r="10" /><path d="m279 77 14 2 9 38-18 5-12-25zM284 117l-15 29-9-5 13-28m25 5 13 26-9 5-17-28" /></g>
          <path d="m199 88 35 18 43-19" fill="none" stroke="#0c511b" strokeWidth="8" strokeLinecap="round" />
          <path d="M18 230q-12-24 8-26-5-31 18-24 14-21 26 8 25-3 27 42m290 0q-6-27 12-26 2-32 22-23 19-18 25 11 27-5 23 38" fill="#176c2b" />
        </svg>
        <h2>Uma conexão que transforma</h2>
        <p>A Nova Chance aproxima talentos e empresas. Aqui, cada trajetória tem valor e cada oportunidade pode ser o início de uma nova história.</p>
        <div className="sobre-caminhos">
          <div><h3>Para quem busca recomeçar</h3><p>Apresente sua formação, compartilhe suas experiências e encontre vagas.</p><Link to="/vagas" className="btn">Encontrar oportunidades</Link></div>
          <div><h3>Para empresas</h3><p>Publique oportunidades e conheça profissionais prontos para contribuir.</p><Link to="/cadastro" className="btn ghost">Fazer parte</Link></div>
        </div>
      </div>
    </section>
  );
}
