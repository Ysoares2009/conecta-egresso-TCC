import jwt from "jsonwebtoken";
import pool from "../config/database.js";
import { erro } from "../utils/validacao.js";
export async function autenticar(req, res, next) {
  const parts = req.headers.authorization?.split(" ");
  if (parts?.[0] !== "Bearer" || !parts[1])
    throw erro(401, "Entre na sua conta para continuar.");
  let payload;
  try {
    payload = jwt.verify(parts[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    throw erro(401, "Sessão expirada. Entre novamente.");
  }
  const [rows] = await pool.execute(
    "SELECT id,nome,email,tipo_usuario FROM usuarios WHERE id=?",
    [payload.sub],
  );
  if (!rows[0]) throw erro(401, "Usuário não encontrado.");
  req.usuario = rows[0];
  next();
}
export const permitir =
  (...tipos) =>
  (req, res, next) => {
    if (!tipos.includes(req.usuario.tipo_usuario))
      throw erro(403, "Você não tem acesso a esta operação.");
    next();
  };
export function proprioUsuario(req, res, next) {
  if (Number(req.params.usuarioId ?? req.params.id) !== req.usuario.id)
    throw erro(403, "Acesso permitido somente aos seus próprios dados.");
  next();
}
