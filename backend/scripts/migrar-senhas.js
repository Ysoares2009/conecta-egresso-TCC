import "dotenv/config";
import bcrypt from "bcryptjs";
import pool from "../src/config/database.js";
// Execute uma vez para proteger as senhas em texto das contas antigas.
try {
  const [usuarios] = await pool.execute("SELECT id,senha FROM usuarios");
  let alteradas = 0;
  for (const usuario of usuarios) {
    if (/^\$2[aby]\$/.test(usuario.senha)) continue;
    const hash = await bcrypt.hash(usuario.senha, 12);
    await pool.execute("UPDATE usuarios SET senha=? WHERE id=? AND senha=?", [
      hash,
      usuario.id,
      usuario.senha,
    ]);
    alteradas++;
  }
  console.log(
    alteradas +
      " senha(s) protegida(s). Os valores das senhas não foram exibidos.",
  );
} finally {
  await pool.end();
}
