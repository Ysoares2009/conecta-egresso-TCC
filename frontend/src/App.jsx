import React, { createContext, useContext, useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  Link,
  Outlet,
  useNavigate,
} from "react-router-dom";
import { apiFetch } from "./services/api";
import Login from "./pages/Login/Login";
import Cadastro from "./pages/Cadastro/Cadastro";
import Vagas from "./pages/Vagas";
import DetalheVaga from "./pages/DetalheVaga";
import MinhasVagas from "./pages/MinhasVagas";
import Candidaturas from "./pages/Candidaturas";
import Perfil from "./pages/Perfil";
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
function Sessao({ children }) {
  const [usuario, setUsuario] = useState(null),
    [carregando, setCarregando] = useState(true);
  useEffect(() => {
    let ativo = true;
    const sair = () => setUsuario(null);
    window.addEventListener("sessao-expirada", sair);
    if (sessionStorage.getItem("token"))
      apiFetch("/auth/me")
        .then((u) => {
          if (ativo) setUsuario(u);
        })
        .catch(() => sessionStorage.removeItem("token"))
        .finally(() => {
          if (ativo) setCarregando(false);
        });
    else setCarregando(false);
    return () => {
      ativo = false;
      window.removeEventListener("sessao-expirada", sair);
    };
  }, []);
  function entrar(dados) {
    sessionStorage.setItem("token", dados.token);
    setUsuario(dados.usuario);
  }
  function sair() {
    sessionStorage.removeItem("token");
    setUsuario(null);
  }
  return (
    <AuthContext.Provider value={{ usuario, setUsuario, entrar, sair }}>
      {carregando ? (
        <p className="loading" role="status">
          Carregando sua sessão…
        </p>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}
function Layout() {
  const { usuario, sair } = useAuth(),
    navigate = useNavigate();
  return (
    <>
      <a className="skip" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="topbar">
        <div className="nav-wrap">
          <Link className="brand" to="/">
            <span className="brand-icon">CE</span>Conecta<span>Egresso</span>
          </Link>
          <nav aria-label="Navegação principal">
            <NavLink to="/vagas">Explorar vagas</NavLink>
            {usuario?.tipo_usuario === "EMPRESA" ? (
              <>
                <NavLink to="/empresa/vagas">Minhas vagas</NavLink>
                <NavLink to="/candidaturas">Candidatos</NavLink>
              </>
            ) : (
              usuario && (
                <NavLink to="/candidaturas">Minhas candidaturas</NavLink>
              )
            )}
            {usuario ? (
              <>
                <NavLink to="/perfil">Meu perfil</NavLink>
                <button
                  className="btn ghost small"
                  onClick={() => {
                    sair();
                    navigate("/login");
                  }}
                >
                  Sair
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login">Entrar</NavLink>
                <Link className="btn small" to="/cadastro">
                  Criar conta
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main id="conteudo" className="container">
        <Outlet />
      </main>
      <footer>Conecta Egresso · Conectando formação e oportunidades.</footer>
    </>
  );
}
function Protegida({ empresa = false }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" replace />;
  if (empresa && usuario.tipo_usuario !== "EMPRESA")
    return <Navigate to="/vagas" replace />;
  return <Outlet />;
}
export default function App() {
  return (
    <BrowserRouter>
      <Sessao>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Vagas />} />
            <Route path="vagas" element={<Vagas />} />
            <Route path="vagas/:id" element={<DetalheVaga />} />
            <Route path="login" element={<Login />} />
            <Route path="cadastro" element={<Cadastro />} />
            <Route element={<Protegida />}>
              <Route path="perfil" element={<Perfil />} />
              <Route path="candidaturas" element={<Candidaturas />} />
            </Route>
            <Route element={<Protegida empresa />}>
              <Route path="empresa/vagas" element={<MinhasVagas />} />
            </Route>
            <Route
              path="home/egresso"
              element={<Navigate to="/vagas" replace />}
            />
            <Route
              path="perfil/egresso"
              element={<Navigate to="/perfil" replace />}
            />
            <Route
              path="perfil/empresa"
              element={<Navigate to="/perfil" replace />}
            />
            <Route
              path="*"
              element={
                <div className="empty">
                  <h1>Página não encontrada</h1>
                  <Link className="btn" to="/vagas">
                    Voltar para vagas
                  </Link>
                </div>
              }
            />
          </Route>
        </Routes>
      </Sessao>
    </BrowserRouter>
  );
}
