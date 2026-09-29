import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync(".env")) {
  const exemplo = readFileSync(".env.example", "utf8").replace(
    "gere_uma_chave_aleatoria_conforme_o_README",
    randomBytes(48).toString("hex"),
  );
  writeFileSync(".env", exemplo, { flag: "wx" });
  console.log(
    ".env criado. Edite DB_USER, DB_PASSWORD e DB_NAME antes de iniciar.",
  );
} else {
  const conteudo = readFileSync(".env", "utf8");
  if (!/^JWT_SECRET=.+/m.test(conteudo)) {
    writeFileSync(
      ".env",
      conteudo + "\nJWT_SECRET=" + randomBytes(48).toString("hex") + "\n",
    );
    console.log("Chave de sessão adicionada ao .env existente.");
  } else console.log(".env já configurado. Nenhuma alteração realizada.");
}
