CREATE DATABASE IF NOT EXISTS conecta_egresso;
USE conecta_egresso;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    tipo_usuario ENUM('EGRESSO', 'EMPRESA', 'ADM') NOT NULL,
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL UNIQUE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE egressos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL UNIQUE,
    cpf VARCHAR(14) UNIQUE,
    telefone VARCHAR(20),
    cidade VARCHAR(100),
    estado VARCHAR(50),
    data_nasc DATE,
    genero VARCHAR(50),
    descricao TEXT,
    formacao VARCHAR(150),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE empresas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL UNIQUE,
    nome_empresa VARCHAR(150) NOT NULL,
    cnpj VARCHAR(18) UNIQUE,
    telefone VARCHAR(20),
    endereco VARCHAR(200),
    cidade VARCHAR(100),
    estado VARCHAR(50),
    descricao TEXT,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE qualificacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    egresso_id INT NOT NULL,
    instituicao VARCHAR(150),
    curso VARCHAR(150),
    descricao TEXT,
    data_conclusao DATE,
    FOREIGN KEY (egresso_id) REFERENCES egressos(id) ON DELETE CASCADE
);

CREATE TABLE experiencias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    egresso_id INT NOT NULL,
    empresa VARCHAR(150),
    cargo VARCHAR(100),
    descricao TEXT,
    data_inicio DATE,
    data_conclusao DATE,
    FOREIGN KEY (egresso_id) REFERENCES egressos(id) ON DELETE CASCADE
);

CREATE TABLE vagas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    empresa_id INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT NOT NULL,
    salario DECIMAL(10,2),
    cidade VARCHAR(100),
    estado VARCHAR(50),
    tipo_contrato VARCHAR(50),
    jornada VARCHAR(50),
    nivel VARCHAR(50),
    escolaridade VARCHAR(100),
    qualificacao TEXT,
    idade_minima INT,
    beneficios TEXT,
    data_publicacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('ATIVA', 'INATIVA') DEFAULT 'ATIVA',
    FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE
);

CREATE TABLE candidaturas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vaga_id INT NOT NULL,
    egresso_id INT NOT NULL,
    data_candidatura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('EM_ANALISE', 'ENTREVISTA', 'ACEITA', 'RECUSADA') DEFAULT 'EM_ANALISE',
    curriculo VARCHAR(255),
    UNIQUE (vaga_id, egresso_id),
    FOREIGN KEY (vaga_id) REFERENCES vagas(id) ON DELETE CASCADE,
    FOREIGN KEY (egresso_id) REFERENCES egressos(id) ON DELETE CASCADE
);

CREATE TABLE notificacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    egresso_id INT,
    empresa_id INT,
    titulo VARCHAR(150) NOT NULL,
    mensagem TEXT NOT NULL,
    lida BOOLEAN DEFAULT FALSE,
    data DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (egresso_id) REFERENCES egressos(id) ON DELETE CASCADE,
    FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE
);

-- Cadastre as contas pelo site para que as senhas sejam protegidas.
-- Banco existente: não execute este arquivo; consulte o README.
