import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import app from '../src/app.js';
import pool from '../src/config/database.js';

// Execução explícita: usa o banco configurado, sem criar ou alterar tabelas.
// Remove somente as contas criadas nesta execução e seus registros dependentes.
const marca = `tcc-teste-${Date.now()}-${randomBytes(4).toString('hex')}`;
const contas = [];
const server = app.listen(0, '127.0.0.1');
try {
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  async function api(path, method = 'GET', token, body, esperado = 200) {
    const res = await fetch(base + path, {
      method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const dados = await res.json();
    assert.equal(res.status, esperado, `${method} ${path}: ${dados.message || res.status}`);
    return dados;
  }
  async function conta(tipo) {
    const email = `${marca}-${tipo.toLowerCase()}@example.invalid`;
    const senha = randomBytes(20).toString('hex');
    const { id } = await api('/auth/cadastro', 'POST', null, { nome: 'Teste TCC ' + tipo, email, senha, tipo_usuario: tipo }, 201);
    contas.push({ id, email });
    return api('/auth/login', 'POST', null, { email, senha });
  }
  const empresa = await conta('EMPRESA');
  const egresso = await conta('EGRESSO');
  await api(`/empresas/${empresa.usuario.id}`, 'PUT', empresa.token, { nome: 'Teste TCC', nome_empresa: 'Empresa de teste TCC', cidade: 'Teste' });
  await api(`/egressos/${egresso.usuario.id}`, 'PUT', egresso.token, { nome: 'Egresso de teste TCC', formacao: 'Curso de teste' });
  for (const tipo of ['qualificacoes', 'experiencias']) {
    const dados = tipo === 'qualificacoes' ? { instituicao: 'Instituição de teste', curso: 'Curso de teste' } : { empresa: 'Empresa de teste', cargo: 'Cargo de teste', data_inicio: '2025-01-01' };
    const item = await api('/' + tipo, 'POST', egresso.token, dados, 201);
    await api(`/${tipo}/${item.id}`, 'PUT', egresso.token, { ...dados, descricao: 'Atualizado' });
    assert.equal((await api('/' + tipo, 'GET', egresso.token))[0].descricao, 'Atualizado');
  }
  const dadosVaga = { titulo: 'Vaga temporária de teste TCC', descricao: 'Registro automático de validação; será removido ao final.', cidade: 'Teste', estado: 'SP', salario: 1000 };
  const vaga = await api('/vagas', 'POST', empresa.token, dadosVaga, 201);
  await api('/vagas/' + vaga.id, 'PUT', empresa.token, { ...dadosVaga, salario: 1200 });
  assert.equal(Number((await api('/vagas/' + vaga.id)).salario), 1200);
  const candidatura = await api('/candidaturas', 'POST', egresso.token, { vaga_id: vaga.id }, 201);
  await api('/candidaturas', 'POST', egresso.token, { vaga_id: vaga.id }, 409);
  const perfil = await api(`/candidaturas/${candidatura.id}/perfil`, 'GET', empresa.token);
  assert.equal(perfil.qualificacoes.length, 1);
  assert.equal(perfil.experiencias.length, 1);
  await api(`/candidaturas/${candidatura.id}/status`, 'PATCH', empresa.token, { status: 'ENTREVISTA' });
  assert.equal((await api(`/candidaturas/egresso/${egresso.usuario.id}`, 'GET', egresso.token))[0].status, 'ENTREVISTA');
  await api(`/vagas/${vaga.id}/status`, 'PATCH', empresa.token, { status: 'INATIVA' });
  await api('/vagas/' + vaga.id, 'GET', null, null, 404);
  await api(`/empresas/${empresa.usuario.id}`, 'GET', egresso.token, null, 403);
  console.log('Fluxo aprovado: cadastro, login, perfis, histórico, vaga, candidatura, status e restrições de acesso.');
} finally {
  try {
    for (const conta of contas)
      await pool.execute('DELETE FROM usuarios WHERE id=? AND email=?', [conta.id, conta.email]);
    console.log('Contas desta execução removidas com seus registros dependentes.');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  }
}
