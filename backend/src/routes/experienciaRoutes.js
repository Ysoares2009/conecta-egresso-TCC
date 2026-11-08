import { Router } from "express";
import { autenticar, permitir } from "../middlewares/authMiddleware.js";
import {
  getItens,
  postItem,
  putItem,
  deleteItem,
} from "../controllers/perfilController.js";
const router = Router();
router.use(autenticar, permitir("EGRESSO"));
router.get("/", getItens("experiencias"));
router.post("/", postItem("experiencias"));
router.put("/:id", putItem("experiencias"));
router.delete("/:id", deleteItem("experiencias"));
export default router;
