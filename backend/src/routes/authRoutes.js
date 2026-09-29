import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { cadastro, login } from "../controllers/authController.js";
import { autenticar } from "../middlewares/authMiddleware.js";
const router = Router();
router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 50,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Muitas tentativas. Aguarde 15 minutos." },
  }),
);
router.post("/cadastro", cadastro);
router.post("/login", login);
router.get("/me", autenticar, (req, res) => res.json(req.usuario));
export default router;
