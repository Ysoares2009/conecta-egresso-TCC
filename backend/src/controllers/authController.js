import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createHash, timingSafeEqual } from "node:crypto";
import { buscarPorEmail, criarUsuario, protegerSenha } from "../models/usuarioModel.js";
import { texto, email, erro } from "../utils/validacao.js";
export async function cadastro(req, res) {
  const nome = texto(req.body.nome, "Nome", 100, true),
    mail = email(req.body.email),
    senha = req.body.senha;
  if (
    typeof senha !== "string" ||
    senha.length < 8 ||
    Buffer.byteLength(senha) > 72
  )
    throw erro(
      400,
      "A senha deve ter pelo menos 8 caracteres e no máximo 72 bytes.",
    );
  const tipo_usuario = req.body.tipo_usuario;
  if (!["EGRESSO", "EMPRESA"].includes(tipo_usuario))
    throw erro(400, "Tipo de usuário inválido.");
  const id = await criarUsuario({
    nome,
    email: mail,
    senha: await bcrypt.hash(senha, 12),
    tipo_usuario,
  });
  res
    .status(201)
    .json({ id, message: "Cadastro realizado. Entre com seu e-mail e senha." });
}
export async function login(req, res) {
  const mail = email(req.body.email);
  if (
    typeof req.body.senha !== "string" ||
    Buffer.byteLength(req.body.senha) > 72
  )
    throw erro(400, "Informe uma senha válida.");
  const usuario = await buscarPorEmail(mail);
  const legada = usuario && !/^\$2[aby]\$/.test(usuario.senha);
  // Compatibilidade com o banco original: a senha antiga é protegida no primeiro login correto.
  const digest = value => createHash('sha256').update(value).digest();
  const valida = usuario && (legada
    ? timingSafeEqual(digest(req.body.senha), digest(usuario.senha))
    : await bcrypt.compare(req.body.senha, usuario.senha));
  if (!valida)
    throw erro(401, "E-mail ou senha inválidos.");
  if (!["EGRESSO", "EMPRESA"].includes(usuario.tipo_usuario))
    throw erro(403, "Este portal atende egressos e empresas.");
  if (legada) await protegerSenha(usuario.id, await bcrypt.hash(req.body.senha, 12));
  delete usuario.senha;
  res.json({
    usuario,
    token: jwt.sign({}, process.env.JWT_SECRET, {
      subject: String(usuario.id),
      expiresIn: "8h",
      algorithm: "HS256",
    }),
  });
}
