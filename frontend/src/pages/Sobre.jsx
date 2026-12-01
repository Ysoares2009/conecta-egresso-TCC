import React from "react";
import { Link } from "react-router-dom";
import Marca from "../components/Marca";

export default function Sobre() {
  return (
    <main className="sobre-page">
      <section className="sobre-hero">
        <div className="sobre-hero-copy">
          <span className="sobre-kicker">SOBRE A NOVA CHANCE</span>
          <h1>Conectamos talentos.<br />Transformamos trajetórias.</h1>
          <p>
            Uma plataforma criada para aproximar pessoas egressas de
            oportunidades reais e ajudar empresas a encontrar profissionais
            preparados para contribuir.
          </p>
          <div className="sobre-actions">
            <Link className="btn sobre-btn-light" to="/vagas">
              Explorar oportunidades
            </Link>
            <Link className="btn sobre-btn-outline" to="/cadastro">
              Criar uma conta
            </Link>
          </div>
        </div>
        <div className="sobre-hero-visual" aria-label="Conexão entre talentos e empresas">
          <div className="sobre-orbita">
            <span className="sobre-node sobre-node-egresso">Egressos</span>
            <span className="sobre-node sobre-node-empresa">Empresas</span>
            <div className="sobre-node-logo"><Marca /></div>
          </div>
        </div>
      </section>

      <section className="sobre-missao">
        <div className="sobre-missao-copy">
          <span className="sobre-kicker escuro">NOSSA MISSÃO</span>
          <h2>Mais que vagas, uma nova possibilidade</h2>
          <p>
            A Nova Chance organiza a conexão entre formação, experiência e
            oportunidade em um ambiente simples, acessível e profissional.
            Nosso propósito é dar visibilidade à trajetória de cada pessoa
            egresso e facilitar escolhas mais assertivas para empresas.
          </p>
        </div>
        <div className="sobre-principios">
          <article>
            <strong>01</strong>
            <h3>Conexão</h3>
            <p>Unimos pessoas e organizações em uma experiência confiável.</p>
          </article>
          <article>
            <strong>02</strong>
            <h3>Oportunidade</h3>
            <p>Valorizamos diferentes trajetórias e novos caminhos profissionais.</p>
          </article>
          <article>
            <strong>03</strong>
            <h3>Progresso</h3>
            <p>Apoiamos o desenvolvimento com ferramentas claras e objetivas.</p>
          </article>
        </div>
      </section>

      <section className="sobre-caminhos">
        <header>
          <span className="sobre-kicker escuro">PÚBLICOS ATENDIDOS</span>
          <h2>Um espaço para cada jornada</h2>
        </header>
        <div className="sobre-caminhos-grid">
          <article className="sobre-caminho-card">
            <span className="sobre-card-numero">01</span>
            <div>
              <h3>Para pessoas egressas</h3>
              <p>
                Construa seu perfil profissional, apresente sua formação e
                experiência e candidate-se às vagas disponíveis.
              </p>
            </div>
            <Link className="btn" to="/vagas">Encontrar oportunidades</Link>
          </article>
          <article className="sobre-caminho-card destaque">
            <span className="sobre-card-numero">02</span>
            <div>
              <h3>Para empresas</h3>
              <p>
                Publique vagas, organize candidaturas e conheça profissionais
                alinhados às necessidades da sua equipe.
              </p>
            </div>
            <Link className="btn sobre-btn-light" to="/cadastro">Cadastrar empresa</Link>
          </article>
        </div>
      </section>
    </main>
  );
}
