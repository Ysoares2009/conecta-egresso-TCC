import "dotenv/config";
import app from "./app.js";
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  throw new Error(
    "Configure JWT_SECRET com pelo menos 32 caracteres no backend/.env.",
  );
app.listen(process.env.PORT || 3000, () =>
  console.log(
    "Conecta Egresso em http://localhost:" + (process.env.PORT || 3000),
  ),
);
