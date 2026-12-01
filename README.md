# Conecta Egresso

Projeto do TCC desenvolvido a partir da pasta original conecta-egresso-javascript.
Mantém JavaScript, React + Vite, Node.js + Express e MySQL, com models, controllers e routes.

## Começar no seu computador

Requisitos: Node.js 22.12 ou superior e MySQL 8 em execução.

### 1. Backend

Abra um terminal na pasta backend:

```powershell
npm install
npm run configurar
```

Edite backend/.env com seus dados do MySQL. Se já tiver o .env antigo, mantenha-o:
o comando configurar acrescenta a chave de sessão quando ela não existe.

```dotenv
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha_do_mysql
DB_NAME=conecta_egresso
JWT_SECRET=chave_gerada_pelo_comando_configurar
FRONTEND_URL=http://localhost:5173
```

Não coloque aspas extras na chave. Não publique o .env.

### 2. Banco

**Se você já tem o banco descrito no SQL enviado, use o mesmo banco. Não rode o SQL de criação novamente.**
As tabelas e campos foram mantidos; não é necessário apagar dados.

Para instalar do zero, abra database/conecta_egresso.sql no MySQL Workbench e execute uma vez.
O script cria a estrutura sem contas de demonstração. Cadastre suas contas pelo site.

Contas antigas continuam usando a mesma senha. No primeiro login correto, o sistema troca o texto
armazenado por um hash bcrypt automaticamente. Novas contas já são criadas com hash.
Opcionalmente, para proteger todas as senhas antigas de uma só vez:

```powershell
npm run migrar-senhas
```

### 3. Iniciar o backend

No terminal da pasta backend:

```powershell
npm run dev
```

API: http://localhost:3000/api

### 4. Iniciar o frontend

Abra outro terminal na pasta frontend:

```powershell
npm install
npm run dev
```

Abra http://localhost:5173 no navegador. Mantenha os dois terminais abertos.
Para parar, pressione Ctrl+C em cada terminal.

Caso use outra porta no frontend, ajuste FRONTEND_URL no backend/.env.
Caso use outra URL da API, copie frontend/.env.example para frontend/.env e ajuste VITE_API_URL.

## Funcionalidades entregues

- Login administrativo com conta de teste criada por `npm run criar-admin-teste`.
- Cadastro e login de egresso e empresa.
- Login administrativo com painel protegido e resumo dos registros da plataforma.
- Mostrar/ocultar senha, aviso de Caps Lock e retorno à página solicitada após login.
- Mensagens de envio, limpeza de filtros e confirmação das alterações no histórico.
- Sessão com token de 8 horas, saída e tratamento de sessão expirada.
- Senhas bcrypt e limite de tentativas de autenticação.
- Perfil de egresso e empresa, com atualização de dados.
- Qualificações e experiências do egresso: incluir, listar, editar e excluir com confirmação.
- Busca de vagas por texto e cidade, com detalhes.
- Empresa: publicar, editar, ativar/desativar e visualizar suas próprias vagas.
- Egresso: candidatar-se e acompanhar status em Minhas candidaturas.
- Currículo por link HTTP/HTTPS opcional (não há upload de PDF).
- Empresa: filtrar candidatos por vaga/status, consultar o perfil profissional e atualizar status.
- Bloqueio de candidatura duplicada e de novas candidaturas a vagas inativas.
- Verificação de identidade e propriedade no backend: IDs enviados pelo frontend não concedem acesso.
- Layout responsivo com verde como cor principal, mensagens de erro e estados vazios.

Os status são EM_ANALISE, ENTREVISTA, ACEITA e RECUSADA. A empresa pode corrigir o status a qualquer momento.
Qualificações e experiências podem ser corrigidas pelo botão “Editar registro”, preservando o registro existente.

O escopo inclui o portal de egresso e empresa e o painel administrativo para consulta dos totais e gerenciamento básico de usuários.
As tabelas admins e notificacoes do banco original foram preservadas. Não há e-mail de recuperação de senha ou notificações automáticas nesta entrega.
O egresso acompanha atualizações na página de candidaturas.

## Organização

