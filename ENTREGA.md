# Validação da entrega — Conecta Egresso

O projeto mantém React, JavaScript, Express e MySQL, com a organização em
models, controllers e routes. As alterações desta revisão não exigem executar
SQL de criação, migração ou alteração de tabelas no banco existente.

## Verificações realizadas nesta revisão

- Compilação do frontend com `npm run build`: aprovada.
- Testes locais do backend com `npm test`: aprovados.
- Verificação de conexão e estrutura na Aiven: aprovada, com SSL validado.
- Fluxo real na Aiven: aprovado com duas contas temporárias, removidas após o teste.
- Verificação no navegador: mostrar/ocultar senha no login e aviso de senhas diferentes no cadastro aprovados.

O fluxo real cobriu cadastro, login, perfis, inclusão e edição de experiências e
qualificações, publicação e edição de vaga, candidatura, bloqueio de duplicidade,
consulta de perfil profissional, mudança de status, desativação e restrição de acesso.
Nenhuma tabela foi criada ou alterada. A suíte que cria banco temporário não foi executada.

## Roteiro de demonstração e aceite

Use contas próprias para teste, em ambiente autorizado. Para testar gravações
no banco online, confirme antes quais registros podem ser criados.

1. Cadastrar uma empresa e um egresso; entrar e sair de ambas as contas.
2. Preencher o perfil da empresa e publicar uma vaga com descrição e localização.
3. Editar a vaga e verificar se as alterações aparecem na busca pública.
4. Preencher o perfil do egresso; adicionar e editar uma qualificação e uma experiência.
5. Candidatar o egresso à vaga e verificar a candidatura em sua área.
6. Na conta da empresa, visualizar o perfil profissional e atualizar o status.
7. Na conta do egresso, conferir o novo status da candidatura.
8. Desativar a vaga e conferir que ela desaparece da busca pública, preservando o histórico.
9. Testar os mesmos fluxos em tela pequena, além de mensagens de campos inválidos e acesso sem login.

## Acabamento de interface

- Identidade visual Nova Chance, com marca NC, verdes e elementos geométricos inspirados no protótipo.
- Login dividido em apresentação e formulário, adaptado para celular.
- Perfil com resumo e navegação lateral para os formulários já existentes.
- Vaga com apresentação, descrição e informações da empresa em áreas separadas.
- Páginas Sobre nós e Empresas, esta última usando a listagem pública de vagas existente.
- Nenhuma dependência, endpoint ou alteração de banco necessária para essa revisão visual.

- Mostrar/ocultar senha no login, cadastro e confirmação, com aviso de Caps Lock.
- Retorno à página solicitada após login, incluindo a vaga escolhida.
- Campos bloqueados durante envio e mensagens específicas de andamento.
- Limpeza de filtros e ações nos estados sem resultados.
- Mensagens de confirmação ao editar o histórico profissional.

## Configuração local

O arquivo `backend/.env`, ignorado pelo Git, contém a configuração da Aiven e
uma chave local de sessão. Não inclua esse arquivo em repositórios públicos.
Após trocar a senha compartilhada na conversa, atualize `DB_PASSWORD` nesse arquivo.
Para iniciar: `npm start` no backend e `npm run dev` no frontend.

O comando `node scripts/testar-fluxo.js`, executado no backend, testa gravações
no banco configurado e remove apenas suas próprias contas temporárias. Execute
somente quando esse teste de gravação for autorizado.

O escopo atualmente implementado é o portal de egressos e empresas. Painel
administrativo, recuperação de senha por e-mail e notificações automáticas
não fazem parte do fluxo atual; confirmar se são exigências do TCC.
