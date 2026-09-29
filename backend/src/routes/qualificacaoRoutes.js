import { Router } from "express";
import { autenticar, permitir } from "../middlewares/authMiddleware.js";
import {
  getItens,
  postItem,
  deleteItem,
} from "../controllers/perfilController.js";
const router = Router();
router.use(autenticar, permitir("EGRESSO"));
router.get("/", getItens("qualificacoes"));
router.post("/", postItem("qualificacoes"));
router.delete("/:id", deleteItem("qualificacoes"));
export default router;
