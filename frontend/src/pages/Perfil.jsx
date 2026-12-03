import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../App";
import { apiFetch } from "../services/api";
import {
  useDados,
  Carregamento,
  Formulario,
  Aviso,
  dia,
} from "../components/UI";
import { estadosBrasil } from "../data/opcoes";
const comuns = [
  { nome: "nome", label: "Nome", required: true, max: 100 },
  { nome: "telefone", label: "Telefone", tipo: "tel", max: 20 },
  { nome: "cidade", label: "Cidade", max: 100 },
  {
    nome: "estado",
    label: "Estado / UF",
    opcoes: [
      { value: "", label: "Selecione seu estado" },
      ...estadosBrasil,
    ],
  },
];
function Historico({ tipo }) {
  const qualificacao = tipo === "qualificacoes",
    estado = useDados("/" + tipo),
    [edicao, setEdicao] = useState(null),
    [erro, setErro] = useState(""),
    [mensagem, setMensagem] = useState(""),
    [busy, setBusy] = useState(false),
    [excluir, setExcluir] = useState(null);
  const campos = qualificacao
    ? [
        { nome: "instituicao", label: "Instituição", max: 150, required: true },
        { nome: "curso", label: "Curso", max: 150, required: true },
      ]
    : [
        { nome: "empresa", label: "Empresa", max: 150, required: true },
        { nome: "cargo", label: "Cargo", max: 100, required: true },
        {
          nome: "data_inicio",
          label: "Data de início",
          tipo: "date",
          required: true,
        },
      ];
  campos.push(
    {
      nome: "data_conclusao",
      label: "Data de conclusão (deixe em branco se em andamento)",
      tipo: "date",
    },
    { nome: "descricao", label: "Descrição", tipo: "textarea", max: 10000 },
  );
  return (
    <section className="card">
      <div className="section-head">
        <h2>{qualificacao ? "Qualificações" : "Experiências profissionais"}</h2>
        {!edicao && (
          <button className="btn ghost small" onClick={() => setEdicao({})}>
            + Adicionar
          </button>
        )}
      </div>
      <Aviso erro={erro} mensagem={mensagem} />
      {edicao && (
        <Formulario
          key={edicao.id || "novo"}
          campos={campos}
          inicial={edicao}
          label={edicao.id ? "Salvar alterações" : "Adicionar"}
          onCancel={() => setEdicao(null)}
          onSave={async (d) => {
            await apiFetch("/" + tipo + (edicao.id ? "/" + edicao.id : ""), {
              method: edicao.id ? "PUT" : "POST",
              body: JSON.stringify(d),
            });
            setErro("");
            setMensagem(edicao.id ? "Registro atualizado com sucesso." : "Registro adicionado com sucesso.");
            setEdicao(null);
            estado.recarregar();
          }}
        />
      )}
      <Carregamento estado={estado}>
        {estado.dados?.map((i) => (
          <div className="history-item" key={i.id}>
            <h3>{i.curso || i.cargo}</h3>
            <p>{i.instituicao || i.empresa}</p>
            <p className="muted">
              {i.data_inicio ? dia(i.data_inicio) + " — " : ""}
              {i.data_conclusao ? dia(i.data_conclusao) : "Em andamento"}
            </p>
            <p className="multiline">{i.descricao}</p>
            {excluir === i.id ? (
              <div className="notice">
                <p>Excluir este registro do seu perfil?</p>
                <div className="actions">
                  <button
                    className="btn small"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      setErro("");
                      try {
                        await apiFetch("/" + tipo + "/" + i.id, {
                          method: "DELETE",
                        });
                        setExcluir(null);
                        setMensagem("Registro excluído.");
                        estado.recarregar();
                      } catch (e) {
                        setErro(e.message);
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    Confirmar exclusão
                  </button>
                  <button
                    className="btn ghost small"
                    onClick={() => setExcluir(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="actions">
                <button className="text-button" disabled={!!edicao || busy} onClick={() => setEdicao(i)}>
                  Editar registro
                </button>
                <button className="text-button" disabled={!!edicao || busy} onClick={() => setExcluir(i.id)}>
                  Excluir registro
                </button>
              </div>
            )}
          </div>
        ))}
        {estado.dados?.length === 0 && (
          <p className="muted">Você ainda não adicionou registros.</p>
        )}
      </Carregamento>
    </section>
  );
}
export default function Perfil() {
  const { usuario, setUsuario } = useAuth(),
    egresso = usuario.tipo_usuario === "EGRESSO",
    url = "/" + (egresso ? "egressos" : "empresas") + "/" + usuario.id,
    estado = useDados(url),
    [mensagem, setMensagem] = useState(""),
    [secao, setSecao] = useState("resumo"),
    [estadoSelecionado, setEstadoSelecionado] = useState(""),
    [municipios, setMunicipios] = useState([]),
    [carregandoMunicipios, setCarregandoMunicipios] = useState(false),
    [erroMunicipios, setErroMunicipios] = useState(""),
    requisicaoMunicipios = useRef(0);

  async function carregarMunicipios(uf) {
    const requisicao = ++requisicaoMunicipios.current;
    setEstadoSelecionado(uf);
    setMunicipios([]);
    setErroMunicipios("");

    if (!uf) {
      setCarregandoMunicipios(false);
      return;
    }

    setCarregandoMunicipios(true);
    try {
      const resposta = await fetch(
        `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${encodeURIComponent(uf)}/municipios?orderBy=nome`,
      );
      if (!resposta.ok) throw new Error("Falha ao buscar municípios.");

      const dados = await resposta.json();
      if (!Array.isArray(dados) || dados.some((municipio) => !municipio.nome))
        throw new Error("Resposta inválida ao buscar municípios.");

      if (requisicao === requisicaoMunicipios.current)
        setMunicipios(dados.map((municipio) => municipio.nome));
    } catch {
      if (requisicao === requisicaoMunicipios.current)
        setErroMunicipios(
          "Não foi possível carregar os municípios. Verifique a conexão e tente novamente.",
        );
    } finally {
      if (requisicao === requisicaoMunicipios.current)
        setCarregandoMunicipios(false);
    }
  }

  useEffect(() => {
    if (egresso && estado.dados?.estado)
      carregarMunicipios(estado.dados.estado);
  }, [egresso, estado.dados?.estado]);

  const camposComuns = comuns.map((campo) => {
    if (!egresso) return campo;
    if (campo.nome === "estado")
      return { ...campo, onValueChange: carregarMunicipios };
    if (campo.nome === "cidade")
      return {
        ...campo,
        chave: "cidade-" + estadoSelecionado,
        defaultValue:
          estadoSelecionado === estado.dados?.estado
            ? estado.dados?.cidade || ""
            : "",
        disabled: !estadoSelecionado || carregandoMunicipios,
        opcoes: [
          {
            value: "",
            label: !estadoSelecionado
              ? "Selecione primeiro um estado"
              : carregandoMunicipios
                ? "Carregando municípios…"
                : erroMunicipios
                  ? "Municípios indisponíveis"
                  : "Selecione um município",
          },
          ...municipios.map((municipio) => ({
            value: municipio,
            label: municipio,
          })),
        ],
      };
    return campo;
  });

  const campos = [
    ...camposComuns,
    ...(egresso
      ? [
          { nome: "cpf", label: "CPF (opcional)", max: 14 },
          { nome: "data_nasc", label: "Data de nascimento", tipo: "date" },
          {
            nome: "genero",
            label: "Gênero (opcional)",
            max: 50,
            opcoes: [
              { value: "", label: "Selecione uma opção" },
              "Mulher",
              "Homem",
              "Não binário",
              "Outro",
              "Prefiro não informar",
            ],
          },
          { nome: "formacao", label: "Formação principal", max: 150 },
        ]
      : [
          {
            nome: "nome_empresa",
            label: "Nome da empresa",
            required: true,
            max: 150,
          },
          { nome: "cnpj", label: "CNPJ (opcional)", max: 18 },
          { nome: "endereco", label: "Endereço", max: 200 },
        ]),
    {
      nome: "descricao",
      label: egresso ? "Sobre você" : "Sobre a empresa",
      tipo: "textarea",
      max: 10000,
    },
  ];
  return (
    <div className="perfil-layout">
      <aside className="perfil-menu">
        <p className="perfil-menu-eyebrow">MINHA CONTA</p>
        <h1>Meu perfil</h1>
        <p className="perfil-menu-intro">
          Gerencie suas informações e sua apresentação profissional.
        </p>
        <nav aria-label="Seções do perfil">
          {[["resumo", "Resumo"], ["dados", egresso ? "Dados pessoais" : "Dados da empresa"], ...(egresso ? [["qualificacoes", "Formação"], ["experiencias", "Experiências"]] : [])].map(([id, nome]) => (
            <button key={id} className={secao === id ? "selecionado" : ""} aria-current={secao === id ? "page" : undefined} onClick={() => { setSecao(id); setMensagem(""); }}>{nome}</button>
          ))}
        </nav>
      </aside>
      <div className="perfil-conteudo">
      <Aviso mensagem={mensagem} />
      <Carregamento estado={estado}>
        {estado.dados && (
          <>
          <div className="perfil-cabecalho card">
            <span className="avatar">{(estado.dados.nome || usuario.nome).slice(0, 1).toUpperCase()}</span>
            <div><h2>{egresso ? estado.dados.nome : estado.dados.nome_empresa}</h2><p>{usuario.email}</p></div>
            {secao !== "dados" && <button className="btn ghost small" onClick={() => setSecao("dados")}>Editar perfil</button>}
          </div>
          {secao === "resumo" && <section className="card perfil-resumo">
            <div><h2>Resumo do perfil</h2><p>{(egresso ? estado.dados.formacao : estado.dados.nome_empresa) || "Complete seu perfil para se apresentar melhor."}</p><p className="muted">{[estado.dados.cidade, estado.dados.estado].filter(Boolean).join(" · ") || "Localização não informada"}</p></div>
            <div><h2>{egresso ? "Sobre você" : "Sobre a empresa"}</h2><p className="multiline">{estado.dados.descricao || "Conte um pouco sobre sua trajetória e seus objetivos. Use Editar perfil para adicionar sua apresentação."}</p></div>
            {egresso && <div className="actions"><button className="btn ghost small" onClick={() => setSecao("qualificacoes")}>Ver formação</button><button className="btn ghost small" onClick={() => setSecao("experiencias")}>Ver experiências</button></div>}
          </section>}
          {secao === "dados" && <section className="card">
            <h2>{egresso ? "Dados pessoais" : "Dados da empresa"}</h2>
            {egresso && (
              <>
                <Aviso
                  erro={erroMunicipios}
                  mensagem={carregandoMunicipios ? "Carregando municípios…" : ""}
                />
                {erroMunicipios && (
                  <button
                    type="button"
                    className="btn ghost small"
                    onClick={() => carregarMunicipios(estadoSelecionado)}
                    disabled={carregandoMunicipios || !estadoSelecionado}
                  >
                    Tentar carregar municípios novamente
                  </button>
                )}
              </>
            )}
            <Formulario
              campos={campos}
              inicial={estado.dados}
              onSave={async (d) => {
                await apiFetch(url, { method: "PUT", body: JSON.stringify(d) });
                setUsuario({ ...usuario, nome: d.nome });
                setMensagem("Perfil atualizado com sucesso.");
                estado.recarregar();
              }}
            />
          </section>}
          </>
        )}
      </Carregamento>
      {egresso && ["qualificacoes", "experiencias"].includes(secao) && <Historico key={secao} tipo={secao} />}
      </div>
    </div>
  );
}
