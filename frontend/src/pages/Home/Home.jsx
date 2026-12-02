import React from "react";
import { Link } from "react-router-dom";
import { Geometria } from "../../components/Marca";
import "./Home.css";

export default function Home() {
  return (
    <div className="home-page">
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
          <Link className="btn light" to="/vagas">
            Explorar oportunidades ↓
          </Link>
        </div>
        <div className="hero-marca">
          <span>Uma nova chance<br />para recomeçar.</span>
          <Geometria />
        </div>
      </section>
      <section className="home-info" aria-label="Informações sobre as oportunidades">
        <article>
          <span className="home-info-icon" aria-hidden="true">01</span>
          <div>
            <h2>Oportunidades reunidas</h2>
            <p>Consulte vagas publicadas por diferentes empresas em um só lugar.</p>
          </div>
        </article>
        <article>
          <span className="home-info-icon" aria-hidden="true">02</span>
          <div>
            <h2>Busca do seu jeito</h2>
            <p>Encontre por cargo, empresa, tipo de contrato ou cidade.</p>
          </div>
        </article>
        <article>
          <span className="home-info-icon" aria-hidden="true">03</span>
          <div>
            <h2>Detalhes antes de se candidatar</h2>
            <p>Confira requisitos e informações de cada oportunidade.</p>
          </div>
        </article>
      </section>
    </div>
  );
}