```text
backend/
  src/config/        conexão MySQL
  src/models/        consultas e gravações
  src/controllers/   validação e respostas
  src/middlewares/   autenticação e propriedade dos registros
  src/routes/        endpoints
  src/app.js         configuração da API
  src/server.js      inicialização
  scripts/           configuração local e migração de senhas
  tests/             testes de integração
frontend/
  src/pages/         telas do portal
  src/components/    formulários e componentes compartilhados
  src/services/      comunicação com a API
  src/App.jsx        rotas, sessão e navegação
  src/styles.css     aparência principal
database/
  conecta_egresso.sql
```

Os diretórios de telas anteriores permanecem como compatibilidade; App.jsx usa as telas integradas.
Arquivos antigos de CSS sem importação não afetam o tema atual.

## Testar no Postman

Faça POST /api/auth/login com e-mail e senha. Copie token da resposta.
Nas rotas protegidas, use Authorization → Bearer Token. Não envie usuario_id para escolher o dono:
o backend usa a identidade do token.

| Operação | Método e caminho |
|---|---|
| Cadastro | POST /api/auth/cadastro |
| Login | POST /api/auth/login |
| Sessão atual | GET /api/auth/me |
| Vagas públicas | GET /api/vagas |
| Detalhe público de vaga ativa | GET /api/vagas/:id |
| Vagas da empresa | GET /api/vagas/empresa/:usuarioId |
| Publicar / editar | POST /api/vagas e PUT /api/vagas/:id |
| Ativar / desativar | PATCH /api/vagas/:id/status |
| Candidatar-se | POST /api/candidaturas |
| Minhas candidaturas | GET /api/candidaturas/egresso/:usuarioId |
| Candidatos da empresa | GET /api/candidaturas/empresa/:usuarioId |
| Perfil profissional do candidato | GET /api/candidaturas/:id/perfil |
| Atualizar candidatura | PATCH /api/candidaturas/:id/status |
| Perfil próprio | GET e PUT /api/egressos/:id ou /api/empresas/:id |
| Qualificações | GET e POST /api/qualificacoes; PUT e DELETE /api/qualificacoes/:id |
| Experiências | GET e POST /api/experiencias; PUT e DELETE /api/experiencias/:id |

Os IDs das URLs de perfil e de listagem por usuário são IDs de usuarios.
O ID do PATCH de candidatura é o ID da própria candidatura.

## Verificação

Na pasta frontend: npm run build.
Na pasta backend: npm test. Esses testes verificam validações e respostas HTTP locais,
com acesso ao banco bloqueado durante a execução. Não gravam dados no MySQL.

Para verificar a conexão e os nomes das colunas do banco existente, execute
`npm run verificar-banco` no backend. Esse comando faz somente leitura.

A conexão MySQL usa SSL com validação do certificado. O certificado padrão é
`backend/certs/ca.pem`; para usar o CA fornecido pela sua hospedagem, configure
`DB_SSL_CA` com o caminho absoluto do arquivo. Se houver erro de certificado,
confira o host e o CA correto antes de testar; não desative a validação SSL.

Para o fluxo completo com MySQL, use `npm run test:integracao` somente em um
ambiente de testes configurado separadamente (`ENV_FILE` aponta para seu arquivo de configuração).

Os testes de integração precisam de um usuário MySQL com permissão de criar e remover bancos.
Eles criam somente um banco temporário com prefixo conecta_egresso_teste_, executam o fluxo
e removem esse banco no final. Não recriam nem limpam o banco configurado no .env.

Incluem cadastro, login, migração de senha antiga, perfis, experiências, qualificações,
edição de vaga, candidatura duplicada, mudança de status e bloqueio de acesso entre usuários.

## Possível publicação futura

A entrega foi configurada e testada localmente. O frontend tem configuração de rotas para uma
eventual hospedagem estática. Uma publicação completa também exige backend e MySQL acessíveis
ao servidor; publicar somente o frontend não publica o banco nem a API local.

Antes de publicar, configure as URLs reais, segredo de sessão e credenciais no ambiente de hospedagem.
Essa implantação não foi realizada nesta entrega.

## Problemas comuns

- Falha de conexão: verifique MySQL, backend, DB_PASSWORD e DB_NAME.
- Porta 5173 ocupada: encerre a outra instância do Vite ou altere a porta e FRONTEND_URL.
- Chave JWT ausente: execute npm run configurar na pasta backend.
- Rota retorna 401: faça login e use o Bearer Token no Postman.
- Rota retorna 403/404 em outra conta: use a conta dona dos dados.
- Sem vagas na instalação nova: cadastre uma empresa e publique a primeira vaga.
