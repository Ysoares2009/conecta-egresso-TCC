import bcrypt from "bcryptjs";
import pool from "../src/config/database.js";

const nome = "Administrador de Teste";
const email = "admin@teste.local";
const senha = "AdminTeste123!";

const conn = await pool.getConnection();

try {
  await conn.beginTransaction();
  const hash = await bcrypt.hash(senha, 12);
  const [existentes] = await conn.execute(
    "SELECT id FROM usuarios WHERE email=?",
    [email],
  );

  let usuarioId;
  if (existentes[0]) {
    usuarioId = existentes[0].id;
    await conn.execute(
      "UPDATE usuarios SET nome=?, senha=?, tipo_usuario=? WHERE id=?",
      [nome, hash, "ADM", usuarioId],
    );
  } else {
    const [resultado] = await conn.execute(
      "INSERT INTO usuarios (nome,email,senha,tipo_usuario) VALUES (?,?,?,?)",
      [nome, email, hash, "ADM"],
    );
    usuarioId = resultado.insertId;
  }

  await conn.execute(
    "INSERT IGNORE INTO admins (usuario_id) VALUES (?)",
    [usuarioId],
  );
  await conn.commit();

  console.log("Conta administrativa de teste criada ou atualizada.");
  console.log("E-mail: " + email);
  console.log("Senha: " + senha);
  console.log("Tipo: Administrador");
} catch (error) {
  await conn.rollback();
  console.error("Não foi possível criar a conta administrativa de teste.");
  throw error;
} finally {
  conn.release();
  await pool.end();
}
