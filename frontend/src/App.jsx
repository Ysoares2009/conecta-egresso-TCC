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
  useLocation,
} from "react-router-dom";
import { apiFetch } from "./services/api";
import Login from "./pages/Login/Login";
import Cadastro from "./pages/Cadastro/Cadastro";
import Home from "./pages/Home/Home";
import Vagas from "./pages/Vagas";
import DetalheVaga from "./pages/DetalheVaga";
import MinhasVagas from "./pages/MinhasVagas";
import Candidaturas from "./pages/Candidaturas";
import Perfil from "./pages/Perfil";
import Marca from "./components/Marca";
import Sobre from "./pages/Sobre";
import Empresas from "./pages/Empresas";
import Admin from "./pages/Admin";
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
    navigate = useNavigate(),
    [menuAberto, setMenuAberto] = useState(false);
  const fecharMenu = () => setMenuAberto(false);
  return (
    <>
      <a className="skip" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="topbar">
        <div className="nav-wrap">
          <Link className="brand" to="/">
            <Marca />
          </Link>
          <button
            type="button"
            className="menu-mobile"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            onClick={() => setMenuAberto((aberto) => !aberto)}
          >
            <span />
            <span />
            <span />
          </button>
          <nav
            className={menuAberto ? "menu-aberto" : ""}
            aria-label="Navegação principal"
          >
            <NavLink to="/" end onClick={fecharMenu}>Início</NavLink>
            <NavLink to="/empresas" onClick={fecharMenu}>Empresas</NavLink>
            <NavLink to="/vagas" onClick={fecharMenu}>Vagas</NavLink>
            <NavLink to="/sobre" onClick={fecharMenu}>Sobre nós</NavLink>
            {usuario?.tipo_usuario === "EMPRESA" ? (
              <>
                <NavLink to="/empresa/vagas" onClick={fecharMenu}>Minhas vagas</NavLink>
                <NavLink to="/candidaturas" onClick={fecharMenu}>Candidatos</NavLink>
              </>
            ) : usuario?.tipo_usuario === "ADM" ? (
              <NavLink to="/admin" onClick={fecharMenu}>Painel administrativo</NavLink>
            ) : (
              usuario && (
                <NavLink to="/candidaturas" onClick={fecharMenu}>Minhas candidaturas</NavLink>
              )
            )}
            {usuario ? (
              <>
                {usuario.tipo_usuario !== "ADM" && (
                  <NavLink to="/perfil" onClick={fecharMenu}>Meu perfil</NavLink>
                )}
                <button
                  className="btn ghost small"
                  onClick={() => {
                    fecharMenu();
                    sair();
                    navigate("/login");
                  }}
                >
                  Sair
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={fecharMenu}>Entrar</NavLink>
                <Link className="btn small" to="/cadastro" onClick={fecharMenu}>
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
      <footer><strong>Nova Chance</strong><span>Cada conexão é o início de uma nova história.</span></footer>
    </>
  );
}
function Protegida({ empresa = false, admin = false }) {
  const { usuario } = useAuth();
  const location = useLocation();
  if (!usuario) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  if (empresa && usuario.tipo_usuario !== "EMPRESA")
    return <Navigate to="/vagas" replace />;
  if (admin && usuario.tipo_usuario !== "ADM")
    return <Navigate to="/vagas" replace />;
  if (!admin && usuario.tipo_usuario === "ADM")
    return <Navigate to="/admin" replace />;
  return <Outlet />;
}
export default function App() {
  return (
    <BrowserRouter>
      <Sessao>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="vagas" element={<Vagas />} />
            <Route path="empresas" element={<Empresas />} />
            <Route path="sobre" element={<Sobre />} />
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
            <Route element={<Protegida admin />}>
              <Route path="admin" element={<Admin />} />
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
