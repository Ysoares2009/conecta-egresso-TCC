import express from "express";
import cors from "cors";
import pool from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import vagaRoutes from "./routes/vagaRoutes.js";
import candidaturaRoutes from "./routes/candidaturaRoutes.js";
import egressoRoutes from "./routes/egressoRoutes.js";
import empresaRoutes from "./routes/empresaRoutes.js";
import qualificacaoRoutes from "./routes/qualificacaoRoutes.js";
import experienciaRoutes from "./routes/experienciaRoutes.js";
const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));
app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH"].includes(req.method) &&
      (!req.body || Array.isArray(req.body) || typeof req.body !== "object"))
    return res.status(400).json({ message: "Envie os dados em um objeto JSON." });
  next();
});
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  next();
});
app.get("/api", async (req, res) => {
  await pool.query("SELECT 1");
  res.json({
    message: "API Conecta Egresso funcionando!",
    banco: "MySQL conectado!",
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/vagas", vagaRoutes);
app.use("/api/candidaturas", candidaturaRoutes);
app.use("/api/egressos", egressoRoutes);
app.use("/api/empresas", empresaRoutes);
app.use("/api/qualificacoes", qualificacaoRoutes);
app.use("/api/experiencias", experienciaRoutes);
app.use((req, res) =>
  res.status(404).json({ message: "Rota não encontrada." }),
);
app.use((error, req, res, next) => {
  if (error.code === "ER_DUP_ENTRY")
    return res
      .status(409)
      .json({
        message:
          "Registro duplicado: e-mail, documento ou candidatura já cadastrado.",
      });
  const status = error.status || 500;
  if (status >= 500)
    console.error("Erro no servidor:", error.code || error.message);
  res
    .status(status)
    .json({
      message:
        status >= 500
          ? "Não foi possível concluir. Verifique a conexão com o banco e tente novamente."
          : error.message,
    });
});
export default app;
