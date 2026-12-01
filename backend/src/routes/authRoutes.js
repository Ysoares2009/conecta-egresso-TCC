import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { cadastro, login } from "../controllers/authController.js";
import { autenticar, permitir } from "../middlewares/authMiddleware.js";
import { id, erro } from "../utils/validacao.js";
import pool from "../config/database.js";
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
router.get("/admin/resumo", autenticar, permitir("ADM"), async (req, res) => {
  const resultados = await Promise.all([
    pool.execute("SELECT COUNT(*) AS total FROM usuarios"),
    pool.execute("SELECT COUNT(*) AS total FROM usuarios WHERE tipo_usuario='EGRESSO'"),
    pool.execute("SELECT COUNT(*) AS total FROM usuarios WHERE tipo_usuario='EMPRESA'"),
    pool.execute("SELECT COUNT(*) AS total FROM usuarios WHERE tipo_usuario='ADM'"),
    pool.execute("SELECT COUNT(*) AS total FROM vagas"),
    pool.execute("SELECT COUNT(*) AS total FROM candidaturas"),
  ]);
  const [usuarios, egressos, empresas, administradores, vagas, candidaturas] =
    resultados.map(([rows]) => rows[0].total);
  res.json({
    usuarios,
    egressos,
    empresas,
    administradores,
    vagas,
    candidaturas,
  });
});
router.get("/admin/usuarios", autenticar, permitir("ADM"), async (req, res) => {
  const [usuarios] = await pool.execute(
    "SELECT id,nome,email,tipo_usuario,data_cadastro FROM usuarios ORDER BY id",
  );
  res.json(usuarios);
});
router.delete("/admin/usuarios/:id", autenticar, permitir("ADM"), async (req, res) => {
  const usuarioId = id(req.params.id);
  if (usuarioId === req.usuario.id)
    throw erro(400, "Você não pode excluir a própria conta administrativa.");
  const [resultado] = await pool.execute(
    "DELETE FROM usuarios WHERE id=?",
    [usuarioId],
  );
  if (!resultado.affectedRows)
    throw erro(404, "Usuário não encontrado.");
  res.json({ message: "Usuário excluído com sucesso." });
});
export default router;
