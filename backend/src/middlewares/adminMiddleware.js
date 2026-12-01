import { erro } from "../utils/validacao.js";

export function somenteAdministrador(req, res, next) {
  if (req.usuario?.tipo_usuario !== "ADM")
    throw erro(403, "Acesso exclusivo para administradores.");
  next();
}
