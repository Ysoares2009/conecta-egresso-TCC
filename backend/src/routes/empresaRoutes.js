import { Router } from "express";
import {
  autenticar,
  permitir,
  proprioUsuario,
} from "../middlewares/authMiddleware.js";
import { getPerfil, putPerfil } from "../controllers/perfilController.js";
const router = Router();
router.use(autenticar, permitir("EMPRESA"));
router.get("/:id", proprioUsuario, getPerfil);
router.put("/:id", proprioUsuario, putPerfil);
export default router;
