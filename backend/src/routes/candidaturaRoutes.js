import { Router } from "express";
import {
  postCandidatura,
  getCandidaturasPorEgresso,
  getCandidaturasPorEmpresa,
  patchStatusCandidatura,
} from "../controllers/candidaturaController.js";
import {
  autenticar,
  permitir,
  proprioUsuario,
} from "../middlewares/authMiddleware.js";
import { donaDaCandidatura } from "../middlewares/propriedadeMiddleware.js";
import { getCandidato } from "../controllers/candidatoController.js";
const router = Router();
router.use(autenticar);
router.post("/", permitir("EGRESSO"), postCandidatura);
router.get(
  "/egresso/:usuarioId",
  permitir("EGRESSO"),
  proprioUsuario,
  getCandidaturasPorEgresso,
);
router.get(
  "/empresa/:usuarioId",
  permitir("EMPRESA"),
  proprioUsuario,
  getCandidaturasPorEmpresa,
);
router.patch(
  "/:id/status",
  permitir("EMPRESA"),
  donaDaCandidatura,
  patchStatusCandidatura,
);
router.get("/:id/perfil", permitir("EMPRESA"), getCandidato);
export default router;
