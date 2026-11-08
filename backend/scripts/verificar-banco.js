import pool from '../src/config/database.js';
const esperado = {
  usuarios: ['id','nome','email','senha','tipo_usuario'],
  egressos: ['id','usuario_id','cpf','telefone','cidade','estado','data_nasc','genero','descricao','formacao'],
  empresas: ['id','usuario_id','nome_empresa','cnpj','telefone','endereco','cidade','estado','descricao'],
  vagas: ['id','empresa_id','titulo','descricao','salario','cidade','estado','tipo_contrato','jornada','nivel','escolaridade','qualificacao','idade_minima','beneficios','data_publicacao','status'],
  candidaturas: ['id','vaga_id','egresso_id','data_candidatura','status','curriculo'],
  qualificacoes: ['id','egresso_id','instituicao','curso','descricao','data_conclusao'],
  experiencias: ['id','egresso_id','empresa','cargo','descricao','data_inicio','data_conclusao']
};
try {
  const [colunas] = await pool.execute('SELECT TABLE_NAME,COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=?',[process.env.DB_NAME]);
  const faltantes = [];
  for (const [tabela,campos] of Object.entries(esperado)) {
    for (const campo of campos) if (!colunas.some(c=>c.TABLE_NAME===tabela&&c.COLUMN_NAME===campo)) faltantes.push(tabela+'.'+campo);
  }
  if(faltantes.length) { console.error('Campos ausentes: '+faltantes.join(', ')); process.exitCode=1; }
  else console.log('Conexão e estrutura do banco verificadas. Nenhum dado foi alterado.');
} catch (error) {
  console.error('Não foi possível verificar o banco (' + (error.code || 'erro de conexão') + ').');
  if (error.code === 'HANDSHAKE_SSL_ERROR')
    console.error('Confira o certificado CA da hospedagem em backend/certs/ca.pem ou configure DB_SSL_CA. A validação SSL não foi desativada.');
  else console.error('Confira as variáveis DB_HOST, DB_PORT, DB_USER, DB_PASSWORD e DB_NAME no ambiente do backend.');
  process.exitCode = 1;
} finally {await pool.end();}
