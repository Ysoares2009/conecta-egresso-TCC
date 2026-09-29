import { Router } from "express";
import {
  getVagas,
  getVaga,
  getVagasEmpresa,
  postVaga,
  putVaga,
  patchStatusVaga,
} from "../controllers/vagaController.js";
import {
  autenticar,
  permitir,
  proprioUsuario,
} from "../middlewares/authMiddleware.js";
import { donaDaVaga } from "../middlewares/propriedadeMiddleware.js";
const router = Router();
router.get("/", getVagas);
router.get(
  "/empresa/:usuarioId",
  autenticar,
  permitir("EMPRESA"),
  proprioUsuario,
  getVagasEmpresa,
);
router.get("/:id", getVaga);
router.post("/", autenticar, permitir("EMPRESA"), postVaga);
router.put("/:id", autenticar, permitir("EMPRESA"), donaDaVaga, putVaga);
router.patch(
  "/:id/status",
  autenticar,
  permitir("EMPRESA"),
  donaDaVaga,
  patchStatusVaga,
);
export default router;
